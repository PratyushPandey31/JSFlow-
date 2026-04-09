import { motion, AnimatePresence } from 'framer-motion';
import { Database, Box, Trash2, ArrowRight } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

const typeConfig = {
  object:  { bg: 'bg-neon-blue/10',   border: 'border-neon-blue/30',   text: 'text-neon-blue',   dot: 'bg-neon-blue',   icon: '{}',  label: 'Object',   hint: 'Reference type — stored in heap' },
  string:  { bg: 'bg-neon-green/10',  border: 'border-neon-green/30',  text: 'text-neon-green',  dot: 'bg-neon-green',  icon: '"a"', label: 'String',   hint: 'Immutable string value in heap' },
  number:  { bg: 'bg-neon-purple/10', border: 'border-neon-purple/30', text: 'text-neon-purple', dot: 'bg-neon-purple', icon: '42',  label: 'Number',   hint: 'Numeric primitive on heap via wrapper' },
  array:   { bg: 'bg-neon-cyan/10',   border: 'border-neon-cyan/30',   text: 'text-neon-cyan',   dot: 'bg-neon-cyan',   icon: '[]',  label: 'Array',    hint: 'Ordered list — reference type in heap' },
  function:{ bg: 'bg-yellow-400/10',  border: 'border-yellow-400/30',  text: 'text-yellow-400',  dot: 'bg-yellow-400',  icon: 'fn',  label: 'Function', hint: 'Closure — captures outer scope variables' },
};

function HeapCard({ item }) {
  const cfg = typeConfig[item.type] || typeConfig.object;
  return (
    <motion.div
      layout
      initial={{ scale: 0.88, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.88, opacity: 0, filter: 'blur(4px)' }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className={`rounded-xl border p-3 space-y-2 ${cfg.bg} ${cfg.border}`}
    >
      {/* Top row: name + type badge */}
      <div className="flex items-center gap-2">
        <div className={`w-7 h-7 rounded-lg border ${cfg.border} ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
          <span className={`text-[10px] font-mono font-bold ${cfg.text}`}>{cfg.icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className={`text-xs font-mono font-semibold ${cfg.text} truncate`}>{item.name}</div>
        </div>
        <span className={`text-[8px] px-1.5 py-0.5 rounded border ${cfg.border} ${cfg.bg} ${cfg.text} font-medium`}>
          {cfg.label}
        </span>
      </div>

      {/* Value preview */}
      <div className="font-mono text-[10px] text-slate-500 truncate px-1">{item.value}</div>

      {/* Hint + size */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] text-slate-600 italic leading-tight flex-1 pr-2">{cfg.hint}</span>
        <span className={`text-[9px] font-mono ${cfg.text} flex-shrink-0`}>{item.size}B</span>
      </div>

      {/* Address simulation */}
      <div className="flex items-center gap-1 text-[9px] text-slate-700 font-mono">
        <span>ref:</span>
        <span className="text-slate-600">0x{Math.abs(item.name.charCodeAt(0) * 1337 + item.size).toString(16).toUpperCase().padStart(4,'0')}</span>
        <ArrowRight size={8} className="text-slate-700" />
        <span className="text-slate-600">heap</span>
      </div>
    </motion.div>
  );
}

export default function HeapPanel() {
  const { runtimeState } = useSimulatorStore();
  const { heap, activeStep } = runtimeState;
  const items = Object.values(heap);
  const totalBytes = items.reduce((sum, i) => sum + i.size, 0);
  const gcActive = activeStep?.type === 'HEAP_FREE';
  const allocActive = activeStep?.type === 'HEAP_ALLOC';

  return (
    <div className="glass-bright rounded-xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border-dim flex-shrink-0">
        <div className="w-6 h-6 rounded-lg bg-neon-purple/15 border border-neon-purple/30 flex items-center justify-center">
          <Database size={12} className="text-neon-purple" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Heap Memory</div>
          <div className="text-[9px] text-slate-600">Object store — reference types live here</div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          {gcActive && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-[9px] px-2 py-0.5 rounded-full bg-red-900/40 text-red-400 border border-red-500/30 flex items-center gap-1">
              <Trash2 size={9} /> GC
            </motion.span>
          )}
          {allocActive && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-[9px] px-2 py-0.5 rounded-full bg-neon-purple/15 text-neon-purple border border-neon-purple/30">
              +alloc
            </motion.span>
          )}
          <span className="text-[10px] font-mono text-neon-purple">{(totalBytes / 1024).toFixed(2)} KB</span>
        </div>
      </div>

      {/* Usage bar */}
      <div className="px-4 py-2 flex-shrink-0 border-b border-border-dim/50">
        <div className="flex justify-between text-[9px] text-slate-600 mb-1">
          <span>Heap usage</span>
          <span>{items.length} object{items.length !== 1 ? 's' : ''} allocated</span>
        </div>
        <div className="h-1.5 bg-bg-card rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-purple to-neon-blue rounded-full"
            animate={{ width: `${Math.min((totalBytes / 2048) * 100, 100)}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Type legend */}
      <div className="px-4 py-2 flex flex-wrap gap-1.5 flex-shrink-0 border-b border-border-dim/50">
        {Object.entries(typeConfig).slice(0, 4).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1 text-[9px]">
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            <span className="text-slate-600">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Items grid */}
      <div className="flex-1 overflow-y-auto p-3 min-h-0 space-y-2">
        <AnimatePresence>
          {items.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center gap-3 text-slate-700 py-6">
              <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-800 flex items-center justify-center">
                <Box size={20} className="opacity-20" />
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-600 mb-1">No heap allocations</div>
                <div className="text-[9px] text-slate-700 max-w-[160px] text-center leading-relaxed">
                  Objects, arrays, and functions will appear here when allocated
                </div>
              </div>
            </motion.div>
          ) : (
            items.map(item => <HeapCard key={item.id} item={item} />)
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
