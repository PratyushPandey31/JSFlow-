import { motion } from 'framer-motion';
import { List, Terminal } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

const stepTypeConfig = {
  PUSH_FRAME:        { color: 'text-neon-green',  bg: 'bg-neon-green/10',  border: 'border-neon-green/30',  label: 'PUSH',      dot: 'bg-neon-green' },
  POP_FRAME:         { color: 'text-yellow-400',  bg: 'bg-yellow-400/10',  border: 'border-yellow-400/30',  label: 'POP',       dot: 'bg-yellow-400' },
  LOG:               { color: 'text-slate-300',   bg: 'bg-bg-card',        border: 'border-border-dim',     label: 'LOG',       dot: 'bg-slate-400' },
  HEAP_ALLOC:        { color: 'text-neon-purple', bg: 'bg-neon-purple/10', border: 'border-neon-purple/30', label: 'ALLOC',     dot: 'bg-neon-purple' },
  HEAP_FREE:         { color: 'text-red-400',     bg: 'bg-red-900/20',     border: 'border-red-500/30',     label: 'GC',        dot: 'bg-red-400' },
  ENQUEUE_MICROTASK: { color: 'text-neon-cyan',   bg: 'bg-neon-cyan/10',   border: 'border-neon-cyan/30',   label: 'MICROTASK', dot: 'bg-neon-cyan' },
  DEQUEUE_MICROTASK: { color: 'text-neon-cyan',   bg: 'bg-neon-cyan/8',    border: 'border-neon-cyan/20',   label: 'DEQUEUE',   dot: 'bg-neon-cyan' },
  ENQUEUE_CALLBACK:  { color: 'text-neon-orange', bg: 'bg-neon-orange/10', border: 'border-neon-orange/30', label: 'CALLBACK',  dot: 'bg-neon-orange' },
  DEQUEUE_CALLBACK:  { color: 'text-neon-orange', bg: 'bg-neon-orange/8',  border: 'border-neon-orange/20', label: 'DEQUEUE',   dot: 'bg-neon-orange' },
  WEB_API_START:     { color: 'text-neon-blue',   bg: 'bg-neon-blue/10',   border: 'border-neon-blue/30',   label: 'WEB API',   dot: 'bg-neon-blue' },
  WEB_API_END:       { color: 'text-neon-blue',   bg: 'bg-neon-blue/8',    border: 'border-neon-blue/20',   label: 'API DONE',  dot: 'bg-neon-blue' },
  EVENT_LOOP_TICK:   { color: 'text-neon-cyan',   bg: 'bg-neon-cyan/6',    border: 'border-neon-cyan/20',   label: 'TICK',      dot: 'bg-neon-cyan' },
  PHASE_DONE:        { color: 'text-neon-green',  bg: 'bg-neon-green/10',  border: 'border-neon-green/40',  label: 'DONE',      dot: 'bg-neon-green' },
};

function StackSnapshot({ frames }) {
  if (!frames.length) return <span className="text-slate-700 text-[9px]">[ empty ]</span>;
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {frames.map((f, i) => (
        <span key={i} className="text-[9px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/20 px-1.5 py-0.5 rounded">
          {f.length > 12 ? f.slice(0, 12) + '…' : f}
        </span>
      ))}
    </div>
  );
}

function QueueSnapshot({ items, color }) {
  if (!items.length) return <span className="text-slate-700 text-[9px]">empty</span>;
  const cls = color === 'cyan'
    ? 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20'
    : 'text-neon-orange bg-neon-orange/10 border-neon-orange/20';
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {items.map((n, i) => (
        <span key={i} className={`text-[9px] font-mono border px-1.5 py-0.5 rounded ${cls}`}>
          {n.length > 12 ? n.slice(0, 12) + '…' : n}
        </span>
      ))}
    </div>
  );
}

