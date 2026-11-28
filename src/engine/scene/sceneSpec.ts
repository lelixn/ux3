export type SceneObjectType = 'box' | 'sphere' | 'cone';

export interface SceneSpecObject {
  id: string;
  name: string;
  type: SceneObjectType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  visible?: boolean;
  roughness?: number;
  metalness?: number;
  wireframe?: boolean;
}

export interface SceneSpec {
  version: '1.0';
  scene: {
    name: string;
    backgroundColor: string;
  };
  objects: SceneSpecObject[];
  _savedAt?: string;
}
