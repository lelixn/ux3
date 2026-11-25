
import Topbar from './components/layout/Topbar';
import Sidebar from './components/layout/Sidebar';
import Inspector from './components/layout/Inspector';
import Viewport from './components/viewport/Viewport';
import PromptPanel from './components/ai/PromptPanel';
import './styles/global.css';

export default function App() {
  return (
    <main className="app">
      <Topbar />

      <section className="workspace">
        <Sidebar />
        <Viewport />
        <Inspector />
      </section>

      <PromptPanel />
    </main>
  );
}
