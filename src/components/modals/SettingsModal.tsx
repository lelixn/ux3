import { X, Sliders, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: Props) {
  const backgroundColor = useEditorStore((s) => s.backgroundColor);
  const setBackgroundColor = useEditorStore((s) => s.setBackgroundColor);
  const cameraProjection = useEditorStore((s) => s.cameraProjection);
  const setCameraProjection = useEditorStore((s) => s.setCameraProjection);
  const showGrid = useEditorStore((s) => s.showGrid);
  const setShowGrid = useEditorStore((s) => s.setShowGrid);
  const showWireframe = useEditorStore((s) => s.showWireframe);
  const setShowWireframe = useEditorStore((s) => s.setShowWireframe);
  const enableShadows = useEditorStore((s) => s.enableShadows);
  const setEnableShadows = useEditorStore((s) => s.setEnableShadows);

  if (!isOpen) return null;

  const handleResetDefaults = () => {
    setBackgroundColor('#17171c');
    setCameraProjection('perspective');
    setShowGrid(true);
    setShowWireframe(false);
    setEnableShadows(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Sliders size={15} />
            VIEWPORT & ENGINE SETTINGS
          </div>
          <button className="btn icon-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="modal-body">
          <div className="settings-section">
            <span className="section-label">Camera & Projection</span>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">Projection Mode</div>
                <div className="settings-row-desc">Switch between 3D perspective and isometric orthographic view</div>
              </div>
              <div className="button-group">
                <button
                  className={`btn ${cameraProjection === 'perspective' ? 'primary' : ''}`}
                  onClick={() => setCameraProjection('perspective')}
                >
                  Perspective
                </button>
                <button
                  className={`btn ${cameraProjection === 'orthographic' ? 'primary' : ''}`}
                  onClick={() => setCameraProjection('orthographic')}
                >
                  Orthographic
                </button>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <span className="section-label">Environment & Lighting</span>

            <div className="settings-row">
              <div>
                <div className="settings-row-label">Background Color</div>
                <div className="settings-row-desc">Sky and canvas background color for current scene</div>
              </div>
              <div className="color-row">
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                />
                <span className="color-hex">{backgroundColor.toUpperCase()}</span>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-label">Realtime Shadows</div>
                <div className="settings-row-desc">Directional lighting shadows on objects and ground plane</div>
              </div>
              <button
                className={`toggle-btn ${enableShadows ? 'on' : 'off'}`}
                onClick={() => setEnableShadows(!enableShadows)}
              >
                {enableShadows ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          <div className="settings-section">
            <span className="section-label">Helpers & Debugging</span>

            <div className="settings-row">
              <div>
                <div className="settings-row-label">Infinite Grid</div>
                <div className="settings-row-desc">Show coordinate reference grid on ground plane</div>
              </div>
              <button
                className={`toggle-btn ${showGrid ? 'on' : 'off'}`}
                onClick={() => setShowGrid(!showGrid)}
              >
                {showGrid ? 'Visible' : 'Hidden'}
              </button>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-label">Global Wireframe</div>
                <div className="settings-row-desc">Render all 3D geometries in wireframe mode</div>
              </div>
              <button
                className={`toggle-btn ${showWireframe ? 'on' : 'off'}`}
                onClick={() => setShowWireframe(!showWireframe)}
              >
                {showWireframe ? 'On' : 'Off'}
              </button>
            </div>
          </div>

          <div className="modal-footer-row">
            <button className="btn" onClick={handleResetDefaults}>
              <RotateCcw size={12} /> Reset to Defaults
            </button>
            <button className="btn primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
