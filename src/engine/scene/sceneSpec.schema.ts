import { z } from 'zod';

const vectorSchema = z.tuple([
  z.number().finite(),
  z.number().finite(),
  z.number().finite(),
]);

const sceneObjectSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  type: z.enum(['box', 'sphere', 'cone']),
  position: vectorSchema,
  rotation: vectorSchema,
  scale: vectorSchema,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  visible: z.boolean().optional().default(true),
  roughness: z.number().min(0).max(1).optional(),
  metalness: z.number().min(0).max(1).optional(),
  wireframe: z.boolean().optional(),
}).strict();

export const sceneSpecSchema = z.object({
  version: z.literal('1.0'),
  scene: z.object({
    name: z.string().min(1).max(100),
    backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }).strict(),
  objects: z.array(sceneObjectSchema).max(500),
  _savedAt: z.string().optional(),
}).strict().superRefine((spec, ctx) => {
  const ids = new Set<string>();
  spec.objects.forEach((object, index) => {
    if (ids.has(object.id)) {
      ctx.addIssue({
        code: 'custom',
        path: ['objects', index, 'id'],
        message: `Duplicate object ID: ${object.id}`,
      });
    }
    ids.add(object.id);
  });
});

export type ValidatedSceneSpec = z.infer<typeof sceneSpecSchema>;
