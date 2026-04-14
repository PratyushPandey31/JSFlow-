import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Globe, Clock, MousePointer, Layers, ArrowRight } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';

const webApiIcons = {
  timer: Clock,
  fetch: Globe,
  dom: MousePointer,
};

function WebApiCard({ api }) {
  const Icon = webApiIcons[api.icon] || Clock;
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20, scale: 0.9 }}
      className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border-dim bg-bg-card hover:border-neon-cyan/30 transition-all duration-200 group"
    >
      <div className="w-9 h-9 rounded-lg border border-border-dim bg-bg-panel flex items-center justify-center flex-shrink-0">
        <Icon size={16} className="text-neon-cyan" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-slate-300">{api.name}</div>
        <div className="text-[10px] text-slate-600 font-mono truncate">{api.detail}</div>
      </div>
      <div className="w-2 h-2 rounded-full bg-neon-green pulse-dot" />
    </motion.div>
  );
}

export default function EventLoopPage() {
  const { runtimeState, isRunning } = useSimulatorStore();
  const { webApis, callStack, microtaskQueue, callbackQueue, eventLoopTick } = runtimeState;
  const circumference = 2 * Math.PI * 100;

  return (
    <div className="flex h-full gap-0 p-0 min-h-0 overflow-hidden">
      {/* Left: Web APIs */}
      <div className="w-80 flex-shrink-0 p-5 border-r border-border-dim flex flex-col gap-4">
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-4">Web APIs</div>
          <div className="space-y-2">
            <AnimatePresence>
              {webApis.length === 0 ? (
                <>
                  {[
                    { id: 'demo-fetch', name: 'Fetch API', detail: "fetch('/data.json')", icon: 'fetch' },
                    { id: 'demo-timer', name: 'Timers', detail: 'setTimeout(cb, 1000)', icon: 'timer' },
                    { id: 'demo-dom', name: 'DOM Events', detail: 'btn.addEventListener()', icon: 'dom' },
                  ].map(api => <WebApiCard key={api.id} api={api} />)}
                </>
              ) : (
                webApis.map(api => <WebApiCard key={api.id} api={api} />)
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Center: Big Event Loop */}
      <div className="flex-1 flex items-center justify-center relative">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle, #00e5ff 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Big circle */}
        <div className="relative flex items-center justify-center">
          <svg width="280" height="280" viewBox="0 0 280 280" className="-rotate-90">
            <circle cx="140" cy="140" r="120" fill="rgba(10, 14, 20, 0.8)"
              stroke="rgba(30, 42, 62, 0.6)" strokeWidth="2" />
            <circle cx="140" cy="140" r="120" fill="none"
              stroke="rgba(0, 229, 255, 0.15)" strokeWidth="1"
              strokeDasharray="10 8"
              className={isRunning ? 'loop-dash' : ''} />
            {isRunning && (
              <circle cx="140" cy="20" r="5" fill="#00e5ff"
                style={{
                  transformOrigin: '140px 140px',
                  animation: 'spin 2s linear infinite',
                }}
              />
            )}
          </svg>

          {/* Center text */}
          <div className="absolute text-center">
            <RefreshCw
              size={36}
              className={`text-neon-cyan mx-auto mb-2 ${isRunning ? 'animate-spin-slow' : ''}`}
            />
            <div className="text-2xl font-bold text-slate-200">Event Loop</div>
            <div className="text-sm text-slate-600 font-mono">Tick: {eventLoopTick}</div>
          </div>

          {/* Arrow from web API to queues (decorative) */}
          <div className="absolute right-[-60px] top-1/2 -translate-y-1/2 flex items-center gap-1 text-slate-700">
            <ArrowRight size={20} />
          </div>
        </div>
      </div>

      {/* Right: Stack + Queues */}
      <div className="w-80 flex-shrink-0 p-5 border-l border-border-dim flex flex-col gap-4 overflow-y-auto">
        {/* Call Stack */}
        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Call Stack</div>
          <div className="glass rounded-xl p-3 space-y-1.5 min-h-[80px]">
            <AnimatePresence>
              {callStack.length === 0 ? (
                <div className="text-slate-700 text-xs italic text-center py-4">Stack empty</div>
              ) : (
                [...callStack].reverse().map((frame, i) => (
                  <motion.div
                    key={frame.id}
                    initial={{ y: -8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    className={`px-3 py-2 rounded-lg text-xs font-mono border
                      ${i === 0 ? 'bg-neon-green/10 border-neon-green/40 text-neon-green' : 'bg-bg-card border-border-dim text-slate-400'}`}
                  >
                    {frame.name}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Microtask Queue */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Microtask Queue</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">High Pri</span>
          </div>
          <div className="glass rounded-xl p-3 min-h-[60px]">
            <AnimatePresence>
              {microtaskQueue.length === 0 ? (
                <div className="text-slate-700 text-xs italic text-center py-2">empty</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {microtaskQueue.map(item => (
                    <motion.div key={item.id}
                      initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan">
                      {item.name}
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Callback Queue */}
        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Task (Macrotask) Queue</div>
          <div className="glass rounded-xl p-3 min-h-[60px]">
            <AnimatePresence>
              {callbackQueue.length === 0 ? (
                <div className="text-slate-700 text-xs italic text-center py-2">empty</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {callbackQueue.map(item => (
                    <motion.div key={item.id}
                      initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-neon-orange/10 border border-neon-orange/30 text-neon-orange">
                      {item.name}
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
