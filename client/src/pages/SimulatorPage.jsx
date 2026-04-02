import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, List, FileText, Play, SkipForward, RotateCcw, Pause, ClipboardList, Zap } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import CallStackPanel from '../components/CallStackPanel';
import EventLoopPanel from '../components/EventLoopPanel';
import HeapPanel from '../components/HeapPanel';
import ConsolePanel from '../components/ConsolePanel';
import ExecutionTrace from '../components/ExecutionTrace';
import ReportView from '../components/ReportView';
import useSimulatorStore from '../store/simulatorStore';

const VIEWS = [
  { id: 'live',   label: 'Live View',   icon: Monitor,       hint: 'Real-time simulation' },
  { id: 'trace',  label: 'Execution Trace', icon: List,      hint: 'Step-by-step log' },
  { id: 'report', label: 'Report',      icon: FileText,      hint: 'Full analysis document' },
];

function ViewToggle({ viewMode, setViewMode, report }) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-bg-card border border-border-dim">
      {VIEWS.map(v => {
        const Icon = v.icon;
        const isActive = viewMode === v.id;
        const hasReport = v.id === 'report' && report;
        return (
          <button
            key={v.id}
            onClick={() => setViewMode(v.id)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200
              ${isActive
                ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            title={v.hint}
          >
            <Icon size={13} />
            <span>{v.label}</span>
            {hasReport && (
              <span className="w-2 h-2 rounded-full bg-neon-green absolute -top-0.5 -right-0.5" />
            )}
          </button>
        );
      })}
    </div>
  );
}

function PlaybackBar() {
  const { isRunning, run, pause, reset, stepForward, stepIndex, activeSteps, speed, setSpeed, viewMode, setViewMode, report, generateReport } = useSimulatorStore();
  const isDone = stepIndex >= (activeSteps?.length ?? 0) - 1 && stepIndex > -1;
  const progress = activeSteps?.length > 0 ? Math.round(((stepIndex + 1) / activeSteps.length) * 100) : 0;

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 glass-bright rounded-xl border border-border-dim flex-shrink-0">
      {/* Playback controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={isRunning ? pause : run}
          disabled={isDone}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all
            ${isRunning
              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30'
              : 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/25 disabled:opacity-40'
            }`}
        >
          {isRunning ? <Pause size={12} /> : <Play size={12} />}
          {isRunning ? 'Pause' : isDone ? 'Done' : 'Run'}
        </button>

        <button
          onClick={stepForward}
          disabled={isRunning || isDone}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border-dim text-slate-400 hover:text-slate-200 hover:border-slate-600 disabled:opacity-30 transition-all"
          title="Step forward"
        >
          <SkipForward size={12} />
          Step
        </button>

        <button
          onClick={reset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border-dim text-slate-500 hover:text-slate-300 hover:border-slate-600 transition-all"
          title="Reset simulation"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      {/* Progress */}
      <div className="flex-1 flex items-center gap-2 min-w-0">
        <div className="h-1.5 flex-1 bg-bg-card rounded-full overflow-hidden border border-border-dim">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-cyan to-neon-green rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
          {Math.max(0, stepIndex + 1)}/{activeSteps?.length ?? 0}
        </span>
      </div>

      {/* Speed */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Zap size={11} className="text-slate-500" />
        <input
          type="range" min={200} max={2000} step={200} value={speed}
          onChange={e => setSpeed(Number(e.target.value))}
          className="w-20 accent-neon-cyan"
        />
        <span className="text-[10px] text-slate-500 font-mono w-10">{speed}ms</span>
      </div>

      {/* Generate report button */}
      {isDone && !report && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={generateReport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neon-green/15 text-neon-green border border-neon-green/30 hover:bg-neon-green/25 transition-all"
        >
          <ClipboardList size={12} />
          Report
        </motion.button>
      )}

      {/* Report ready indicator */}
      {report && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setViewMode('report')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neon-green/15 text-neon-green border border-neon-green/30 hover:bg-neon-green/25 transition-all relative"
        >
          <FileText size={12} />
          View Report
          <span className="w-2 h-2 rounded-full bg-neon-green absolute -top-0.5 -right-0.5 pulse-dot" />
        </motion.button>
      )}
    </div>
  );
}

// ── Live View Layout ─────────────────────────────────────────────────
function LiveView() {
  return (
    <div className="flex gap-3 flex-1 min-h-0 overflow-hidden">
      {/* Left: Code Editor */}
      <div className="flex flex-col gap-3 min-w-0" style={{ flex: '0 0 42%' }}>
        <div className="flex-1 min-h-0">
          <CodeEditor />
        </div>
        {/* Console */}
        <div className="h-44 flex-shrink-0">
          <ConsolePanel />
        </div>
      </div>

      {/* Center: Call Stack — dominant */}
      <div className="flex flex-col gap-3 min-h-0" style={{ flex: '0 0 30%' }}>
        <div className="flex-1 min-h-0">
          <CallStackPanel />
        </div>
        <div className="h-44 flex-shrink-0">
          <HeapPanel />
        </div>
      </div>

      {/* Right: Event Loop + Queues */}
      <div className="flex-1 min-h-0 min-w-0">
        <EventLoopPanel />
      </div>
    </div>
  );
}

// ── Trace View Layout ────────────────────────────────────────────────
function TraceView() {
  return (
    <div className="flex-1 min-h-0 glass-bright rounded-xl overflow-hidden border border-border-dim">
      <ExecutionTrace />
    </div>
  );
}

// ── Report View Layout ───────────────────────────────────────────────
function ReportLayout() {
  return (
    <div className="flex-1 min-h-0 overflow-hidden">
      <ReportView />
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────
export default function SimulatorPage() {
  const { viewMode, setViewMode, report } = useSimulatorStore();

  return (
    <div className="flex flex-col h-full gap-3 p-3 min-h-0 overflow-hidden">
      {/* Top bar: view toggle + playback */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <ViewToggle viewMode={viewMode} setViewMode={setViewMode} report={report} />
        <div className="flex-1 min-w-0">
          <PlaybackBar />
        </div>
      </div>

      {/* View content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="flex-1 min-h-0 flex flex-col overflow-hidden"
        >
          {viewMode === 'live'   && <LiveView />}
          {viewMode === 'trace'  && <TraceView />}
          {viewMode === 'report' && <ReportLayout />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
