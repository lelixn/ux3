import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Move,
  RotateCcw,
  Maximize2,
  Save,
  FolderOpen,
  Download,
  Upload,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Settings,
  Check,
} from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { exportSceneSpec, loadSceneSpec } from '../../engine/scene/sceneSpecAdapter';
import ProjectManagerModal from '../modals/ProjectManagerModal';
import SettingsModal from '../modals/SettingsModal';

export default function Topbar() {
  const transformMode = useEditorStore((s) => s.transformMode);
  const setTransformMode = useEditorStore((s) => s.setTransformMode);
  const sceneName = useEditorStore((s) => s.sceneName);
  const setSceneName = useEditorStore((s) => s.setSceneName);
  const isPreviewMode = useEditorStore((s) => s.isPreviewMode);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const historyIndex = useEditorStore((s) => s.historyIndex);
  const history = useEditorStore((s) => s.history);
  const projectFilePath = useEditorStore((s) => s.projectFilePath);
  const setProjectFilePath = useEditorStore((s) => s.setProjectFilePath);
  const lastSavedAt = useEditorStore((s) => s.lastSavedAt);
  const setLastSavedAt = useEditorStore((s) => s.setLastSavedAt);

  const [editingNameValue, setEditingNameValue] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const importRef = useRef<HTMLInputElement>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  }, []);

  const handleSave = useCallback(() => {
    const spec = exportSceneSpec();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const payload = {
      ...spec,
      _savedAt: `${new Date().toLocaleDateString()} ${timeStr}`,
    };
    const json = JSON.stringify(payload, null, 2);
    const key = `ux3_project_${spec.scene.name.trim().toLowerCase().replace(/\s+/g, '_')}`;
    localStorage.setItem(key, json);
    setProjectFilePath(key);
    setLastSavedAt(timeStr);
    showNotification(`Saved "${spec.scene.name}"`);
  }, [setProjectFilePath, setLastSavedAt, showNotification]);

  const handleExport = useCallback(() => {
    const spec = exportSceneSpec();
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${spec.scene.name.replace(/\s+/g, '_')}.ux3.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification(`Exported ${spec.scene.name}.ux3.json`);
  }, [showNotification]);

  function handleImportClick() {
    importRef.current?.click();
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        const result = loadSceneSpec(json);
        if (!result.success) {
          alert(`Invalid SceneSpec file:\n\n${result.error}`);
        } else {
          showNotification(`Imported "${result.sceneName}" (${result.objectCount} objects)`);
        }
      } catch {
        alert('File is not a valid JSON document.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function startEditingName() {
    setEditingNameValue(sceneName);
  }

  function commitName() {
    const v = editingNameValue?.trim();
    setEditingNameValue(null);
    if (v && v !== sceneName) {
      setSceneName(v);
      showNotification(`Renamed to "${v}"`);
    }
  }

  function cancelName() {
    setEditingNameValue(null);
  }

  // Global Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const ctrl = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape' && isPreviewMode) {
        setPreviewMode(false);
        return;
      }

      if (!ctrl) return;

      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === 's') {
        e.preventDefault();
        handleSave();
      } else if (e.key === 'e') {
        e.preventDefault();
        handleExport();
      } else if (e.key === 'p') {
        e.preventDefault();
        setPreviewMode(!isPreviewMode);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, handleSave, handleExport, isPreviewMode, setPreviewMode]);

  return (
    <>
      <header className="topbar">
        {/* Brand */}
        <div className="topbar-brand">
          <div className="brand">UX<span>3</span></div>
          <span className="brand-badge">STUDIO</span>
        </div>

        {/* Scene name & Save Status */}
        <div className="topbar-center">
          {editingNameValue !== null ? (
            <input
              className="scene-name-input"
              value={editingNameValue}
              autoFocus
              onChange={(e) => setEditingNameValue(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
                if (e.key === 'Escape') cancelName();
              }}
            />
          ) : (
            <span
              className="scene-name"
              onClick={startEditingName}
              title="Click to rename scene"
            >
              {sceneName}
            </span>
          )}

          {notification ? (
            <span className="save-status">
              <Check size={11} /> {notification}
            </span>
          ) : lastSavedAt ? (
            <span className="last-saved-meta" title={projectFilePath || 'Saved in browser'}>
              Saved {lastSavedAt}
            </span>
          ) : null}
        </div>

        {/* Actions */}
        <div className="topbar-actions">
          {/* Transform tools */}
          <div className="transform-tools">
            {([
              { mode: 'translate' as const, icon: <Move size={13} />, label: 'Move (G)' },
              { mode: 'rotate' as const, icon: <RotateCcw size={13} />, label: 'Rotate (R)' },
              { mode: 'scale' as const, icon: <Maximize2 size={13} />, label: 'Scale (S)' },
            ]).map((t) => (
              <button
                key={t.mode}
                className={`btn tool-btn ${transformMode === t.mode ? 'active' : ''}`}
                onClick={() => setTransformMode(t.mode)}
                title={t.label}
              >
                {t.icon}
              </button>
            ))}
          </div>

          <div className="topbar-divider" />

          {/* Undo / Redo */}
          <button
            className="btn icon-btn"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={13} />
          </button>
          <button
            className="btn icon-btn"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
          >
            <Redo2 size={13} />
          </button>

          <div className="topbar-divider" />

          {/* Project operations */}
          <button className="btn" onClick={handleSave} title="Save project to browser storage (Ctrl+S)">
            <Save size={13} /> Save
          </button>
          <button className="btn icon-btn" onClick={() => setIsProjectsOpen(true)} title="Open saved projects">
            <FolderOpen size={13} />
          </button>
          <button className="btn icon-btn" onClick={handleImportClick} title="Import SceneSpec JSON file">
            <Upload size={13} />
          </button>
          <button className="btn icon-btn" onClick={handleExport} title="Export SceneSpec JSON (Ctrl+E)">
            <Download size={13} />
          </button>

          <div className="topbar-divider" />

          {/* Preview & Settings */}
          <button
            className={`btn ${isPreviewMode ? 'primary' : ''}`}
            onClick={() => setPreviewMode(!isPreviewMode)}
            title="Toggle full-screen preview (Ctrl+P / Esc)"
          >
            {isPreviewMode ? <><EyeOff size={13} /> Exit</> : <><Eye size={13} /> Preview</>}
          </button>

          <button
            className="btn icon-btn"
            onClick={() => setIsSettingsOpen(true)}
            title="Viewport & Engine Settings"
          >
            <Settings size={13} />
          </button>
        </div>

        <input
          ref={importRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleImportFile}
        />
      </header>

      {/* Modals */}
      {isProjectsOpen && (
        <ProjectManagerModal
          isOpen={isProjectsOpen}
          onClose={() => setIsProjectsOpen(false)}
          onNotify={showNotification}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </>
  );
}
