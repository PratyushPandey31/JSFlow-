import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Layers, Database, RefreshCw, GitBranch,
  Globe, Lightbulb, ChevronDown, ChevronRight, Terminal, Clock
} from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

// ── Section wrapper ──────────────────────────────────────────────────
function Section({ id, title, icon: Icon, color, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const borderColor = { green: 'border-neon-green', cyan: 'border-neon-cyan', purple: 'border-neon-purple', orange: 'border-neon-orange', blue: 'border-neon-blue', slate: 'border-slate-600' };
  const textColor   = { green: 'text-neon-green', cyan: 'text-neon-cyan', purple: 'text-neon-purple', orange: 'text-neon-orange', blue: 'text-neon-blue', slate: 'text-slate-400' };
  const bgColor     = { green: 'bg-neon-green/8', cyan: 'bg-neon-cyan/8', purple: 'bg-neon-purple/8', orange: 'bg-neon-orange/8', blue: 'bg-neon-blue/8', slate: 'bg-slate-800/40' };

  return (
    <div className={`rounded-2xl border ${borderColor[color]}/30 overflow-hidden`}>
      <button onClick={() => setOpen(v => !v)} className={`w-full flex items-center gap-3 px-6 py-4 ${bgColor[color]} hover:brightness-110 transition-all`}>
        <div className={`w-8 h-8 rounded-xl ${bgColor[color]} border ${borderColor[color]}/40 flex items-center justify-center flex-shrink-0`}>
          <Icon size={15} className={textColor[color]} />
        </div>
        <span className={`text-sm font-bold ${textColor[color]}`}>{title}</span>
        <div className="ml-auto">{open ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}</div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="px-6 py-5 border-t border-border-dim/50 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Stat chip ────────────────────────────────────────────────────────
function Stat({ label, value, color = 'cyan' }) {
  const t = { cyan: 'text-neon-cyan', green: 'text-neon-green', purple: 'text-neon-purple', orange: 'text-neon-orange' };
  return (
    <div className="glass rounded-xl px-4 py-3 text-center space-y-1">
      <div className={`text-xl font-bold font-mono ${t[color]}`}>{value}</div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</div>
    </div>
  );
}

// ── DS card ──────────────────────────────────────────────────────────
function DSCard({ ds }) {
  const colors = { green: 'border-neon-green/30 bg-neon-green/6', cyan: 'border-neon-cyan/30 bg-neon-cyan/6', orange: 'border-neon-orange/30 bg-neon-orange/6', purple: 'border-neon-purple/30 bg-neon-purple/6', blue: 'border-neon-blue/30 bg-neon-blue/6', slate: 'border-slate-600/30 bg-slate-800/30' };
  const text   = { green: 'text-neon-green', cyan: 'text-neon-cyan', orange: 'text-neon-orange', purple: 'text-neon-purple', blue: 'text-neon-blue', slate: 'text-slate-400' };
  const c = colors[ds.color] || colors.slate;
  const t = text[ds.color] || text.slate;

  return (
    <div className={`rounded-xl border p-4 space-y-2 ${c} ${!ds.used ? 'opacity-40' : ''}`}>
      <div className="flex items-center gap-2">
        <span className="text-lg">{ds.icon}</span>
        <div>
          <div className={`text-xs font-bold ${t}`}>{ds.name}</div>
          <div className="text-[9px] text-slate-500">{ds.ds}</div>
        </div>
        {ds.used && <span className={`ml-auto text-[8px] px-1.5 py-0.5 rounded ${c} ${t} border`}>USED</span>}
      </div>
      <p className="text-[10px] text-slate-400 leading-relaxed">{ds.description}</p>
      <div className="font-mono text-[9px] text-slate-600 bg-bg-primary/50 rounded-lg px-2 py-1">
        {ds.operation}
      </div>
    </div>
  );
}

// ── Scenario card ────────────────────────────────────────────────────
function ScenarioCard({ sc }) {
  const border = { cyan: 'border-neon-cyan/30 bg-neon-cyan/6', blue: 'border-neon-blue/30 bg-neon-blue/6', purple: 'border-neon-purple/30 bg-neon-purple/6', green: 'border-neon-green/30 bg-neon-green/6', orange: 'border-neon-orange/30 bg-neon-orange/6' };
  const title  = { cyan: 'text-neon-cyan', blue: 'text-neon-blue', purple: 'text-neon-purple', green: 'text-neon-green', orange: 'text-neon-orange' };
  return (
    <div className={`rounded-xl border p-4 space-y-2 flex-shrink-0 w-64 ${border[sc.color] || border.cyan}`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">{sc.icon}</span>
        <span className={`text-xs font-bold ${title[sc.color]}`}>{sc.title}</span>
      </div>
      <p className="text-[10px] text-slate-400 leading-relaxed">{sc.body}</p>
    </div>
  );
}

// ── Main ReportView ──────────────────────────────────────────────────
export default function ReportView() {
  const { report, userCode, selectedExample } = useSimulatorStore();

  if (!report) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-700">
        <FileText size={48} className="opacity-15" />
        <div className="text-center">
          <div className="text-base font-semibold text-slate-500 mb-2">No Report Yet</div>
          <div className="text-sm text-slate-600 max-w-xs leading-relaxed">
            Run a simulation to completion to auto-generate your execution report.
          </div>
        </div>
      </div>
    );
  }

  const { stackReport: sr, heapReport: hr, queueReport: qr, eventLoopReport: er, dsMapping, scenarios, takeaways, stepTrace } = report;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto px-6 py-6 space-y-5">

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="glass-bright rounded-2xl px-6 py-5 border border-neon-cyan/20">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText size={16} className="text-neon-cyan" />
                <h1 className="text-lg font-bold text-slate-200">Execution Report</h1>
              </div>
              <div className="text-sm font-semibold text-neon-cyan">{report.title}</div>
              <div className="text-xs text-slate-500 mt-1">Generated at {report.generatedAt}</div>
            </div>
            <span className={`text-[10px] px-3 py-1.5 rounded-full border font-medium flex-shrink-0
              ${report.executionType.includes('Mixed') ? 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30' : 'bg-neon-green/10 text-neon-green border-neon-green/30'}`}>
              {report.executionType.split(' — ')[0]}
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3">
            <Stat label="Total Steps" value={report.totalSteps} color="cyan" />
            <Stat label="Max Stack Depth" value={sr.maxDepth} color="green" />
            <Stat label="Heap Objects" value={hr.allocations.length} color="purple" />
            <Stat label="Event Loop Ticks" value={er.ticks} color="orange" />
          </div>

          {/* Execution type */}
          <div className="mt-4 px-4 py-3 rounded-xl bg-bg-card border border-border-dim">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Execution Type</div>
            <div className="text-sm text-slate-300">{report.executionType}</div>
          </div>

          {/* Console output */}
          {report.consoleOutput.length > 0 && (
            <div className="mt-3 px-4 py-3 rounded-xl bg-bg-primary border border-border-dim font-mono">
              <div className="flex items-center gap-2 mb-2">
                <Terminal size={11} className="text-neon-green" />
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Console Output</span>
              </div>
              {report.consoleOutput.map((line, i) => (
                <div key={i} className="text-sm text-neon-green">{'>'} {line}</div>
              ))}
            </div>
          )}
        </div>

        {/* ── Section 2: Call Stack ───────────────────────────── */}
        <Section id="stack" title="Call Stack Analysis" icon={Layers} color="green">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Push Count"  value={sr.pushCount}  color="green" />
            <Stat label="Pop Count"   value={sr.popCount}   color="green" />
            <Stat label="Max Depth"   value={sr.maxDepth}   color="green" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Call Sequence</div>
            <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
              {sr.frames.map((f, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="px-2 py-1 rounded-lg bg-neon-green/10 border border-neon-green/30 text-neon-green">{f.name}</span>
                  {i < sr.frames.length - 1 && <ChevronRight size={12} className="text-slate-600" />}
                </span>
              ))}
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-neon-green/6 border border-neon-green/20">
            <p className="text-xs text-slate-300 leading-relaxed">{sr.observation}</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-bg-card border border-border-dim">
            <div className="text-[10px] text-neon-green mb-1">📚 Data Structure Note</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{sr.dsNote}</p>
          </div>
        </Section>

        {/* ── Section 3: Heap ────────────────────────────────── */}
        <Section id="heap" title="Heap Memory Analysis" icon={Database} color="purple">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Allocated"    value={hr.allocations.length} color="purple" />
            <Stat label="GC Freed"     value={hr.freeCount}          color="purple" />
            <Stat label="Net Objects"  value={hr.netObjects}         color="purple" />
          </div>
          {hr.allocations.length > 0 ? (
            <div className="space-y-2">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">Allocations</div>
              {hr.allocations.map((a, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-bg-card border border-border-dim">
                  <span className="text-[10px] font-mono w-5 text-slate-600">{i + 1}</span>
                  <span className="text-xs font-mono text-neon-purple font-semibold">{a.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-neon-purple/10 border border-neon-purple/20 text-neon-purple">{a.type}</span>
                  <span className="text-[10px] text-slate-500 font-mono flex-1 truncate">{a.value}</span>
                  <span className="text-[9px] text-slate-600 font-mono">{a.size}B</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-600 italic">No heap allocations in this execution.</div>
          )}
          <div className="px-4 py-3 rounded-xl bg-neon-purple/6 border border-neon-purple/20">
            <p className="text-xs text-slate-300 leading-relaxed">{hr.observation}</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-bg-card border border-border-dim">
            <div className="text-[10px] text-neon-purple mb-1">🧠 Data Structure Note</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{hr.dsNote}</p>
          </div>
        </Section>

        {/* ── Section 4: Queues ──────────────────────────────── */}
        <Section id="queues" title="Queue Behavior Analysis" icon={Clock} color="orange">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-neon-cyan uppercase tracking-wider">⚡ Microtask Queue</span>
                <span className="text-[8px] px-1 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">HIGH PRIORITY</span>
              </div>
              {qr.microtasks.length > 0 ? qr.microtasks.map((m, i) => (
                <div key={i} className="px-3 py-2 rounded-lg bg-neon-cyan/8 border border-neon-cyan/20 font-mono text-xs text-neon-cyan">{m}</div>
              )) : <div className="text-xs text-slate-600 italic">No microtasks</div>}
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-semibold text-neon-orange uppercase tracking-wider">⏱️ Callback Queue</div>
              {qr.callbacks.length > 0 ? qr.callbacks.map((c, i) => (
                <div key={i} className="px-3 py-2 rounded-lg bg-neon-orange/8 border border-neon-orange/20 font-mono text-xs text-neon-orange">{c}</div>
              )) : <div className="text-xs text-slate-600 italic">No macrotasks</div>}
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-neon-orange/6 border border-neon-orange/20">
            <p className="text-xs text-slate-300 leading-relaxed">{qr.priorityExplanation}</p>
          </div>
        </Section>

        {/* ── Section 5: Event Loop ───────────────────────────── */}
        <Section id="loop" title="Event Loop Behavior" icon={RefreshCw} color="cyan">
          <div className="space-y-2">
            {er.phases.map((phase, i) => (
              <div key={phase.id} className="flex items-start gap-3 px-4 py-3 rounded-xl bg-neon-cyan/6 border border-neon-cyan/20">
                <span className="w-5 h-5 rounded-full bg-neon-cyan/20 border border-neon-cyan/40 text-neon-cyan text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div>
                  <div className="text-xs font-semibold text-neon-cyan">{phase.label}</div>
                  <div className="text-[10px] text-slate-400">{phase.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 rounded-xl bg-bg-card border border-border-dim">
            <p className="text-xs text-slate-300 leading-relaxed">{er.observation}</p>
          </div>
        </Section>

        {/* ── Section 6: DS Mapping ───────────────────────────── */}
        <Section id="ds" title="Data Structure Mapping" icon={GitBranch} color="blue">
          <p className="text-xs text-slate-400 leading-relaxed">
            This simulator demonstrates real-world data structures used internally by JavaScript engines. Color-coded by role:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {dsMapping.map(ds => <DSCard key={ds.name} ds={ds} />)}
          </div>
        </Section>

        {/* ── Section 7: Scenarios ────────────────────────────── */}
        <Section id="scenarios" title="Real-World Impact" icon={Globe} color="orange">
          <p className="text-xs text-slate-400">These scenarios explain why the patterns in your code matter in production JavaScript applications:</p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {scenarios.map((sc, i) => <ScenarioCard key={i} sc={sc} />)}
          </div>
        </Section>

        {/* ── Section 8: Takeaways ───────────────────────────── */}
        <Section id="takeaways" title="Key Learning Takeaways" icon={Lightbulb} color="green">
          <div className="space-y-2">
            {takeaways.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 px-4 py-3 rounded-xl bg-neon-green/6 border border-neon-green/20">
                <span className="text-base flex-shrink-0">{t.icon}</span>
                <p className="text-xs text-slate-300 leading-relaxed">{t.text}</p>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* ── Step Trace Summary ──────────────────────────────── */}
        <Section id="trace" title="Step-by-Step Trace Summary" icon={FileText} color="slate" defaultOpen={false}>
          <div className="space-y-1 max-h-80 overflow-y-auto">
            {stepTrace.map(row => (
              <div key={row.index} className={`flex items-start gap-3 px-3 py-2 rounded-lg text-[10px]
                ${row.isAsync ? 'bg-neon-cyan/4 border border-neon-cyan/10' : 'bg-bg-card border border-border-dim'}`}>
                <span className="font-mono text-slate-600 w-6 flex-shrink-0">{row.index}</span>
                <span className="text-slate-300 flex-1">{row.description}</span>
                {row.output && <span className="text-neon-green font-mono flex-shrink-0">"{row.output}"</span>}
              </div>
            ))}
          </div>
        </Section>

      </div>
    </div>
  );
}
