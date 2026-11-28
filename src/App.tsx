
import Topbar from './components/layout/Topbar';
import Sidebar from './components/layout/Sidebar';
import Inspector from './components/layout/Inspector';
import Viewport from './components/viewport/Viewport';
import PromptPanel from './components/ai/PromptPanel';
import { useEditorStore } from './stores/editorStore';
import './styles/global.css';

export default function App() {
  const isPreviewMode = useEditorStore((s) => s.isPreviewMode);

  return (
    <main className="app">
      {!isPreviewMode && <Topbar />}

      <section className={`workspace ${isPreviewMode ? 'preview-mode' : ''}`}>
        {!isPreviewMode && <Sidebar />}
        <Viewport />
        {!isPreviewMode && <Inspector />}
      </section>

      {!isPreviewMode && <PromptPanel />}
    </main>
  );
}
