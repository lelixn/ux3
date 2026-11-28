import { useState } from 'react';
import { X, Folder, Trash2, Plus, ArrowRight, Clock } from 'lucide-react';
import { useEditorStore, type SavedProjectMeta } from '../../stores/editorStore';
import { loadSceneSpec } from '../../engine/scene/sceneSpecAdapter';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function getSavedProjects(): SavedProjectMeta[] {
  const list: SavedProjectMeta[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('ux3_project_')) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          list.push({
            key,
            name: parsed.scene?.name || key.replace('ux3_project_', ''),
            objectCount: Array.isArray(parsed.objects) ? parsed.objects.length : 0,
            updatedAt: parsed._savedAt || 'Saved in browser',
          });
        }
      } catch {
        // ignore corrupted keys
      }
    }
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export default function ProjectManagerModal({ isOpen, onClose, onNotify }: Props) {
  const [projects, setProjects] = useState<SavedProjectMeta[]>(() => getSavedProjects());

  const replaceScene = useEditorStore((s) => s.replaceScene);
  const setProjectFilePath = useEditorStore((s) => s.setProjectFilePath);
  const setLastSavedAt = useEditorStore((s) => s.setLastSavedAt);

  if (!isOpen) return null;

  const handleLoad = (key: string) => {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const res = loadSceneSpec(parsed);
      if (res.success) {
        setProjectFilePath(key);
        setLastSavedAt(new Date().toLocaleTimeString());
        onNotify(`Opened "${res.sceneName}"`);
        onClose();
      } else {
        alert(`Failed to load scene:\n${res.error}`);
      }
    } catch {
      alert('Corrupted project JSON.');
    }
  };

  const handleDelete = (key: string, name: string) => {
    if (confirm(`Delete saved project "${name}"?`)) {
      localStorage.removeItem(key);
      setProjects(getSavedProjects());
      onNotify(`Deleted "${name}"`);
    }
  };

  const handleNewProject = () => {
    if (confirm('Create a new blank project? Any unsaved changes in the current scene will be cleared.')) {
      replaceScene([], 'Untitled Project', '#17171c');
      setProjectFilePath(null);
      setLastSavedAt(null);
      onNotify('Created new project');
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Folder size={15} />
            PROJECT MANAGER
          </div>
          <button className="btn icon-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-toolbar">
            <span className="text-secondary">{projects.length} saved project{projects.length === 1 ? '' : 's'}</span>
            <button className="btn primary" onClick={handleNewProject}>
              <Plus size={13} /> New Scene
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="modal-empty-state">
              <p>No saved projects in local browser storage.</p>
              <p className="text-muted">Use "Save Project" in the top bar to store your 3D scenes locally.</p>
            </div>
          ) : (
            <div className="project-list">
              {projects.map((proj) => (
                <div key={proj.key} className="project-item">
                  <div className="project-item-info">
                    <span className="project-item-name">{proj.name}</span>
                    <span className="project-item-meta">
                      <Clock size={11} /> {proj.objectCount} objects · {proj.updatedAt}
                    </span>
                  </div>
                  <div className="project-item-actions">
                    <button
                      className="btn"
                      onClick={() => handleLoad(proj.key)}
                      title="Open project"
                    >
                      Open <ArrowRight size={12} />
                    </button>
                    <button
                      className="btn icon-btn danger-icon"
                      onClick={() => handleDelete(proj.key, proj.name)}
                      title="Delete project"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
