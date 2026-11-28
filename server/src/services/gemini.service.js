import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// SceneSpec JSON Schema v1.0
const sceneSpecJsonSchema = {
  type: 'OBJECT',
  properties: {
    version: {
      type: 'STRING',
      enum: ['1.0'],
    },
    scene: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING' },
        backgroundColor: { type: 'STRING' },
      },
      required: ['name', 'backgroundColor'],
      propertyOrdering: ['name', 'backgroundColor'],
    },
    objects: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          name: { type: 'STRING' },
          type: {
            type: 'STRING',
            enum: ['box', 'sphere', 'cone'],
          },
          position: {
            type: 'ARRAY',
            items: { type: 'NUMBER' },
            minItems: 3,
            maxItems: 3,
          },
          rotation: {
            type: 'ARRAY',
            items: { type: 'NUMBER' },
            minItems: 3,
            maxItems: 3,
          },
          scale: {
            type: 'ARRAY',
            items: { type: 'NUMBER' },
            minItems: 3,
            maxItems: 3,
          },
          color: { type: 'STRING' },
        },
        required: [
          'id',
          'name',
          'type',
          'position',
          'rotation',
          'scale',
          'color',
        ],
        propertyOrdering: [
          'id',
          'name',
          'type',
          'position',
          'rotation',
          'scale',
          'color',
        ],
      },
    },
  },
  required: ['version', 'scene', 'objects'],
  propertyOrdering: ['version', 'scene', 'objects'],
};

const SYSTEM_INSTRUCTION = `
You are UX3, an expert procedural 3D scene designer.
Convert the user's natural language description into a complete SceneSpec version 1.0.

Rules:
1. Generate structured JSON conforming strictly to the provided schema.
2. Use only 'box', 'sphere', and 'cone' object types.
3. Every object must have a unique, slug-like ID (e.g. 'tower-base-1', 'neon-road-left').
4. Use meaningful, human-readable object names (e.g. 'Cyber Tower A', 'Hover Vehicle').
5. Generate sensible 3D coordinates (position, rotation in radians, scale > 0).
6. Use valid six-digit hexadecimal colors (e.g. '#24B8A5', '#7866EE').
7. Keep object counts balanced (typically 10 to 60 objects for rich scenes, max 80).
8. Ensure composition is grounded: if a ground or floor is needed, include a large flat box or plane.
9. Position objects logically relative to each other and the center.
10. Never include script tags, markdown wrappers, or JavaScript code.
11. Return a complete, self-contained scene.
`;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateSceneSpec(prompt, options = {}) {
  const configuredModel = process.env.GEMINI_MODEL || 'gemini-3.7-flash';
  const candidateModels = [configuredModel];
  if (configuredModel !== 'gemini-3.7-flash') {
    candidateModels.push('gemini-3.7-flash');
  }

  const timeoutMs = options.timeoutMs || 60000;
  let lastError = null;

  for (const modelName of candidateModels) {
    const maxRetries = 2;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const abortController = new AbortController();
        const timer = setTimeout(() => abortController.abort(), timeoutMs);

        const requestPromise = ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseJsonSchema: sceneSpecJsonSchema,
            temperature: 0.7,
          },
        });

        const response = await Promise.race([
          requestPromise,
          new Promise((_, reject) => {
            abortController.signal.addEventListener('abort', () =>
              reject(new Error(`AI generation timed out after ${timeoutMs / 1000}s`))
            );
          }),
        ]);

        clearTimeout(timer);

        if (!response || !response.text) {
          throw new Error('Gemini API returned an empty response.');
        }

        const parsed = JSON.parse(response.text);

        // Sanitize object IDs to ensure no duplicates
        if (parsed && Array.isArray(parsed.objects)) {
          const seen = new Set();
          parsed.objects = parsed.objects.map((obj, i) => {
            let id = obj.id || `obj-${i + 1}`;
            if (seen.has(id)) {
              id = `${id}-${i + 1}`;
            }
            seen.add(id);
            return { ...obj, id };
          });
        }

        return parsed;
      } catch (err) {
        lastError = err;
        const errorMessage = String(err.message || '');
        const isRateLimit = errorMessage.includes('429') || errorMessage.toLowerCase().includes('resource exhausted');
        const isServiceUnavailable = errorMessage.includes('503') || errorMessage.toLowerCase().includes('unavailable');
        const isNetworkError = errorMessage.toLowerCase().includes('fetch failed') || errorMessage.toLowerCase().includes('econnreset');

        if ((isRateLimit || isServiceUnavailable || isNetworkError) && attempt < maxRetries) {
          const backoffMs = 1500 * Math.pow(2, attempt);
          console.warn(`[UX3 AI Service] Temporary failure on model ${modelName} (attempt ${attempt + 1}). Retrying in ${backoffMs}ms...`);
          await delay(backoffMs);
          continue;
        }

        // If 503 and we have another candidate model, switch model
        if (isServiceUnavailable && candidateModels.length > 1 && modelName !== candidateModels[candidateModels.length - 1]) {
          console.warn(`[UX3 AI Service] Model ${modelName} unavailable (503). Falling back to backup model...`);
          break;
        }

        break;
      }
    }
  }

  // Sanitize error before re-throwing so API keys are never leaked
  let safeMessage = lastError?.message || 'AI scene generation failed.';
  if (process.env.GEMINI_API_KEY) {
    safeMessage = safeMessage.replaceAll(process.env.GEMINI_API_KEY, '[REDACTED_API_KEY]');
  }

  try {
    const parsedErr = JSON.parse(safeMessage);
    if (parsedErr?.error?.message) {
      safeMessage = parsedErr.error.message;
    }
  } catch {
    // not json
  }

  if (safeMessage.includes('429') || safeMessage.toLowerCase().includes('resource exhausted')) {
    const error = new Error('Gemini API rate limit reached. Please wait a moment before trying again.');
    error.status = 429;
    throw error;
  }

  if (safeMessage.includes('503') || safeMessage.toLowerCase().includes('unavailable')) {
    const error = new Error('Gemini model is currently experiencing high demand. Please try again in a few moments.');
    error.status = 503;
    throw error;
  }

  if (safeMessage.includes('timed out')) {
    const error = new Error('AI generation request timed out. Please try a more specific or concise prompt.');
    error.status = 504;
    throw error;
  }

  const error = new Error(safeMessage);
  error.status = 500;
  throw error;
}
