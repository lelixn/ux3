
import { useState } from 'react';

import { loadSceneSpec } from '../../engine/scene/sceneSpecAdapter';
import { futuristicCityScene } from '../../engine/scene/examples';

export default function PromptPanel() {
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState(
    'SceneSpec Engine · Ready'
  );

  function handleSubmit() {
    if (!prompt.trim()) return;

    setStatus(
      'AI provider integration will be added in the next milestone.'
    );
  }

  function handleDemo() {
    const result = loadSceneSpec(futuristicCityScene);

    if (!result.success) {
      setStatus(`Scene validation failed: ${result.error}`);
      return;
    }

    setPrompt('');

    setStatus(
      `Successfully loaded ${result.sceneName} · ${result.objectCount} objects`
    );
  }

  return (
    <section className="ai-panel">
      <div className="ai-heading">
        UX3 AI ASSISTANT
      </div>

      <div className="prompt-box">
        <input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleSubmit();
          }}
          placeholder="Describe the 3D world you want to create..."
        />

        <button
          className="btn"
          onClick={handleDemo}
        >
          Load Demo Scene
        </button>

        <button
          className="btn primary"
          onClick={handleSubmit}
        >
          Generate
        </button>
      </div>

      <div className="status">
        {status}
      </div>
    </section>
  );
}
