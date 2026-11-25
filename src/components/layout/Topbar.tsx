import { useEditorStore, type TransformMode } from "../../stores/editorStore";

export default function Topbar() {
  const transformMode = useEditorStore((state) => state.transformMode);

  const sceneName = useEditorStore((state) => state.sceneName);

  const setTransformMode = useEditorStore((state) => state.setTransformMode);

  const tools: { mode: TransformMode; label: string }[] = [
    { mode: "translate", label: "Move" },
    { mode: "rotate", label: "Rotate" },
    { mode: "scale", label: "Scale" },
  ];

  return (
    <header className="topbar">
      <div className="brand">
        UX<span>3</span>
      </div>

      <div className="topbar-center">{sceneName}</div>

      <div className="topbar-actions">
        <div className="transform-tools">
          {tools.map((tool) => (
            <button
              key={tool.mode}
              className={`btn tool-btn ${
                transformMode === tool.mode ? "active" : ""
              }`}
              onClick={() => setTransformMode(tool.mode)}
            >
              {tool.label}
            </button>
          ))}
        </div>

        <button className="btn">Save Project</button>
        <button className="btn">Export</button>
        <button className="btn primary">Preview</button>
      </div>
    </header>
  );
}
