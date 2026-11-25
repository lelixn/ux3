
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const sceneSpecJsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['version', 'scene', 'objects'],
  properties: {
    version: {
      type: 'string',
      enum: ['1.0'],
    },

    scene: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'backgroundColor'],
      properties: {
        name: {
          type: 'string',
        },
        backgroundColor: {
          type: 'string',
          pattern: '^#[0-9a-fA-F]{6}$',
        },
      },
    },

    objects: {
      type: 'array',
      maxItems: 80,
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'id',
          'name',
          'type',
          'position',
          'rotation',
          'scale',
          'color',
        ],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },

          type: {
            type: 'string',
            enum: ['box', 'sphere', 'cone'],
          },

          position: {
            type: 'array',
            items: { type: 'number' },
            minItems: 3,
            maxItems: 3,
          },

          rotation: {
            type: 'array',
            items: { type: 'number' },
            minItems: 3,
            maxItems: 3,
          },

          scale: {
            type: 'array',
            items: { type: 'number' },
            minItems: 3,
            maxItems: 3,
          },

          color: {
            type: 'string',
            pattern: '^#[0-9a-fA-F]{6}$',
          },
        },
      },
    },
  },
};

export async function generateSceneSpec(prompt) {
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',

    store: false,

    instructions: `
You are UX3, an expert procedural 3D scene designer.

Convert the user's natural-language description into a complete
SceneSpec version 1.0.

Rules:
1. Return only the requested structured data.
2. Use only box, sphere and cone objects.
3. Every object must have a unique ID.
4. Use meaningful object names.
5. Create sensible positions, rotations and scales.
6. Use valid six-digit hexadecimal colors.
7. Use a maximum of 80 objects.
8. Distribute objects naturally to create a visually interesting scene.
9. Ground objects should be positioned appropriately.
10. Never generate executable code or scripts.
11. Prefer a coherent composition over random object placement.
12. Interpret dimensions and relative positioning realistically.
`,

    input: prompt,

    max_output_tokens: 5000,

    text: {
      format: {
        type: 'json_schema',
        name: 'ux3_scene_spec',
        strict: true,
        schema: sceneSpecJsonSchema,
      },
    },
  });

  if (response.status !== 'completed') {
    throw new Error('AI scene generation did not complete.');
  }

  if (!response.output_text) {
    throw new Error('AI returned an empty scene.');
  }

  return JSON.parse(response.output_text);
}
