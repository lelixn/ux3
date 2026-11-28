import { useState, useRef, useCallback, useEffect } from 'react';
import { Sparkles, Loader2, X, Zap, History, ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { generateScene } from '../../services/api';
import { loadSceneSpec } from '../../engine/scene/sceneSpecAdapter';
import { useEditorStore } from '../../stores/editorStore';

type Status =
  | { kind: 'idle' }
  | { kind: 'loading'; elapsedSeconds: number }
  | { kind: 'success'; msg: string; sceneName: string; count: number }
  | { kind: 'error'; msg: string; prompt: string };

const EXAMPLE_PROMPTS = [
  'Create a futuristic cyberpunk city with neon skyscrapers and flying vehicles',
  'Build a modern minimalist architectural villa with courtyard and pool',
  'Generate a low-poly forest clearing with pine trees, boulders and campfire',
  'Create a grand sci-fi space station docking bay with cargo containers',
  'Build an ancient temple ruins complex with stone pillars and central altar',
];

export default function PromptPanel() {
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [showHistory, setShowHistory] = useState(false);

  const promptHistory = useEditorStore((s) => s.promptHistory);
  const addPromptToHistory = useEditorStore((s) => s.addPromptToHistory);

  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<number | null>(null);

  const isLoading = status.kind === 'loading';

  // Timer updater for loading state
  useEffect(() => {
    if (isLoading) {
      const startTime = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setStatus((prev) => (prev.kind === 'loading' ? { ...prev, elapsedSeconds: elapsed } : prev));
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLoading]);

  const handleCancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setStatus({ kind: 'idle' });
  }, []);

  const handleGenerate = useCallback(
    async (textToGenerate?: string) => {
      const targetText = (textToGenerate || prompt).trim();
      if (!targetText || isLoading) return;

      abortRef.current = new AbortController();
      setStatus({ kind: 'loading', elapsedSeconds: 0 });

      try {
        const res = await generateScene(targetText, abortRef.current.signal);

        if (!res.success) {
          setStatus({
            kind: 'error',
            msg: res.error ?? 'Unknown error from AI service.',
            prompt: targetText,
          });
          return;
        }

        const loadResult = loadSceneSpec(res.scene);
        if (!loadResult.success) {
          console.error('[UX3 AI Generation] SceneSpec schema validation failed:', loadResult.error);
          setStatus({
            kind: 'error',
            msg: 'The AI model generated an invalid 3D scene specification. Existing scene preserved.',
            prompt: targetText,
          });
          return;
        }

        addPromptToHistory(targetText);
        setPrompt('');
        setStatus({
          kind: 'success',
          msg: `Successfully generated "${loadResult.sceneName}"`,
          sceneName: loadResult.sceneName,
          count: loadResult.objectCount,
        });
      } catch (err: unknown) {
        if ((err as Error)?.name === 'AbortError') {
          setStatus({ kind: 'idle' });
        } else {
          setStatus({
            kind: 'error',
            msg: (err as Error)?.message || 'Generation failed.',
            prompt: targetText,
          });
        }
      }
    },
    [prompt, isLoading, addPromptToHistory]
  );

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  }

  function handleChipClick(chipText: string) {
    setPrompt(chipText);
    setStatus({ kind: 'idle' });
  }

  return (
    <section className="ai-panel">
      <div className="ai-panel-inner">
        {/* Header Row */}
        <div className="ai-header">
          <div className="ai-title">
            <Sparkles size={13} className="sparkle-icon" />
            <span>AI 3D WORLD GENERATOR</span>
          </div>

          <div className="ai-header-controls">
            <button
              className={`history-toggle-btn ${showHistory ? 'active' : ''}`}
              onClick={() => setShowHistory(!showHistory)}
              title="Toggle prompt history"
            >
              <History size={12} />
              <span>History ({promptHistory.length})</span>
              {showHistory ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
            </button>

            <span className="ai-provider-badge">
              <span className="provider-dot" />
              Gemini 3.8 Flash
            </span>
          </div>
        </div>

        {/* Prompt History Drawer */}
        {showHistory && (
          <div className="prompt-history-drawer">
            <div className="history-drawer-header">
              <span>Recent Prompts</span>
              <button className="btn-text" onClick={() => setShowHistory(false)}>
                Close
              </button>
            </div>
            {promptHistory.length === 0 ? (
              <p className="history-empty">No prompt history yet.</p>
            ) : (
              <div className="history-items">
                {promptHistory.map((item, idx) => (
                  <div key={idx} className="history-item">
                    <span className="history-text" onClick={() => handleChipClick(item)}>
                      {item}
                    </span>
                    <button
                      className="btn icon-btn"
                      onClick={() => {
                        setPrompt(item);
                        handleGenerate(item);
                      }}
                      title="Run this prompt"
                    >
                      <Zap size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Example Prompt Chips */}
        <div className="example-prompts">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button key={ex} className="example-pill" onClick={() => handleChipClick(ex)}>
              {ex}
            </button>
          ))}
        </div>

        {/* Prompt Input Box */}
        <div className={`prompt-box ${isLoading ? 'loading' : ''}`}>
          <Zap size={14} className="prompt-icon" />
          <textarea
            className="prompt-textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a natural-language description (e.g. 'Build a cyberpunk tower with neon roads and flying cars'). Press Enter to generate."
            rows={1}
            disabled={isLoading}
          />

          {isLoading ? (
            <div className="prompt-loading-actions">
              <span className="elapsed-counter">
                {status.kind === 'loading' ? `${status.elapsedSeconds}s` : ''}
              </span>
              <button className="btn cancel-btn" onClick={handleCancel} title="Cancel generation">
                <X size={13} /> Cancel
              </button>
            </div>
          ) : (
            <button
              className="btn primary generate-btn"
              onClick={() => handleGenerate()}
              disabled={!prompt.trim()}
            >
              Generate
            </button>
          )}
        </div>

        {/* Status / Error Bar */}
        <div className={`ai-status ${status.kind}`}>
          {status.kind === 'loading' && (
            <>
              <Loader2 size={12} className="spin" />
              <span>Generating procedural 3D scene with Gemini... ({status.elapsedSeconds}s)</span>
            </>
          )}

          {status.kind === 'success' && (
            <>
              <span className="status-dot success-dot" />
              <span>
                {status.msg} · Built {status.count} procedural objects.
              </span>
            </>
          )}

          {status.kind === 'error' && (
            <div className="error-status-wrap">
              <span className="status-dot error-dot" />
              <span className="error-text">{status.msg}</span>
              <button
                className="btn retry-btn"
                onClick={() => handleGenerate(status.prompt)}
              >
                <RotateCcw size={11} /> Retry
              </button>
            </div>
          )}

          {status.kind === 'idle' && (
            <span>SceneSpec 1.0 Engine · Ready · Describe your 3D environment above</span>
          )}
        </div>
      </div>
    </section>
  );
}
