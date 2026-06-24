import { motion } from 'framer-motion';
import useSimulatorStore from '../store/simulatorStore';
import {
  LayoutDashboard, Database, RefreshCw, BookOpen,
  Settings, Terminal, Plus, Cpu
} from 'lucide-react';

const navItems = [
  { id: 'simulator', label: 'Simulator', icon: LayoutDashboard },
  { id: 'heap', label: 'Heap Explorer', icon: Database },
  { id: 'eventloop', label: 'Event Loop', icon: RefreshCw },
  { id: 'learning', label: 'Learning Hub', icon: BookOpen },
];

const bottomItems = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'terminal', label: 'Terminal', icon: Terminal },
];

export default function Sidebar() {
  const { activePage, setActivePage } = useSimulatorStore();

  return (
    <aside className="w-[200px] flex-shrink-0 flex flex-col h-full bg-bg-secondary border-r border-border-dim relative z-10">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border-dim">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-neon-cyan/10 border border-neon-cyan/40 flex items-center justify-center">
            <Cpu size={14} className="text-neon-cyan" />
          </div>
          <span className="text-neon-cyan font-bold text-sm text-glow-cyan tracking-wide">Core Engine</span>
        </div>
        <p className="text-[10px] text-slate-500 pl-9">Pratyush's AbyssIDE v1.0</p>
      </div>

      {/* New Instance button */}
      <div className="px-3 py-3">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border-dim text-slate-400 text-xs hover:border-neon-cyan/40 hover:text-neon-cyan transition-all duration-200 group">
          <Plus size={13} className="group-hover:rotate-90 transition-transform duration-300" />
          New Instance
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = activePage === id;
          return (
            <motion.button
              key={id}
              onClick={() => setActivePage(id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left
                ${active
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/25 glow-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-bg-card'
                }`}
            >
              <Icon size={15} className={active ? 'text-neon-cyan' : ''} />
              <span className={`text-xs font-medium ${active ? 'text-glow-cyan' : ''}`}>{label}</span>
              {active && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-1 h-4 rounded-full bg-neon-cyan"
                  style={{ boxShadow: '0 0 8px rgba(0, 229, 255, 0.8)' }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom items */}
      <div className="px-2 py-3 border-t border-border-dim space-y-0.5">
        {bottomItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-bg-card transition-all duration-200"
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
    </aside>
  );
}
