
import {
  useEditorStore,
  type ObjectType,
} from '../../stores/editorStore';

export default function Sidebar() {
  const objects = useEditorStore((state) => state.objects);
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const addObject = useEditorStore((state) => state.addObject);
  const deleteObject = useEditorStore((state) => state.deleteObject);

  const addButtons: { type: ObjectType; label: string }[] = [
    { type: 'box', label: 'Cube' },
    { type: 'sphere', label: 'Sphere' },
    { type: 'cone', label: 'Cone' },
  ];

  return (
    <aside className="panel">
      <div className="panel-header">
        SCENE HIERARCHY
        <span>{objects.length} objects</span>
      </div>

      <div className="panel-content">
        <div className="section-label">Add Object</div>

        <div className="add-object-grid">
          {addButtons.map((button) => (
            <button
              className="btn"
              key={button.type}
              onClick={() => addObject(button.type)}
            >
              + {button.label}
            </button>
          ))}
        </div>

        <div className="section-label">Scene Objects</div>

        {objects.map((object) => (
          <div
            key={object.id}
            className={`object-item ${
              selectedId === object.id ? 'active' : ''
            }`}
            onClick={() => selectObject(object.id)}
          >
            <span>
              {object.type === 'box'
                ? '◈'
                : object.type === 'sphere'
                  ? '◉'
                  : '△'}
            </span>

            <span>{object.name}</span>
          </div>
        ))}

        <div className="section-label">Actions</div>

        <button
          className="btn delete-btn"
          disabled={!selectedId}
          onClick={() => {
            if (selectedId) deleteObject(selectedId);
          }}
        >
          Delete Selected Object
        </button>
      </div>
    </aside>
  );
}
