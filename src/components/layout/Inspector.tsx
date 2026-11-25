
import { useEditorStore } from '../../stores/editorStore';

type Axis = 0 | 1 | 2;

export default function Inspector() {
  const objects = useEditorStore((state) => state.objects);
  const selectedId = useEditorStore((state) => state.selectedId);
  const updateObject = useEditorStore((state) => state.updateObject);

  const selectedObject = objects.find(
    (object) => object.id === selectedId
  );

  if (!selectedObject) {
    return (
      <aside className="panel right">
        <div className="panel-header">INSPECTOR</div>
        <div className="panel-content">
          <p className="empty-selection">
            Select an object to inspect its properties.
          </p>
        </div>
      </aside>
    );
  }

  function updateVector(
    key: 'position' | 'rotation' | 'scale',
    axis: Axis,
    value: number
  ) {
    if (!selectedObject) return;

    const next = [...selectedObject[key]] as [
      number,
      number,
      number
    ];

    next[axis] = value;

    updateObject(selectedObject.id, {
      [key]: next,
    });
  }

  const vectorFields = [
    {
      label: 'Position',
      key: 'position' as const,
      values: selectedObject.position,
      multiplier: 1,
    },
    {
      label: 'Rotation',
      key: 'rotation' as const,
      values: selectedObject.rotation,
      multiplier: 180 / Math.PI,
    },
    {
      label: 'Scale',
      key: 'scale' as const,
      values: selectedObject.scale,
      multiplier: 1,
    },
  ];

  return (
    <aside className="panel right">
      <div className="panel-header">INSPECTOR</div>

      <div className="panel-content">
        <div className="section-label">Object Properties</div>

        <div className="field">
          <label>Object Name</label>
          <input
            value={selectedObject.name}
            onChange={(event) =>
              updateObject(selectedObject.id, {
                name: event.target.value,
              })
            }
          />
        </div>

        {vectorFields.map((group) => (
          <div key={group.key}>
            <div className="section-label">
              {group.label}
            </div>

            {(['X', 'Y', 'Z'] as const).map((axis, index) => (
              <div className="field" key={axis}>
                <label>{axis}</label>

                <input
                  type="number"
                  step="0.1"
                  value={Number(
                    (group.values[index] * group.multiplier).toFixed(2)
                  )}
                  onChange={(event) => {
                    const value = Number(event.target.value);

                    updateVector(
                      group.key,
                      index as Axis,
                      value / group.multiplier
                    );
                  }}
                />
              </div>
            ))}
          </div>
        ))}

        <div className="section-label">Material</div>

        <div className="field">
          <label>Base Color</label>
          <input
            type="color"
            value={selectedObject.color}
            onChange={(event) =>
              updateObject(selectedObject.id, {
                color: event.target.value,
              })
            }
          />
        </div>
      </div>
    </aside>
  );
}
