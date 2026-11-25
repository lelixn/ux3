import { create } from "zustand";

export type ObjectType = "box" | "sphere" | "cone";
export type TransformMode = "translate" | "rotate" | "scale";

export interface SceneObject {
  id: string;
  name: string;
  type: ObjectType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}

interface EditorState {
  objects: SceneObject[];
  selectedId: string | null;
  transformMode: TransformMode;
  sceneName: string;
  backgroundColor: string;
  replaceScene: (
    objects: SceneObject[],
    sceneName: string,
    backgroundColor: string,
  ) => void;
  addObject: (type: ObjectType) => void;
  selectObject: (id: string | null) => void;
  updateObject: (id: string, changes: Partial<SceneObject>) => void;
  deleteObject: (id: string) => void;
  setTransformMode: (mode: TransformMode) => void;
}

const initialObjects: SceneObject[] = [
  {
    id: "cube-1",
    name: "Cube",
    type: "box",
    position: [0, 0.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: "#7866ee",
  },
  {
    id: "sphere-1",
    name: "Sphere",
    type: "sphere",
    position: [2.2, 0.6, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: "#24b8a5",
  },
  {
    id: "cone-1",
    name: "Cone",
    type: "cone",
    position: [-2.2, 0.65, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: "#e6a34b",
  },
];

export const useEditorStore = create<EditorState>((set) => ({
    sceneName: 'Untitled Project',
backgroundColor: '#17171c',
  objects: initialObjects,
  selectedId: "cube-1",
  transformMode: "translate",

  addObject: (type) =>
    set((state) => {
      const count =
        state.objects.filter((object) => object.type === type).length + 1;

      const labels = {
        box: "Cube",
        sphere: "Sphere",
        cone: "Cone",
      };

      const newObject: SceneObject = {
        id: crypto.randomUUID(),
        name: `${labels[type]} ${count}`,
        type,
        position: [0, 0.5, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        color: "#7866ee",
      };

      return {
        objects: [...state.objects, newObject],
        selectedId: newObject.id,
      };
    }),

  selectObject: (id) => set({ selectedId: id }),

  updateObject: (id, changes) =>
    set((state) => ({
      objects: state.objects.map((object) =>
        object.id === id ? { ...object, ...changes } : object,
      ),
    })),

  deleteObject: (id) =>
    set((state) => {
      const remaining = state.objects.filter((object) => object.id !== id);

      return {
        objects: remaining,
        selectedId:
          state.selectedId === id
            ? (remaining[0]?.id ?? null)
            : state.selectedId,
      };
    }),
    replaceScene: (objects, sceneName, backgroundColor) =>
  set({
    objects,
    sceneName,
    backgroundColor,
    selectedId: objects[0]?.id ?? null,
  }),

  setTransformMode: (mode) => set({ transformMode: mode }),
}));
