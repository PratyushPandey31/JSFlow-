import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

// Derives rich status from the current active step
function getLoopStatus(activeStep, callStack, microtaskQueue, callbackQueue) {
  if (!activeStep) {
    return { label: 'Idle', color: 'slate', dot: 'bg-slate-600', desc: 'Waiting for code to run…', phase: 'idle' };
  }

  const map = {
    PUSH_FRAME:        { label: 'Executing', color: 'green',  dot: 'bg-neon-green',  desc: `Entering: ${activeStep.payload?.name || ''}`, phase: 'sync' },
    POP_FRAME:         { label: 'Returning', color: 'yellow', dot: 'bg-yellow-400',  desc: 'Function returned → frame popped', phase: 'sync' },
    LOG:               { label: 'Logging',   color: 'green',  dot: 'bg-neon-green',  desc: `Output: "${activeStep.payload?.text}"`, phase: 'sync' },
    HEAP_ALLOC:        { label: 'Allocating',color: 'purple', dot: 'bg-neon-purple', desc: `Heap: ${activeStep.payload?.name} allocated`, phase: 'heap' },
    HEAP_FREE:         { label: 'GC',        color: 'purple', dot: 'bg-neon-purple', desc: 'Garbage collecting unused object', phase: 'heap' },
    WEB_API_START:     { label: 'Web API',   color: 'blue',   dot: 'bg-neon-blue',   desc: `Async: ${activeStep.payload?.name} handed to browser`, phase: 'async' },
    WEB_API_END:       { label: 'Timer Done',color: 'blue',   dot: 'bg-neon-blue',   desc: 'Timer fired → callback moved to queue', phase: 'async' },
    ENQUEUE_MICROTASK: { label: 'Scheduling',color: 'cyan',   dot: 'bg-neon-cyan',   desc: `Microtask queued: ${activeStep.payload?.name}`, phase: 'micro' },
    DEQUEUE_MICROTASK: { label: 'Draining',  color: 'cyan',   dot: 'bg-neon-cyan',   desc: 'Draining microtask queue (high priority)', phase: 'micro' },
    ENQUEUE_CALLBACK:  { label: 'Queueing',  color: 'orange', dot: 'bg-neon-orange', desc: `Callback queued: ${activeStep.payload?.name}`, phase: 'macro' },
    DEQUEUE_CALLBACK:  { label: 'Dispatching',color:'orange', dot: 'bg-neon-orange', desc: 'Dispatching macrotask to call stack', phase: 'macro' },
    EVENT_LOOP_TICK:   { label: 'Checking',  color: 'cyan',   dot: 'bg-neon-cyan',   desc: 'Event loop tick → checking queues…', phase: 'loop' },
    PHASE_DONE:        { label: 'Complete',  color: 'green',  dot: 'bg-neon-green',  desc: 'All tasks complete. Stack and queues empty.', phase: 'done' },
  };

  return map[activeStep.type] || { label: 'Running', color: 'green', dot: 'bg-neon-green', desc: activeStep.description, phase: 'sync' };
}

const phaseColors = {
  idle:  'text-slate-500',
  sync:  'text-neon-green',
  async: 'text-neon-blue',
  micro: 'text-neon-cyan',
  macro: 'text-neon-orange',
  heap:  'text-neon-purple',
  loop:  'text-neon-cyan',
  done:  'text-neon-green',
};

const phaseBg = {
  idle:  'border-slate-700 bg-slate-800/30',
  sync:  'border-neon-green/30 bg-neon-green/8',
  async: 'border-neon-blue/30 bg-neon-blue/8',
  micro: 'border-neon-cyan/30 bg-neon-cyan/8',
  macro: 'border-neon-orange/30 bg-neon-orange/8',
  heap:  'border-neon-purple/30 bg-neon-purple/8',
  loop:  'border-neon-cyan/30 bg-neon-cyan/8',
  done:  'border-neon-green/30 bg-neon-green/8',
};

