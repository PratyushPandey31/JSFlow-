import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SimulatorPage from './pages/SimulatorPage';
import EventLoopPage from './pages/EventLoopPage';
import HeapExplorerPage from './pages/HeapExplorerPage';
import LearningHubPage from './pages/LearningHubPage';
import useSimulatorStore from './store/simulatorStore';

const pages = {
  simulator: SimulatorPage,
  eventloop: EventLoopPage,
  heap: HeapExplorerPage,
  learning: LearningHubPage,
};

function SettingsPage() {
  return (
    <div className="p-8 text-slate-400 text-sm">
      <h2 className="text-xl font-bold text-slate-200 mb-4">Settings</h2>
      <p>Configuration options coming soon.</p>
    </div>
  );
}

export default function App() {
  const { activePage } = useSimulatorStore();
  const PageComponent = pages[activePage] || SettingsPage;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-primary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />

        {/* Page content */}
        <main className="flex-1 overflow-hidden min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <PageComponent />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
