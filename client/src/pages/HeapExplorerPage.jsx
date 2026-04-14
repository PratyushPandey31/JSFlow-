import { motion } from 'framer-motion';
import { Database, Search, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

const allocationStats = [
  { label: 'Objects', color: 'bg-neon-blue', textColor: 'text-neon-blue', pct: 49 },
  { label: 'Arrays', color: 'bg-neon-green', textColor: 'text-neon-green', pct: 26 },
  { label: 'Strings', color: 'bg-neon-purple', textColor: 'text-neon-purple', pct: 16 },
  { label: 'Code', color: 'bg-slate-500', textColor: 'text-slate-400', pct: 9 },
];

function TreeMapNode({ item, style }) {
  const colors = {
    object: { bg: '#1a2a4a', border: '#4d9fff' },
    string: { bg: '#0d2b1e', border: '#00ff88' },
    number: { bg: '#2a1a4a', border: '#a855f7' },
    array:  { bg: '#0d2b2b', border: '#00e5ff' },
  };
  const c = colors[item.type] || colors.object;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute rounded-lg cursor-pointer hover:brightness-125 transition-all duration-200 overflow-hidden"
      style={{ ...style, background: c.bg, border: `1px solid ${c.border}33` }}
      title={`${item.name}: ${item.value}`}
    >
      <div className="p-2 h-full flex flex-col justify-between">
        <div className="text-[10px] font-mono text-slate-400 truncate">{item.name}</div>
        <div className="text-[9px] text-slate-600 truncate">{item.value}</div>
        <div className="text-[9px] text-slate-600">{item.size}B</div>
      </div>
    </motion.div>
  );
}

export default function HeapExplorerPage() {
  const { runtimeState } = useSimulatorStore();
  const { heap, consoleOutput } = runtimeState;
  const items = Object.values(heap);
  const totalKB = (items.reduce((s, i) => s + i.size, 0) / 1024).toFixed(1);

  // Simple treemap layout - distribute items in a grid
  const gridItems = items.map((item, i) => {
    const cols = 4;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const w = 23;
    const h = 22;
    return {
      ...item,
      style: {
        left: `${col * 25 + 2}%`,
        top: `${row * 24 + 2}%`,
        width: `${w}%`,
        height: `${h}%`,
      }
    };
  });

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-4 border-b border-border-dim flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-neon-cyan text-glow-cyan">Heap Explorer</h1>
          <p className="text-xs text-slate-500 mt-0.5">Inspecting memory allocation and references.</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neon-green/10 border border-neon-green/30 text-neon-green text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-green pulse-dot" />
            Live Tracking
          </div>
          <div className="flex rounded-lg border border-border-dim overflow-hidden text-xs">
            {['Graph', 'Table'].map((v, i) => (
              <button key={v} className={`px-3 py-1.5 transition-colors ${i === 0 ? 'bg-bg-card text-slate-300' : 'text-slate-500 hover:text-slate-300'}`}>{v}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 gap-0 min-h-0">
        {/* TreeMap */}
        <div className="flex-1 flex flex-col min-h-0 border-r border-border-dim">
          {/* Treemap toolbar */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border-dim flex-shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-bg-card border border-border-dim text-xs text-slate-400">
              <Search size={11} />
              <input placeholder="Filter objects..." className="bg-transparent outline-none text-xs w-28 text-slate-400 placeholder-slate-700" />
            </div>
            <button className="text-xs px-2 py-1 rounded border border-border-dim text-slate-500 hover:text-slate-300 flex items-center gap-1">
              Size <span>▾</span>
            </button>
            <div className="ml-auto flex gap-1">
              {[ZoomIn, ZoomOut, Maximize2].map((Icon, i) => (
                <button key={i} className="p-1.5 rounded border border-border-dim text-slate-600 hover:text-slate-300 transition-colors">
                  <Icon size={12} />
                </button>
              ))}
            </div>
          </div>

          {/* Treemap canvas */}
          <div className="flex-1 relative overflow-hidden bg-bg-primary/30 m-3 rounded-xl border border-border-dim">
            {items.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-700">
                <Database size={40} className="opacity-20" />
                <p className="text-sm">Run a simulation to see heap allocations</p>
              </div>
            ) : (
              gridItems.map(item => (
                <TreeMapNode key={item.id} item={item} style={item.style} />
              ))
            )}
          </div>
        </div>

        {/* Right stats */}
        <div className="w-72 flex-shrink-0 p-4 space-y-4 overflow-y-auto">
          {/* Garbage Collection card */}
          <div className="glass rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Database size={14} className="text-neon-green" />
              <span className="text-sm font-semibold text-slate-300">Garbage Collection</span>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-500">Total Heap</span>
                <span className="text-slate-200 font-semibold">{totalKB} KB</span>
              </div>
              <div className="h-2 bg-bg-card rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-blue rounded-full"
                  animate={{ width: `${Math.min(Number(totalKB) * 4, 100)}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-neon-red" />
                Orphaned
              </span>
              <span className="text-slate-400">0 KB</span>
            </div>
            <button className="w-full text-xs py-2 rounded-lg border border-border-dim text-slate-500 hover:text-neon-green hover:border-neon-green/30 transition-all duration-200">
              Run GC Sweep
            </button>
          </div>

          {/* Allocation Stats */}
          <div className="glass rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-300">Allocation Statistics</div>
            {allocationStats.map(stat => (
              <div key={stat.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <span className={`w-2.5 h-2.5 rounded-sm ${stat.color}`} />
                    {stat.label}
                  </span>
                  <span className={`${stat.textColor} font-mono text-[11px]`}>{stat.pct}%</span>
                </div>
                <div className="h-1 bg-bg-card rounded-full overflow-hidden">
                  <div className={`h-full ${stat.color} rounded-full`} style={{ width: `${stat.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Console at bottom */}
      <div className="flex-shrink-0 border-t border-border-dim" style={{ height: '140px' }}>
        <div className="flex items-center gap-3 px-4 py-2 border-b border-border-dim">
          {['Console', 'Network', 'Profiler'].map((t, i) => (
            <button key={t} className={`text-xs px-1 py-0.5 transition-colors ${i === 0 ? 'text-slate-300 border-b border-slate-400' : 'text-slate-600 hover:text-slate-400'}`}>{t}</button>
          ))}
        </div>
        <div className="overflow-y-auto font-mono text-[11px] p-3 space-y-1" style={{ height: '92px' }}>
          <div className="text-slate-600">14:02:11 &nbsp; System initialized. Node v1.0 connected.</div>
          <div className="text-slate-600">14:02:15 &nbsp; Taking heap snapshot...</div>
          <div className="text-neon-cyan">14:02:16 &nbsp; Snapshot parsed. {items.length} nodes mapped.</div>
          {consoleOutput.slice(-3).map(log => (
            <div key={log.id} className="text-slate-400">{log.timestamp} &nbsp; {log.text}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
