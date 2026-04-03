import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Trash2 } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';
import { useEffect, useRef } from 'react';

const logColors = {
  log: 'text-slate-300',
  warn: 'text-yellow-400',
  error: 'text-neon-red',
  info: 'text-neon-blue',
  system: 'text-slate-500 italic',
};

const logPrefixes = {
  log: '> ',
  warn: '⚠ ',
  error: '✗ ',
  info: 'ℹ ',
  system: '$ ',
};

export default function ConsolePanel() {
  const { runtimeState, reset, selectedExample } = useSimulatorStore();
  const { consoleOutput } = runtimeState;
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleOutput]);

  return (
    <div className="glass-bright rounded-xl flex flex-col h-full overflow-hidden">
      {/* Console header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border-dim flex-shrink-0">
        <Terminal size={12} className="text-neon-green" />
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Deep Sea Console</span>
        <div className="flex gap-1 ml-2">
          {['Console', 'Network', 'Profiler'].map((tab, i) => (
            <button key={tab} className={`text-[10px] px-2 py-0.5 rounded transition-colors ${i === 0 ? 'text-neon-green border-b border-neon-green' : 'text-slate-600 hover:text-slate-400'}`}>
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={reset}
          className="ml-auto p-1 rounded text-slate-600 hover:text-slate-300 transition-colors"
          title="Clear console"
        >
          <Trash2 size={11} />
        </button>
      </div>

      {/* Output area */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1 min-h-0">
        {/* Initial system message */}
        <div className="text-slate-600 italic text-[11px]">
          $ node {selectedExample?.id}.js
        </div>

        <AnimatePresence>
          {consoleOutput.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-start gap-2 ${logColors[log.type] || 'text-slate-300'}`}
            >
              <span className="text-slate-600 text-[10px] w-14 flex-shrink-0 pt-0.5">{log.timestamp}</span>
              <span className="text-slate-500">{logPrefixes[log.type] || '> '}</span>
              <span>{log.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Cursor blink */}
        {consoleOutput.length > 0 && (
          <div className="text-neon-green text-xs">
            <span className="cursor-blink">_</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
