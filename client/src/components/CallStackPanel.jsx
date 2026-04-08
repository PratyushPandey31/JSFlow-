import { AnimatePresence, motion } from 'framer-motion';
import { Layers, ArrowDown, ArrowUp } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

// Derives a human-readable status for a stack frame based on its position
function getFrameStatus(index, total, activeStep) {
  if (index === 0) {
    // Top of stack = currently executing
    if (activeStep?.type === 'POP_FRAME') return { label: 'RETURNING', color: 'text-yellow-400 border-yellow-400/40 bg-yellow-400/10' };
    return { label: 'EXECUTING', color: 'text-neon-green border-neon-green/50 bg-neon-green/10' };
  }
  return { label: 'WAITING', color: 'text-slate-500 border-border-dim bg-bg-card' };
}

function StackFrame({ frame, index, total, activeStep }) {
  const { label, color } = getFrameStatus(index, total, activeStep);
  const isTop = index === 0;
  const depth = total - index; // 1 = bottom, total = top

  return (
    <motion.div
      key={frame.id}
      layout
      initial={{ y: -28, opacity: 0, scale: 0.92 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -28, opacity: 0, scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className={`relative rounded-xl border px-4 py-3 flex items-center gap-3 transition-all duration-300
        ${isTop
          ? 'border-neon-green/50 bg-neon-green/8 shadow-[0_0_16px_rgba(0,255,136,0.12)]'
          : 'border-border-dim bg-bg-card hover:border-slate-600'
        }`}
      style={{ marginLeft: `${Math.min(index * 6, 24)}px` }}
    >
      {/* Depth bar */}
      <div className={`w-0.5 h-8 rounded-full flex-shrink-0 ${isTop ? 'bg-neon-green' : 'bg-slate-700'}`} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`font-mono text-sm font-semibold truncate ${isTop ? 'text-neon-green' : 'text-slate-300'}`}>
            {frame.name}
          </span>
          {frame.isAsync && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20 flex-shrink-0">
              async
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] px-1.5 py-0.5 rounded border font-medium tracking-wider ${color}`}>
            {label}
          </span>
          <span className="text-[9px] text-slate-600">depth: {depth}</span>
        </div>
      </div>

      {/* Active indicator */}
      {isTop && (
        <div className="flex-shrink-0 flex flex-col items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-neon-green"
            style={{ boxShadow: '0 0 8px rgba(0,255,136,0.8)', animation: 'pulse 1.5s ease-in-out infinite' }} />
        </div>
      )}
    </motion.div>
  );
}

export default function CallStackPanel() {
  const { runtimeState } = useSimulatorStore();
  const { callStack, activeStep, eventLoopTick } = runtimeState;

  // Display newest frame at top
  const reversedStack = [...callStack].reverse();
  const maxDepth = callStack.length;

  return (
    <div className="glass-bright rounded-xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border-dim flex-shrink-0">
        <div className="w-6 h-6 rounded-lg bg-neon-green/15 border border-neon-green/30 flex items-center justify-center">
          <Layers size={12} className="text-neon-green" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200 tracking-wide">Call Stack</div>
          <div className="text-[9px] text-slate-600">Stack (LIFO) — top frame is executing</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {maxDepth > 0 && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neon-green/10 text-neon-green border border-neon-green/20">
              depth: {maxDepth}
            </span>
          )}
          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${maxDepth > 0 ? 'bg-neon-green/10 text-neon-green border-neon-green/20' : 'bg-bg-card text-slate-600 border-border-dim'}`}>
            {maxDepth > 0 ? `${maxDepth} frame${maxDepth !== 1 ? 's' : ''}` : 'empty'}
          </span>
        </div>
      </div>

      {/* Direction hint */}
      <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border-dim/50 bg-bg-primary/30 flex-shrink-0">
        <ArrowDown size={10} className="text-neon-green" />
        <span className="text-[9px] text-slate-600">Latest frame (top of stack)</span>
        <div className="flex-1 border-t border-dashed border-border-dim/60 mx-2" />
        <span className="text-[9px] text-slate-600">First frame (bottom)</span>
        <ArrowUp size={10} className="text-slate-600" />
      </div>

      {/* Stack frames */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        <AnimatePresence mode="popLayout">
          {reversedStack.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center gap-3 text-slate-700 py-8"
            >
              <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-800 flex items-center justify-center">
                <Layers size={24} className="opacity-20" />
              </div>
              <div className="text-center">
                <div className="text-sm text-slate-600 mb-1">Stack is empty</div>
                <div className="text-[10px] text-slate-700">Press Run or Step to begin execution</div>
              </div>
            </motion.div>
          ) : (
            reversedStack.map((frame, i) => (
              <StackFrame
                key={frame.id}
                frame={frame}
                index={i}
                total={reversedStack.length}
                activeStep={activeStep}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Footer: current step action */}
      <div className={`px-4 py-2.5 border-t border-border-dim flex-shrink-0 transition-colors duration-300
        ${activeStep ? 'bg-neon-green/4' : 'bg-transparent'}`}>
        {activeStep?.type === 'PUSH_FRAME' ? (
          <div className="flex items-center gap-2 text-[11px]">
            <ArrowDown size={11} className="text-neon-green" />
            <span className="text-neon-green font-mono">{activeStep.payload.name}</span>
            <span className="text-slate-600">pushed to stack</span>
          </div>
        ) : activeStep?.type === 'POP_FRAME' ? (
          <div className="flex items-center gap-2 text-[11px]">
            <ArrowUp size={11} className="text-yellow-400" />
            <span className="text-yellow-400">Frame returned</span>
            <span className="text-slate-600">and was popped</span>
          </div>
        ) : (
          <div className="text-[10px] text-slate-700 italic">
            {callStack.length > 0 ? `Stack pointer: ${callStack.length}` : 'Awaiting execution...'}
          </div>
        )}
      </div>
    </div>
  );
}
