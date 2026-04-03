import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, ChevronDown, Edit3, Eye, AlertTriangle, X } from 'lucide-react';
import useSimulatorStore from '../store/simulatorStore';
import examples from '../engine/examples';

export default function CodeEditor() {
  const {
    selectedExample,
    setSelectedExample,
    userCode,
    setUserCode,
    isCustomCode,
    runtimeState,
    parseError,
    reset,
  } = useSimulatorStore();

  const { currentLine, activeStep } = runtimeState;
  const [isEditMode, setIsEditMode] = useState(false);
  const textareaRef = useRef(null);

  // Sync textarea height to content
  useEffect(() => {
    if (isEditMode && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [isEditMode, userCode]);

  // When entering edit mode, focus the textarea
  useEffect(() => {
    if (isEditMode && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditMode]);

  const lines = (userCode ?? selectedExample?.code ?? '').split('\n');
  const fileName = isCustomCode
    ? 'CUSTOM_CODE.JS'
    : (selectedExample?.id?.toUpperCase().replace(/-/g, '_') + '.JS');

  function handleEditToggle() {
    if (isEditMode) {
      // Leaving edit mode — reset simulation so new code takes effect on Run
      reset();
    }
    setIsEditMode(v => !v);
  }

  function handleCodeChange(e) {
    setUserCode(e.target.value);
  }

  function handleExampleSelect(e) {
    const ex = examples.find(ex => ex.id === e.target.value);
    if (ex) {
      setSelectedExample(ex);
      setIsEditMode(false);
    }
  }

  return (
    <div className="glass-bright rounded-xl flex flex-col h-full overflow-hidden">

      {/* ── Editor header ─────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border-dim flex-shrink-0">
        {/* File tab */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border transition-colors duration-200
          ${isCustomCode
            ? 'bg-neon-orange/10 border-neon-orange/30'
            : 'bg-bg-card border-border-dim'
          }`}>
          <Code2 size={11} className={isCustomCode ? 'text-neon-orange' : 'text-neon-cyan'} />
          <span className="text-[11px] font-mono text-slate-300">{fileName}</span>
          {isCustomCode && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-neon-orange/20 text-neon-orange border border-neon-orange/30 ml-1">
              custom
            </span>
          )}
          <div className="flex gap-1 ml-1">
            {['bg-red-500', 'bg-yellow-500', 'bg-neon-green'].map((c, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${c} opacity-60`} />
            ))}
          </div>
        </div>

        {/* Edit / View toggle */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleEditToggle}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all duration-200
            ${isEditMode
              ? 'bg-neon-cyan/10 border-neon-cyan/40 text-neon-cyan'
              : 'border-border-dim text-slate-500 hover:text-slate-300 hover:border-slate-600'
            }`}
          title={isEditMode ? 'Switch to view mode' : 'Edit code'}
        >
          {isEditMode ? <Eye size={11} /> : <Edit3 size={11} />}
          {isEditMode ? 'View' : 'Edit'}
        </motion.button>

        {/* Example selector */}
        <div className="relative ml-auto">
          <select
            value={isCustomCode ? '' : selectedExample?.id}
            onChange={handleExampleSelect}
            className="appearance-none bg-bg-card border border-border-dim text-xs text-slate-300 px-3 py-1.5 pr-7 rounded-lg outline-none cursor-pointer hover:border-neon-cyan/40 transition-colors"
          >
            {isCustomCode && (
              <option value="" disabled>Custom Code</option>
            )}
            {examples.map(ex => (
              <option key={ex.id} value={ex.id}>{ex.title}</option>
            ))}
          </select>
          <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        </div>
      </div>

      {/* ── Parse Error Banner ────────────────────────────────────── */}
      <AnimatePresence>
        {parseError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 overflow-hidden"
          >
            <div className="flex items-start gap-2 px-4 py-2.5 bg-red-950/40 border-b border-red-800/40">
              <AlertTriangle size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-semibold text-red-400 mb-0.5">Parse Error</div>
                <div className="text-[10px] text-red-400/80 font-mono leading-relaxed">{parseError}</div>
              </div>
              <button
                onClick={() => useSimulatorStore.getState().reset()}
                className="text-red-600 hover:text-red-400 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Editor body ───────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden min-h-0 relative">

        {/* ── EDIT MODE: textarea ─────────────────────────────────── */}
        {isEditMode ? (
          <div className="h-full flex overflow-hidden">
            {/* Line numbers column */}
            <div className="select-none text-right font-mono text-[11px] text-slate-700 border-r border-border-dim py-1 flex-shrink-0 overflow-hidden"
              style={{ width: '40px', lineHeight: '20px', paddingRight: '12px' }}>
              {lines.map((_, i) => (
                <div key={i} style={{ lineHeight: '20px' }}>{i + 1}</div>
              ))}
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={userCode}
              onChange={handleCodeChange}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              className="flex-1 h-full resize-none bg-transparent font-mono text-xs text-slate-300 outline-none py-1 px-3 leading-5 overflow-y-auto"
              style={{
                lineHeight: '20px',
                caretColor: '#00e5ff',
                tabSize: 2,
              }}
              placeholder="// Write JavaScript here...
// Supported: console.log, functions, setTimeout, Promise.resolve().then()"
            />
          </div>
        ) : (
          /* ── VIEW MODE: syntax-highlighted + active line ───────── */
          <div className="h-full overflow-y-auto font-mono text-xs">
            {lines.map((line, i) => {
              const isActive = i === currentLine;
              return (
                <motion.div
                  key={i}
                  animate={isActive
                    ? { backgroundColor: 'rgba(0, 229, 255, 0.06)' }
                    : { backgroundColor: 'transparent' }
                  }
                  transition={{ duration: 0.2 }}
                  className={`flex items-stretch group relative
                    ${isActive ? 'border-l-2 border-neon-cyan' : 'border-l-2 border-transparent'}`}
                >
                  {/* Line number */}
                  <span className={`select-none w-10 text-right pr-4 py-1 flex-shrink-0 text-[11px] transition-colors
                    ${isActive ? 'text-neon-cyan' : 'text-slate-700 group-hover:text-slate-500'}`}>
                    {i + 1}
                  </span>

                  {/* Code content with syntax highlighting */}
                  <span className={`flex-1 py-1 pr-4 whitespace-pre leading-5 transition-colors
                    ${isActive ? 'text-slate-100' : 'text-slate-400'}`}>
                    {colorizeCode(line)}
                  </span>

                  {/* Step badge */}
                  {isActive && activeStep?.description && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] px-2 py-0.5 rounded bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 whitespace-nowrap"
                    >
                      {getStepBadge(activeStep)}
                    </motion.span>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Step description / hint bar ───────────────────────────── */}
      <div className={`px-4 py-2 border-t border-border-dim flex-shrink-0 min-h-[40px] transition-all duration-300
        ${activeStep?.description && !isEditMode ? 'bg-neon-cyan/5' : 'bg-transparent'}`}>
        {isEditMode ? (
          <div className="flex items-center gap-2 text-[11px] text-slate-600">
            <Edit3 size={11} />
            <span>Editing • Press <kbd className="px-1.5 py-0.5 rounded bg-bg-card border border-border-dim text-[10px] text-slate-500 font-mono">View</kbd> when done, then <kbd className="px-1.5 py-0.5 rounded bg-bg-card border border-border-dim text-[10px] text-slate-500 font-mono">Run</kbd></span>
          </div>
        ) : activeStep?.description ? (
          <motion.div
            key={activeStep.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan pulse-dot flex-shrink-0" />
            <span className="text-[11px] text-slate-400">{activeStep.description}</span>
          </motion.div>
        ) : (
          <span className="text-[11px] text-slate-700 italic">
            {isCustomCode
              ? 'Custom code ready — press Run to simulate'
              : 'Select an example or edit code, then press Run or Step'}
          </span>
        )}
      </div>
    </div>
  );
}

function getStepBadge(step) {
  const badges = {
    PUSH_FRAME: 'PUSH',
    POP_FRAME: 'POP',
    LOG: 'LOG',
    ENQUEUE_MICROTASK: 'MICROTASK',
    DEQUEUE_MICROTASK: 'DEQUEUE',
    ENQUEUE_CALLBACK: 'CALLBACK',
    DEQUEUE_CALLBACK: 'DEQUEUE',
    HEAP_ALLOC: 'ALLOC',
    HEAP_FREE: 'GC',
    WEB_API_START: 'ASYNC',
    EVENT_LOOP_TICK: 'TICK',
  };
  return badges[step?.type] ?? 'EXEC';
}

// ── Syntax highlighter ──────────────────────────────────────────────
function colorizeCode(line) {
  if (!line) return <span>&nbsp;</span>;

  const tokenized = line
    .replace(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, (m) => `§STR§${m}§/STR§`)
    .replace(/(\/\/.*)/g, (m) => `§CMT§${m}§/CMT§`)
    .split(/(§STR§.*?§\/STR§|§CMT§.*?§\/CMT§)/)
    .map((part, i) => {
      if (part.startsWith('§STR§')) {
        return <span key={i} className="text-neon-green">{part.slice(5, -7)}</span>;
      }
      if (part.startsWith('§CMT§')) {
        return <span key={i} className="text-slate-600 italic">{part.slice(5, -7)}</span>;
      }
      const subParts = part.split(/(\b(?:const|let|var|function|return|async|await|new|if|else|for|while|of|true|false|null|undefined)\b|\b\d+\b|\b(?:console|setTimeout|Promise|fetch)\b)/g);
      return subParts.map((sub, j) => {
        if (/\b(const|let|var|function|return|async|await|new|if|else|for|while|of|true|false|null|undefined)\b/.test(sub)) {
          return <span key={j} className="text-neon-purple">{sub}</span>;
        }
        if (/\b(console|setTimeout|Promise|fetch)\b/.test(sub)) {
          return <span key={j} className="text-neon-cyan">{sub}</span>;
        }
        if (/^\d+$/.test(sub)) {
          return <span key={j} className="text-neon-orange">{sub}</span>;
        }
        return <span key={j}>{sub}</span>;
      });
    });

  return <>{tokenized}</>;
}