function QueuePill({ items, label, color }) {
  const pillColor = color === 'cyan'
    ? 'bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan'
    : 'bg-neon-orange/10 border-neon-orange/30 text-neon-orange';
  const dotColor = color === 'cyan' ? 'bg-neon-cyan' : 'bg-neon-orange';
  const labelColor = color === 'cyan' ? 'text-neon-cyan' : 'text-neon-orange';
  const priorityTag = color === 'cyan';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <span className={`text-[9px] font-semibold uppercase tracking-widest ${labelColor}`}>{label}</span>
        {priorityTag && (
          <span className="text-[8px] px-1 py-0.5 rounded bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/20">HIGH PRI</span>
        )}
        <span className={`ml-auto w-1.5 h-1.5 rounded-full ${dotColor} pulse-dot`} />
      </div>
      <div className="flex flex-wrap gap-1 min-h-[28px]">
        <AnimatePresence>
          {items.length === 0 ? (
            <span className="text-[9px] text-slate-700 italic self-center">empty</span>
          ) : (
            items.map(item => (
              <motion.div
                key={item.id}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 10, opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono ${pillColor}`}
              >
                {item.name}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function EventLoopPanel() {
  const { runtimeState, isRunning } = useSimulatorStore();
  const { microtaskQueue, callbackQueue, eventLoopTick, activeStep, callStack } = runtimeState;
  const status = getLoopStatus(activeStep, callStack, microtaskQueue, callbackQueue);

  return (
    <div className="glass-bright rounded-xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border-dim flex-shrink-0">
        <div className="w-6 h-6 rounded-lg bg-neon-cyan/15 border border-neon-cyan/30 flex items-center justify-center">
          <RefreshCw size={12} className={`text-neon-cyan ${isRunning ? 'animate-spin-slow' : ''}`} />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Event Loop</div>
          <div className="text-[9px] text-slate-600">Tick: <span className="text-neon-cyan font-mono">{eventLoopTick}</span></div>
        </div>
        <div className="ml-auto">
          <motion.div
            key={status.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold tracking-wide ${phaseBg[status.phase]} ${phaseColors[status.phase]}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} pulse-dot`} />
            {status.label}
          </motion.div>
        </div>
      </div>

      {/* Status description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={status.label}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className={`px-4 py-2.5 border-b border-border-dim/50 flex-shrink-0 ${phaseBg[status.phase]}`}
        >
          <p className={`text-[11px] leading-relaxed ${phaseColors[status.phase]}`}>{status.desc}</p>
        </motion.div>
      </AnimatePresence>

      {/* Visual loop circle */}
      <div className="flex items-center justify-center py-3 flex-shrink-0">
        <div className="relative w-20 h-20">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="rgba(10,14,20,0.6)" stroke="rgba(30,42,62,0.6)" strokeWidth="2" />
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(0,229,255,0.2)" strokeWidth="1.5"
              strokeDasharray="8 5" className={isRunning ? 'loop-dash' : ''} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <RefreshCw size={18} className={`text-neon-cyan ${isRunning ? 'animate-spin-slow' : ''}`} />
          </div>
        </div>
      </div>

      {/* Priority explanation */}
      <div className="px-4 py-2 flex-shrink-0">
        <div className="flex items-center gap-2 text-[9px] text-slate-600 bg-bg-card rounded-lg px-3 py-2 border border-border-dim">
          <span className="text-neon-cyan font-bold">①</span>
          <span>Microtasks (Promises)</span>
          <span className="mx-1">→</span>
          <span className="text-neon-orange font-bold">②</span>
          <span>Macrotasks (setTimeout)</span>
        </div>
      </div>

      {/* Queues */}
      <div className="flex-1 px-4 py-2 space-y-3 overflow-y-auto min-h-0">
        <QueuePill items={microtaskQueue} label="Microtask Queue" color="cyan" />
        <div className="border-t border-border-dim/50" />
        <QueuePill items={callbackQueue} label="Task Queue (Macrotasks)" color="orange" />
      </div>
    </div>
  );
}
