import { useState, useMemo } from 'react';
import {
  Box,
  Circle,
  Triangle,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  ChevronDown,
  Search,
  X,
  Copy,
} from 'lucide-react';
import { useEditorStore, type ObjectType, type SceneObject } from '../../stores/editorStore';

function ObjectIcon({ type }: { type: ObjectType }) {
  if (type === 'sphere') return <Circle size={12} />;
  if (type === 'cone') return <Triangle size={12} />;
  return <Box size={12} />;
}

function ObjectRow({ object }: { object: SceneObject }) {
  const selectedId = useEditorStore((s) => s.selectedId);
  const selectObject = useEditorStore((s) => s.selectObject);
  const updateObject = useEditorStore((s) => s.updateObject);
  const deleteObject = useEditorStore((s) => s.deleteObject);
  const duplicateObject = useEditorStore((s) => s.duplicateObject);

  const [renaming, setRenaming] = useState(false);
  const [nameValue, setNameValue] = useState(object.name);

  const isSelected = selectedId === object.id;

  function commitRename() {
    setRenaming(false);
    if (nameValue.trim()) {
      updateObject(object.id, { name: nameValue.trim() });
    } else {
      setNameValue(object.name);
    }
  }

  return (
    <div
      className={`object-item ${isSelected ? 'active' : ''} ${!object.visible ? 'dimmed' : ''}`}
      onClick={() => selectObject(object.id)}
    >
      <span className="object-icon" style={{ color: object.color }}>
        <ObjectIcon type={object.type} />
      </span>

      {renaming ? (
        <input
          className="object-rename-input"
          value={nameValue}
          autoFocus
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setNameValue(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename();
            if (e.key === 'Escape') {
              setRenaming(false);
              setNameValue(object.name);
            }
            e.stopPropagation();
          }}
        />
      ) : (
        <span
          className="object-name"
          onDoubleClick={(e) => {
            e.stopPropagation();
            setRenaming(true);
          }}
          title="Double-click to rename"
        >
          {object.name}
        </span>
      )}

      <div className="object-actions">
        <button
          className="obj-action-btn"
          title="Duplicate object"
          onClick={(e) => {
            e.stopPropagation();
            duplicateObject(object.id);
          }}
        >
          <Copy size={11} />
        </button>
        <button
          className="obj-action-btn"
          title={object.visible ? 'Hide object' : 'Show object'}
          onClick={(e) => {
            e.stopPropagation();
            updateObject(object.id, { visible: !object.visible });
          }}
        >
          {object.visible ? <Eye size={11} /> : <EyeOff size={11} />}
        </button>
        <button
          className="obj-action-btn danger"
          title="Delete object"
          onClick={(e) => {
            e.stopPropagation();
            deleteObject(object.id);
          }}
        >
          <Trash2 size={11} />
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const objects = useEditorStore((s) => s.objects);
  const addObject = useEditorStore((s) => s.addObject);

  const [addOpen, setAddOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const addButtons: { type: ObjectType; label: string }[] = [
    { type: 'box', label: 'Cube' },
    { type: 'sphere', label: 'Sphere' },
    { type: 'cone', label: 'Cone' },
  ];

  const filteredObjects = useMemo(() => {
    return objects.filter((obj) => {
      const matchesSearch =
        !searchQuery.trim() ||
        obj.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        obj.type.toLowerCase().includes(searchQuery.toLowerCase().trim());
      const matchesType = typeFilter === 'all' || obj.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [objects, searchQuery, typeFilter]);

  return (
    <aside className="panel">
      <div className="panel-header">
        <span>SCENE HIERARCHY</span>
        <span className="panel-badge">{objects.length}</span>
      </div>

      <div className="panel-content">
        {/* Add Object Dropdown / Grid */}
        <div
          className="collapsible-header"
          onClick={() => setAddOpen((v) => !v)}
        >
          <Plus size={11} />
          <span>Add Object</span>
          <ChevronDown
            size={11}
            style={{
              marginLeft: 'auto',
              transform: addOpen ? 'none' : 'rotate(-90deg)',
              transition: 'transform 0.15s',
            }}
          />
        </div>

        {addOpen && (
          <div className="add-object-grid">
            {addButtons.map((btn) => (
              <button
                key={btn.type}
                className="btn add-btn"
                onClick={() => addObject(btn.type)}
                title={`Add ${btn.label} to scene`}
              >
                <ObjectIcon type={btn.type} />
                <span>+ {btn.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Search input */}
        <div className="search-bar">
          <Search size={12} className="search-icon" />
          <input
            type="text"
            placeholder="Filter scene objects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              <X size={11} />
            </button>
          )}
        </div>

        {/* Object type filter chips */}
        <div className="filter-chips">
          {(['all', 'box', 'sphere', 'cone'] as const).map((t) => (
            <button
              key={t}
              className={`filter-chip ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'all' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Objects list */}
        <div className="section-label">
          <span>Objects</span>
          {filteredObjects.length !== objects.length && (
            <span className="filter-count">({filteredObjects.length} shown)</span>
          )}
        </div>

        {objects.length === 0 ? (
          <p className="empty-selection">No objects in scene. Add one above or describe a world with AI.</p>
        ) : filteredObjects.length === 0 ? (
          <p className="empty-selection">No objects match "{searchQuery}".</p>
        ) : (
          <div className="object-list">
            {filteredObjects.map((obj) => (
              <ObjectRow key={obj.id} object={obj} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
