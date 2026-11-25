
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// SceneSpec JSON Schema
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

export async function generateSceneSpec(prompt) {
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',

    contents: prompt,

    config: {
      systemInstruction: `
You are UX3, an expert procedural 3D scene designer.

Convert the user's natural language description
into a complete SceneSpec version 1.0.

Rules:

1. Generate structured JSON only.
2. Use only box, sphere and cone objects.
3. Every object must have a unique ID.
4. Use meaningful object names.
5. Generate sensible positions, rotations and scales.
6. Use valid six-digit hexadecimal colors.
7. Generate no more than 80 objects.
8. Create visually interesting compositions.
9. Position objects logically within the environment.
10. Never generate executable JavaScript or scripts.
11. Return a complete scene, not a partial description.
12. Keep the scene name meaningful.
      `,

      responseMimeType: 'application/json',
      responseJsonSchema: sceneSpecJsonSchema,
      temperature: 0.7,
    },
  });

  if (!response.text) {
    throw new Error('Gemini returned an empty response.');
  }

  return JSON.parse(response.text);
}
