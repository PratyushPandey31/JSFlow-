import { create } from 'zustand';
import { createRuntimeState, applyStep, generateSteps, _registerParseStatements } from '../engine/runtime';
import { parseCode, _parseStatementsInternal } from '../engine/parser';
import { generateReport } from '../engine/reportGenerator';
import examples from '../engine/examples';

// Wire parser into runtime for recursive function body expansion
_registerParseStatements(_parseStatementsInternal);

// Apply theme to document root
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

const useSimulatorStore = create((set, get) => ({
  // ── Theme ─────────────────────────────────────────────────────
  theme: 'dark',
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },

  // ── Navigation ────────────────────────────────────────────────
  activePage: 'simulator',
  setActivePage: (page) => set({ activePage: page }),

  // ── View mode within simulator (Live / Trace / Report) ────────
  viewMode: 'live',
  setViewMode: (mode) => set({ viewMode: mode }),

  // ── Selected example ──────────────────────────────────────────
  selectedExample: examples[0],
  setSelectedExample: (ex) => {
    set({
      selectedExample: ex,
      userCode: ex.code,
      activeSteps: ex.steps,
      parseError: null,
      runtimeState: createRuntimeState(),
      executedSteps: [],
      isRunning: false,
      stepIndex: -1,
      isCustomCode: false,
      report: null,
    });
  },

  // ── User-editable code ────────────────────────────────────────
  userCode: examples[0].code,
  isCustomCode: false,

  // Active step array (precomputed or generated)
  activeSteps: examples[0].steps,

  // Parse error message
  parseError: null,

  // ── Runtime state ─────────────────────────────────────────────
  runtimeState: createRuntimeState(),

  // Executed steps so far (for Trace View)
  executedSteps: [],

  // Final report (generated after execution completes)
  report: null,

  // ── Playback ──────────────────────────────────────────────────
  isRunning: false,
  stepIndex: -1,
  speed: 800,

  // ── Update user code ──────────────────────────────────────────
  setUserCode: (code) => {
    const { selectedExample } = get();
    const isCustom = code !== selectedExample?.code;
    set({
      userCode: code,
      isCustomCode: isCustom,
      parseError: null,
      runtimeState: createRuntimeState(),
      executedSteps: [],
      stepIndex: -1,
      isRunning: false,
      report: null,
    });
  },

  // ── Run ───────────────────────────────────────────────────────
  run: () => {
    const store = get();
    if (store.isRunning) return;

    let steps = store.activeSteps;

    if (store.isCustomCode) {
      const result = _tryParse(store.userCode);
      if (result.error) { set({ parseError: result.error }); return; }
      steps = result.steps;
      set({ activeSteps: steps, parseError: null });
    }

    // Reset if already finished
    if (store.stepIndex >= steps.length - 1) {
      set({ runtimeState: createRuntimeState(), executedSteps: [], stepIndex: -1, report: null });
    }

    set({ isRunning: true, report: null });
    get()._tick();
  },

  pause: () => set({ isRunning: false }),

  reset: () => set({
    runtimeState: createRuntimeState(),
    executedSteps: [],
    isRunning: false,
    stepIndex: -1,
    parseError: null,
    report: null,
    viewMode: 'live',
  }),

  // ── Step Forward ──────────────────────────────────────────────
  stepForward: () => {
    const { stepIndex, activeSteps, runtimeState, executedSteps, userCode, isCustomCode, selectedExample } = get();

    let steps = activeSteps;
    if (isCustomCode && stepIndex === -1) {
      const result = _tryParse(userCode);
      if (result.error) { set({ parseError: result.error }); return; }
      steps = result.steps;
      set({ activeSteps: steps, parseError: null });
    }

    const nextIndex = stepIndex + 1;
    if (nextIndex >= steps.length) return;

    const step = steps[nextIndex];
    const nextState = applyStep(runtimeState, step);
    const newExecutedSteps = [...executedSteps, step];
    set({ runtimeState: nextState, stepIndex: nextIndex, executedSteps: newExecutedSteps });

    // Auto-generate report when done
    if (step.type === 'PHASE_DONE') {
      const report = generateReport(
        steps,
        nextState,
        get().userCode,
        get().selectedExample?.title || 'Custom Code',
      );
      set({ report });
    }
  },

  // Generate report on demand
  generateReport: () => {
    const { activeSteps, runtimeState, userCode, selectedExample } = get();
    if (!activeSteps.length) return;
    const report = generateReport(
      activeSteps,
      runtimeState,
      userCode,
      selectedExample?.title || 'Custom Code',
    );
    set({ report, viewMode: 'report' });
  },

  // ── Internal tick ─────────────────────────────────────────────
  _tick: () => {
    const store = get();
    if (!store.isRunning) return;

    const nextIndex = store.stepIndex + 1;
    if (nextIndex >= store.activeSteps.length) {
      set({ isRunning: false });
      return;
    }

    const step = store.activeSteps[nextIndex];
    const nextState = applyStep(store.runtimeState, step);
    const newExecutedSteps = [...store.executedSteps, step];
    set({ runtimeState: nextState, stepIndex: nextIndex, executedSteps: newExecutedSteps });

    // Auto-generate report when execution completes
    if (step.type === 'PHASE_DONE') {
      const report = generateReport(
        store.activeSteps,
        nextState,
        store.userCode,
        store.selectedExample?.title || 'Custom Code',
      );
      set({ isRunning: false, report });
      return;
    }

    setTimeout(() => {
      const current = get();
      if (current.isRunning) current._tick();
    }, store.speed);
  },

  setSpeed: (speed) => set({ speed }),
}));

function _tryParse(code) {
  try {
    const { ast, functionDefs, errors } = parseCode(code);
    if (errors.length > 0) return { error: errors.join('\n') };
    if (ast.length === 0) return { error: 'Nothing to simulate. Write some code and press Run.' };
    const steps = generateSteps(ast, functionDefs);
    return { steps };
  } catch (err) {
    return { error: `Engine error: ${err.message}` };
  }
}

export default useSimulatorStore;
