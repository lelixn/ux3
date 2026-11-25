
import { sceneSpecSchema } from './sceneSpec.schema';
import type { SceneSpec } from './sceneSpec';

import {
  useEditorStore,
  type SceneObject,
} from '../../stores/editorStore';

export function loadSceneSpec(input: unknown) {
  const result = sceneSpecSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false as const,
      error: result.error.issues
        .map((issue) => {
          const path = issue.path.join('.');
          return `${path || 'SceneSpec'}: ${issue.message}`;
        })
        .join('\n'),
    };
  }

  const spec = result.data;

  const objects: SceneObject[] = spec.objects.map((object) => ({
    ...object,
  }));

  useEditorStore.getState().replaceScene(
    objects,
    spec.scene.name,
    spec.scene.backgroundColor
  );

  return {
    success: true as const,
    sceneName: spec.scene.name,
    objectCount: objects.length,
  };
}

export function exportSceneSpec(): SceneSpec {
  const state = useEditorStore.getState();

  return {
    version: '1.0',
    scene: {
      name: state.sceneName,
      backgroundColor: state.backgroundColor,
    },
    objects: state.objects.map((object) => ({
      ...object,
      position: [...object.position] as [number, number, number],
      rotation: [...object.rotation] as [number, number, number],
      scale: [...object.scale] as [number, number, number],
    })),
  };
}
