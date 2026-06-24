import { Sun, Moon, Search, Zap, GitBranch, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';
import useSimulatorStore from '../store/simulatorStore';

export default function Header() {
  const { isRunning, runtimeState, stepIndex, activeSteps, theme, toggleTheme } = useSimulatorStore();
  const isDone = stepIndex >= (activeSteps?.length ?? 0) - 1 && stepIndex > -1;
  const { eventLoopTick } = runtimeState;

  const statusLabel = isRunning ? 'Running' : isDone ? 'Complete' : 'Idle';
  const statusClass = isRunning
    ? 'bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan'
    : isDone
      ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
      : 'bg-bg-card border-border-dim text-slate-500';
  const dotClass = isRunning ? 'bg-neon-cyan pulse-dot' : isDone ? 'bg-neon-green' : 'bg-slate-600';
  const isLight = theme === 'light';

  return (
    <header className="h-14 flex-shrink-0 flex items-center gap-4 px-5 border-b border-border-dim bg-bg-secondary/80 backdrop-blur-sm relative z-20">

      {/* Brand logo / title */}
      <div className="flex items-center gap-2 pr-4 border-r border-border-dim">
        <span className="font-bold text-sm text-slate-200 tracking-wide">AbyssIDE</span>
        <span className="text-[10px] bg-neon-cyan/10 text-neon-cyan px-2 py-0.5 rounded border border-neon-cyan/20 font-medium">by Pratyush</span>
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-2 flex-1 max-w-sm bg-bg-card border border-border-dim rounded-lg px-3 py-2">
        <Search size={13} className="text-slate-500" />
        <input
          type="text"
          placeholder="Search functions, files..."
          className="bg-transparent text-xs text-slate-400 placeholder-slate-600 outline-none w-full"
        />
      </div>

      {/* Runtime stats */}
      {stepIndex >= 0 && (
        <div className="hidden lg:flex items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Cpu size={11} className="text-neon-cyan" />
            <span className="font-mono text-neon-cyan">{stepIndex + 1}</span>
            <span>/ {activeSteps?.length ?? 0} steps</span>
          </div>
          {eventLoopTick > 0 && (
            <div className="flex items-center gap-1.5">
              <GitBranch size={11} className="text-neon-orange" />
              <span className="font-mono text-neon-orange">{eventLoopTick}</span>
              <span>loop ticks</span>
            </div>
          )}
        </div>
      )}

      <div className="flex-1" />

      {/* Status pill */}
      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold border tracking-wide transition-all duration-300 ${statusClass}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
        {statusLabel}
      </div>

      {/* ── Theme toggle ───────────────────────────────────────────── */}
      <motion.button
        onClick={toggleTheme}
        whileTap={{ scale: 0.9 }}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200
          ${isLight
            ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
            : 'bg-bg-card border-border-dim text-slate-400 hover:text-neon-cyan hover:border-neon-cyan/40'
          }`}
        title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      >
        <motion.div
          key={theme}
          initial={{ rotate: -30, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {isLight ? <Moon size={13} /> : <Sun size={13} />}
        </motion.div>
        <span className="hidden sm:inline">
          {isLight ? 'Dark' : 'Light'}
        </span>
      </motion.button>

      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center flex-shrink-0">
        <Zap size={13} className="text-bg-primary" />
      </div>
    </header>
  );
}
