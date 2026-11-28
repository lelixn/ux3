import { Trash2, Copy, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

type Axis = 0 | 1 | 2;

const COLOR_PRESETS = [
  '#7866EE', // UX3 Purple
  '#24B8A5', // Teal
  '#E6A34B', // Gold / Amber
  '#F47067', // Coral Red
  '#5477A6', // Steel Blue
  '#F472B6', // Neon Pink
  '#303B4B', // Slate Dark
  '#E5E7EB', // Pure White
];

function VectorField({
  label,
  field,
  multiplier = 1,
  step = 0.01,
  defaultVal = 0,
}: {
  label: string;
  field: 'position' | 'rotation' | 'scale';
  multiplier?: number;
  step?: number;
  defaultVal?: number;
}) {
  const selectedId = useEditorStore((s) => s.selectedId);
  const objects = useEditorStore((s) => s.objects);
  const updateObject = useEditorStore((s) => s.updateObject);

  const obj = objects.find((o) => o.id === selectedId);
  if (!obj) return null;

  const objId = obj.id;
  const values = obj[field] as [number, number, number];

  function handleChange(axis: Axis, raw: string) {
    const parsed = parseFloat(raw);
    if (isNaN(parsed)) return;
    const next = [...values] as [number, number, number];
    next[axis] = parsed / multiplier;
    updateObject(objId, { [field]: next });
  }

  function handleReset() {
    updateObject(objId, { [field]: [defaultVal, defaultVal, defaultVal] });
  }

  return (
    <div className="vector-field">
      <div className="vector-header">
        <span className="vector-label">{label}</span>
        <button
          className="vector-reset-btn"
          title={`Reset ${label} to ${defaultVal}`}
          onClick={handleReset}
        >
          <RotateCcw size={10} />
        </button>
      </div>
      <div className="vector-inputs">
        {(['X', 'Y', 'Z'] as const).map((axis, i) => (
          <div key={axis} className="vector-input-wrap">
            <span className={`axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
            <input
              type="number"
              step={step}
              value={Number((values[i] * multiplier).toFixed(3))}
              onChange={(e) => handleChange(i as Axis, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Inspector() {
  const selectedId = useEditorStore((s) => s.selectedId);
  const objects = useEditorStore((s) => s.objects);
  const updateObject = useEditorStore((s) => s.updateObject);
  const deleteObject = useEditorStore((s) => s.deleteObject);
  const duplicateObject = useEditorStore((s) => s.duplicateObject);

  const obj = objects.find((o) => o.id === selectedId);

  if (!obj) {
    return (
      <aside className="panel right">
        <div className="panel-header">INSPECTOR</div>
        <div className="panel-content">
          <p className="empty-selection">Select an object in the viewport or hierarchy to inspect its properties.</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="panel right">
      <div className="panel-header">
        <span>INSPECTOR</span>
        <div className="inspector-header-actions">
          <button
            className="btn icon-btn"
            title="Duplicate object"
            onClick={() => duplicateObject(obj.id)}
          >
            <Copy size={12} />
          </button>
          <button
            className="btn icon-btn danger-icon"
            title="Delete object"
            onClick={() => deleteObject(obj.id)}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="panel-content">
        {/* Identity & Visibility */}
        <div className="section-label">Identity</div>

        <div className="field">
          <label>Name</label>
          <input
            value={obj.name}
            onChange={(e) => updateObject(obj.id, { name: e.target.value })}
          />
        </div>

        <div className="field-grid-2">
          <div className="field">
            <label>Geometry</label>
            <input value={obj.type.toUpperCase()} readOnly className="readonly text-center" />
          </div>

          <div className="field">
            <label>Visibility</label>
            <button
              className={`toggle-btn w-full ${obj.visible ? 'on' : 'off'}`}
              onClick={() => updateObject(obj.id, { visible: !obj.visible })}
            >
              {obj.visible ? 'Visible' : 'Hidden'}
            </button>
          </div>
        </div>

        {/* Transform */}
        <div className="section-label">Transform</div>
        <VectorField label="Position (m)" field="position" step={0.1} defaultVal={0} />
        <VectorField label="Rotation (deg)" field="rotation" multiplier={180 / Math.PI} step={5} defaultVal={0} />
        <VectorField label="Scale" field="scale" step={0.1} defaultVal={1} />

        {/* Material & Appearance */}
        <div className="section-label">Material & Shading</div>

        <div className="field color-field">
          <label>Base Color</label>
          <div className="color-row">
            <input
              type="color"
              value={obj.color}
              onChange={(e) => updateObject(obj.id, { color: e.target.value })}
            />
            <span className="color-hex">{obj.color.toUpperCase()}</span>
          </div>

          {/* Color Presets */}
          <div className="color-presets">
            {COLOR_PRESETS.map((hex) => (
              <button
                key={hex}
                className={`color-preset-dot ${obj.color.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`}
                style={{ backgroundColor: hex }}
                onClick={() => updateObject(obj.id, { color: hex })}
                title={`Set color to ${hex}`}
              />
            ))}
          </div>
        </div>

        <div className="field">
          <div className="slider-label-row">
            <label>Roughness</label>
            <span className="slider-val">{Math.round((obj.roughness ?? 0.4) * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={obj.roughness ?? 0.4}
            onChange={(e) => updateObject(obj.id, { roughness: parseFloat(e.target.value) })}
          />
        </div>

        <div className="field">
          <div className="slider-label-row">
            <label>Metalness</label>
            <span className="slider-val">{Math.round((obj.metalness ?? 0.15) * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={obj.metalness ?? 0.15}
            onChange={(e) => updateObject(obj.id, { metalness: parseFloat(e.target.value) })}
          />
        </div>

        <div className="field toggle-field">
          <label>Wireframe Overlay</label>
          <button
            className={`toggle-btn ${obj.wireframe ? 'on' : 'off'}`}
            onClick={() => updateObject(obj.id, { wireframe: !obj.wireframe })}
          >
            {obj.wireframe ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </aside>
  );
}