function TraceRow({ row, isLast }) {
  const cfg = stepTypeConfig[row.type] || stepTypeConfig.LOG;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(row.index * 0.02, 0.5) }}
      className={`grid gap-2 px-4 py-3 border-b border-border-dim/40 hover:bg-bg-hover transition-colors
        ${isLast ? 'bg-neon-green/4 border-neon-green/20' : ''}`}
      style={{ gridTemplateColumns: '36px 90px 1fr 140px 100px' }}
    >
      {/* Step number */}
      <div className="text-[11px] font-mono text-slate-600 flex items-start pt-0.5">{row.index}</div>

      {/* Action badge */}
      <div className="flex items-start pt-0.5">
        <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded border font-medium tracking-wide ${cfg.color} ${cfg.bg} ${cfg.border}`}>
          <span className={`w-1 h-1 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <p className="text-[11px] text-slate-300 leading-relaxed">{row.description}</p>
        {row.output !== null && (
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <Terminal size={9} className="text-neon-green" />
            <span className="text-neon-green">"{row.output}"</span>
          </div>
        )}
      </div>

      {/* Stack snapshot */}
      <div className="flex flex-col gap-1">
        <span className="text-[8px] text-slate-600 uppercase tracking-widest">Stack</span>
        <StackSnapshot frames={row.stackSnap} />
      </div>

      {/* Queue snapshots */}
      <div className="flex flex-col gap-1">
        <span className="text-[8px] text-slate-600 uppercase tracking-widest">Queues</span>
        <div className="space-y-0.5">
          <QueueSnapshot items={row.microSnap} color="cyan" />
          <QueueSnapshot items={row.cbSnap} color="orange" />
        </div>
      </div>
    </motion.div>
  );
}

export default function ExecutionTrace() {
  const { executedSteps, activeSteps, stepIndex } = useSimulatorStore();

  // Build trace from executed steps up to current stepIndex
  const steps = activeSteps.slice(0, stepIndex + 1);

  // Rebuild snapshots
  let stackSnap = [], microSnap = [], cbSnap = [];
  const rows = steps.map((step, i) => {
    if (step.type === 'PUSH_FRAME')        stackSnap = [...stackSnap, step.payload.name];
    if (step.type === 'POP_FRAME')         stackSnap = stackSnap.slice(0, -1);
    if (step.type === 'ENQUEUE_MICROTASK') microSnap = [...microSnap, step.payload.name];
    if (step.type === 'DEQUEUE_MICROTASK') microSnap = microSnap.slice(1);
    if (step.type === 'ENQUEUE_CALLBACK')  cbSnap    = [...cbSnap, step.payload.name];
    if (step.type === 'DEQUEUE_CALLBACK')  cbSnap    = cbSnap.slice(1);
    return {
      index: i + 1,
      type: step.type,
      description: step.description,
      output: step.type === 'LOG' ? step.payload.text : null,
      stackSnap: [...stackSnap],
      microSnap: [...microSnap],
      cbSnap: [...cbSnap],
    };
  });

  if (rows.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-700">
        <List size={36} className="opacity-20" />
        <div className="text-center">
          <div className="text-sm text-slate-600 mb-1">No trace yet</div>
          <div className="text-xs text-slate-700">Press Run or Step to begin execution</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      {/* Table header */}
      <div className="flex-shrink-0 border-b border-border-dim bg-bg-card">
        <div className="grid gap-2 px-4 py-2 text-[9px] font-semibold text-slate-600 uppercase tracking-widest"
          style={{ gridTemplateColumns: '36px 90px 1fr 140px 100px' }}>
          <span>#</span>
          <span>Action</span>
          <span>Description</span>
          <span>Call Stack</span>
          <span>Queues</span>
        </div>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {rows.map((row, i) => (
          <TraceRow key={row.index} row={row} isLast={i === rows.length - 1} />
        ))}
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 border-t border-border-dim bg-bg-card px-4 py-2 flex items-center gap-3">
        <span className="text-[10px] text-slate-600">{rows.length} steps executed</span>
        <div className="flex gap-3 ml-auto text-[9px]">
          {[
            ['neon-green', 'Call Stack'],
            ['neon-cyan', 'Microtask'],
            ['neon-orange', 'Callback'],
            ['neon-purple', 'Heap'],
          ].map(([c, l]) => (
            <span key={l} className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full bg-${c}`} />
              <span className="text-slate-600">{l}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
