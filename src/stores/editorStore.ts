import { create } from 'zustand';

export type ObjectType = 'box' | 'sphere' | 'cone';
export type TransformMode = 'translate' | 'rotate' | 'scale';
export type CameraProjection = 'perspective' | 'orthographic';

export interface SceneObject {
  id: string;
  name: string;
  type: ObjectType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  visible: boolean;
  roughness?: number;
  metalness?: number;
  wireframe?: boolean;
}

export interface SavedProjectMeta {
  key: string;
  name: string;
  objectCount: number;
  updatedAt: string;
}

interface HistoryEntry {
  objects: SceneObject[];
  sceneName: string;
  backgroundColor: string;
}

interface EditorState {
  // Scene Data
  objects: SceneObject[];
  selectedId: string | null;
  transformMode: TransformMode;
  sceneName: string;
  backgroundColor: string;
  isPreviewMode: boolean;
  lastSavedAt: string | null;

  // Viewport Settings
  cameraProjection: CameraProjection;
  showGrid: boolean;
  showWireframe: boolean;
  enableShadows: boolean;

  // History & Undo/Redo
  history: HistoryEntry[];
  historyIndex: number;
  projectFilePath: string | null;
  promptHistory: string[];

  // Actions
  replaceScene: (objects: SceneObject[], sceneName: string, backgroundColor: string) => void;
  addObject: (type: ObjectType) => void;
  duplicateObject: (id: string) => void;
  selectObject: (id: string | null) => void;
  updateObject: (id: string, changes: Partial<SceneObject>) => void;
  deleteObject: (id: string) => void;
  setTransformMode: (mode: TransformMode) => void;
  setSceneName: (name: string) => void;
  setBackgroundColor: (color: string) => void;
  setPreviewMode: (enabled: boolean) => void;
  setCameraProjection: (projection: CameraProjection) => void;
  setShowGrid: (show: boolean) => void;
  setShowWireframe: (show: boolean) => void;
  setEnableShadows: (enable: boolean) => void;
  setLastSavedAt: (timestamp: string | null) => void;
  addPromptToHistory: (prompt: string) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  setProjectFilePath: (path: string | null) => void;
}

const DEFAULT_OBJECTS: SceneObject[] = [
  {
    id: 'cube-1',
    name: 'Cube',
    type: 'box',
    position: [0, 0.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: '#7866ee',
    visible: true,
    roughness: 0.4,
    metalness: 0.15,
  },
  {
    id: 'sphere-1',
    name: 'Sphere',
    type: 'sphere',
    position: [2.2, 0.6, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: '#24b8a5',
    visible: true,
    roughness: 0.3,
    metalness: 0.25,
  },
  {
    id: 'cone-1',
    name: 'Cone',
    type: 'cone',
    position: [-2.2, 0.65, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: '#e6a34b',
    visible: true,
    roughness: 0.5,
    metalness: 0.1,
  },
];

const MAX_HISTORY = 50;

function snapshot(state: EditorState): HistoryEntry {
  return {
    objects: state.objects.map((o) => ({
      ...o,
      position: [...o.position] as [number, number, number],
      rotation: [...o.rotation] as [number, number, number],
      scale: [...o.scale] as [number, number, number],
    })),
    sceneName: state.sceneName,
    backgroundColor: state.backgroundColor,
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  objects: DEFAULT_OBJECTS,
  selectedId: 'cube-1',
  transformMode: 'translate',
  sceneName: 'Untitled Project',
  backgroundColor: '#17171c',
  isPreviewMode: false,
  lastSavedAt: null,

  cameraProjection: 'perspective',
  showGrid: true,
  showWireframe: false,
  enableShadows: true,

  history: [],
  historyIndex: -1,
  projectFilePath: null,
  promptHistory: [
    'Create a futuristic cyberpunk city with skyscrapers and neon lights',
    'Build a modern minimalist architectural house on a hillside',
    'Generate a low-poly forest with trees, rocks and a stream',
  ],

  pushHistory: () => {
    const state = get();
    const entry = snapshot(state);
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(entry);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const state = get();
    if (state.historyIndex <= 0) return;
    const newIndex = state.historyIndex - 1;
    const entry = state.history[newIndex];
    set({
      objects: entry.objects,
      sceneName: entry.sceneName,
      backgroundColor: entry.backgroundColor,
      historyIndex: newIndex,
    });
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;
    const newIndex = state.historyIndex + 1;
    const entry = state.history[newIndex];
    set({
      objects: entry.objects,
      sceneName: entry.sceneName,
      backgroundColor: entry.backgroundColor,
      historyIndex: newIndex,
    });
  },

  replaceScene: (objects, sceneName, backgroundColor) => {
    get().pushHistory();
    set({
      objects,
      sceneName,
      backgroundColor,
      selectedId: objects[0]?.id ?? null,
    });
  },

  addObject: (type) =>
    set((state) => {
      const count = state.objects.filter((o) => o.type === type).length + 1;
      const labels: Record<ObjectType, string> = { box: 'Cube', sphere: 'Sphere', cone: 'Cone' };
      const newObject: SceneObject = {
        id: `${type}-${crypto.randomUUID().slice(0, 8)}`,
        name: `${labels[type]} ${count}`,
        type,
        position: [0, 0.5, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        color: '#7866ee',
        visible: true,
        roughness: 0.4,
        metalness: 0.15,
      };

      const entry = snapshot(state as EditorState);
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(entry);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();

      return {
        objects: [...state.objects, newObject],
        selectedId: newObject.id,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  duplicateObject: (id) =>
    set((state) => {
      const source = state.objects.find((o) => o.id === id);
      if (!source) return state;

      const newObject: SceneObject = {
        ...source,
        id: `${source.type}-${crypto.randomUUID().slice(0, 8)}`,
        name: `${source.name} (Copy)`,
        position: [source.position[0] + 0.8, source.position[1], source.position[2] + 0.8],
        rotation: [...source.rotation],
        scale: [...source.scale],
      };

      const entry = snapshot(state as EditorState);
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(entry);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();

      return {
        objects: [...state.objects, newObject],
        selectedId: newObject.id,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  selectObject: (id) => set({ selectedId: id }),

  updateObject: (id, changes) =>
    set((state) => ({
      objects: state.objects.map((o) => (o.id === id ? { ...o, ...changes } : o)),
    })),

  deleteObject: (id) =>
    set((state) => {
      const entry = snapshot(state as EditorState);
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(entry);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      const remaining = state.objects.filter((o) => o.id !== id);
      return {
        objects: remaining,
        selectedId: state.selectedId === id ? (remaining[0]?.id ?? null) : state.selectedId,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  setTransformMode: (mode) => set({ transformMode: mode }),
  setSceneName: (name) => set({ sceneName: name }),
  setBackgroundColor: (color) => set({ backgroundColor: color }),
  setPreviewMode: (enabled) => set({ isPreviewMode: enabled }),
  setCameraProjection: (projection) => set({ cameraProjection: projection }),
  setShowGrid: (show) => set({ showGrid: show }),
  setShowWireframe: (show) => set({ showWireframe: show }),
  setEnableShadows: (enable) => set({ enableShadows: enable }),
  setLastSavedAt: (timestamp) => set({ lastSavedAt: timestamp }),

  addPromptToHistory: (prompt) =>
    set((state) => {
      const trimmed = prompt.trim();
      if (!trimmed) return state;
      const filtered = state.promptHistory.filter((p) => p !== trimmed);
      return {
        promptHistory: [trimmed, ...filtered].slice(0, 15),
      };
    }),

  setProjectFilePath: (path) => set({ projectFilePath: path }),
}));
