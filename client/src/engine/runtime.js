// ============================================================
// JS Runtime Simulator Engine
// Models Call Stack, Queues, Heap, and Event Loop behavior
// ============================================================

/**
 * generateSteps — walks a parsed AST and produces a flat array of
 * SimulationStep objects that applyStep() can consume one by one.
 *
 * TRUE event loop model:
 *   1. Run ALL synchronous code (call stack)
 *   2. LOOP until both queues empty:
 *      a. Drain entire microtask queue (even if items were added mid-drain)
 *      b. Execute ONE macrotask
 *      c. Drain microtasks again (handles Promise inside setTimeout)
 *
 * This correctly handles patterns like:
 *   setTimeout(() => { Promise.resolve().then(() => console.log('micro inside macro')); }, 0);
 *
 * @param {Array}  ast          - Top-level AST nodes from parseCode()
 * @param {Object} functionDefs - Map of named function definitions
 * @returns {SimulationStep[]}
 */
export function generateSteps(ast, functionDefs) {
  const steps = [];
  let _id = 0;
  let heapCounter = 0;

  // ── MUTABLE queues — shared with execNode so nested scheduling works ──
  const microtaskQueue = []; // { name, nodes, heapId, scheduledLine }
  const macrotaskQueue = []; // { waId, name, nodes, delay, scheduledLine, delayLabel }
  const heapAllocIds   = []; // track var decl heap IDs for GC at end

  function uid() { return `wa-${++heapCounter}`; }
  function hid() { return `h-${++heapCounter}`; }

  function step(type, payload, lineNumber, description) {
    steps.push({
      id: _id++,
      type,
      payload: payload || {},
      lineNumber: lineNumber ?? -1,
      description: description || '',
    });
  }

  // ── Node executor — may push into microtaskQueue / macrotaskQueue ──
  function execNode(node) {
    if (!node) return;

    switch (node.type) {

      case 'LOG':
        step('LOG',
          { text: node.value, logType: 'log' },
          node.line,
          `console.log("${node.value}") — synchronous output.`
        );
        break;

      case 'VAR_DECL': {
        const id = hid();
        step('HEAP_ALLOC',
          { id, name: node.name, dataType: node.dataType, value: node.value, size: 64 + (node.value?.length || 0) * 4 },
          node.line,
          `"${node.name}" (${node.dataType}) allocated in heap.`
        );
        heapAllocIds.push(id);
        break;
      }

      case 'SETTIMEOUT': {
        const waId = uid();
        const delayLabel = node.delay > 0 ? `${node.delay}ms` : '0ms (still async!)';
        step('WEB_API_START',
          { id: waId, name: 'Timers', detail: `setTimeout(cb, ${node.delay})`, icon: 'timer' },
          node.line,
          `setTimeout(${node.delay}) → handed to Web APIs. Main thread NOT blocked.`
        );
        // Push into shared macrotask queue — will be processed by event loop
        macrotaskQueue.push({
          waId,
          name: 'setTimeout cb',
          nodes: node.callbackNodes || [],
          delay: node.delay,
          scheduledLine: node.line,
          delayLabel,
        });
        break;
      }

      case 'PROMISE_THEN': {
        const id = hid();
        step('HEAP_ALLOC',
          { id, name: 'Promise', dataType: 'object', value: 'Promise { resolved }', size: 128 },
          node.line,
          'Promise object created in heap.'
        );
        step('ENQUEUE_MICROTASK',
          { name: node.callbackName || 'Promise.then cb' },
          node.line,
          `.then() callback → Microtask Queue (runs before any macrotask).`
        );
        // Push into shared microtask queue — handled by event loop drain
        microtaskQueue.push({
          name: node.callbackName || 'Promise.then cb',
          nodes: node.callbackNodes || [],
          heapId: id,
          scheduledLine: node.line,
        });
        break;
      }

      case 'CALL': {
        const def = functionDefs[node.name];
        const frameName = `${node.name}(${(node.args || []).join(', ')})`;
        step('PUSH_FRAME',
          { name: frameName, isAsync: def?.isAsync || false },
          node.line,
          `${frameName} → pushed to call stack.`
        );
        if (def && def.bodyLines.length > 0) {
          const { parseStatements } = _getParser();
          const bodyNodes = parseStatements(def.bodyLines, def.startLine + 1, functionDefs);
          bodyNodes.forEach(n => execNode(n));
        } else if (!def) {
          step('LOG',
            { text: `[warn] ${node.name} is not defined`, logType: 'warn' },
            node.line,
            `${node.name}() not found in scope.`
          );
        }
        step('POP_FRAME', {},
          node.line,
          `${frameName} returned — popped from call stack.`
        );
        break;
      }

      case 'RETURN':
        break;

      default:
        break;
    }
  }

  // ── Helper: drain the entire microtask queue ──────────────────────
  // Keeps looping while new microtasks are added by executing microtasks
  function drainMicrotasks() {
    while (microtaskQueue.length > 0) {
      const micro = microtaskQueue.shift(); // FIFO — remove front item

      step('PUSH_FRAME',
        { name: micro.name, isAsync: true },
        micro.scheduledLine,
        `Microtask "${micro.name}" dequeued → runs before any macrotask.`
      );
      step('DEQUEUE_MICROTASK', {}, -1, 'Microtask dequeued from queue.');

      // Execute — may push MORE microtasks (they'll be drained before next macro)
      micro.nodes.forEach(n => execNode(n));

      step('POP_FRAME', {}, -1, `Microtask "${micro.name}" complete.`);

      if (micro.heapId) {
        step('HEAP_FREE',
          { id: micro.heapId },
          -1,
          'Promise resolved → garbage collected.'
        );
      }
    }
  }

  // ── Phase 1: Synchronous execution ───────────────────────────────
  step('PUSH_FRAME',
    { name: 'anonymous()', isAsync: false },
    0,
    'Global execution context → call stack. Script begins.'
  );

  ast.forEach(node => execNode(node));

  step('POP_FRAME', {}, -1,
    'Global script complete — call stack is now empty.'
  );

  // ── Phase 2: True event loop — interleaved micro + macro ─────────
  const hadAsync = microtaskQueue.length > 0 || macrotaskQueue.length > 0;

  if (hadAsync) {
    step('EVENT_LOOP_TICK', {}, -1,
      `Call stack empty. Event loop activates. Checking microtask queue first (${microtaskQueue.length} pending).`
    );
  }

  // Outer loop: keep going while there is anything left to do
  let safetyLimit = 200;
  while ((microtaskQueue.length > 0 || macrotaskQueue.length > 0) && safetyLimit-- > 0) {

    // Step A: Drain ALL microtasks (including any enqueued by microtasks themselves)
    drainMicrotasks();

    // Step B: Execute ONE macrotask (if any remain)
    if (macrotaskQueue.length > 0) {
      const cb = macrotaskQueue.shift();

      step('WEB_API_END',
        { id: cb.waId },
        -1,
        `Timer expires after ${cb.delayLabel} → callback moves to Task Queue.`
      );
      step('ENQUEUE_CALLBACK',
        { name: cb.name },
        -1,
        `"${cb.name}" → Callback (Macrotask) Queue.`
      );
      step('EVENT_LOOP_TICK', {}, -1,
        `Event loop picks next macrotask: "${cb.name}".`
      );
      step('PUSH_FRAME',
        { name: cb.name, isAsync: false },
        cb.scheduledLine,
        `"${cb.name}" dequeued → call stack.`
      );
      step('DEQUEUE_CALLBACK', {}, -1, 'Callback dequeued from task queue.');

      // Execute — may schedule new microtasks (Promise inside setTimeout!)
      cb.nodes.forEach(n => execNode(n));

      step('POP_FRAME', {}, -1, `"${cb.name}" returned.`);

      // After each macrotask, notify if new microtasks were produced
      if (microtaskQueue.length > 0) {
        step('EVENT_LOOP_TICK', {}, -1,
          `"${cb.name}" scheduled ${microtaskQueue.length} microtask(s). Draining before next macrotask.`
        );
      }
    }
  }

  // ── GC pass for var decl allocations ─────────────────────────────
  heapAllocIds.forEach(id => {
    step('HEAP_FREE', { id }, -1, 'Variable out of scope — garbage collected.');
  });

  // ── Done ─────────────────────────────────────────────────────────
  const hadMicro = steps.some(s => s.type === 'ENQUEUE_MICROTASK');
  const hadMacro = steps.some(s => s.type === 'ENQUEUE_CALLBACK');
  const summary = hadMicro && hadMacro
    ? 'Complete! Correct order: sync → microtasks → [macrotask → microtasks]* loop.'
    : hadMicro
      ? 'Complete! Microtasks (Promises) ran after synchronous code.'
      : hadMacro
        ? 'Complete! Macrotask (setTimeout) ran after call stack cleared.'
        : 'Complete. Pure synchronous execution.';

  step('PHASE_DONE', {}, -1, summary);

  return steps;
}

// Lazy import of parseStatements to avoid circular dependency
let _parserCache = null;
function _getParser() {
  if (!_parserCache) {
    // Dynamic require — works because parser.js exports a named function
    // In Vite/ESM we do a synchronous trick: the parser is bundled together
    _parserCache = { parseStatements: _parseStatementsShim };
  }
  return _parserCache;
}

// Shim that re-exports the inner function from parser.js
// This is set by the store layer after importing both modules
let _parseStatementsFn = null;
function _parseStatementsShim(lines, startLine, functionDefs) {
  if (_parseStatementsFn) return _parseStatementsFn(lines, startLine, functionDefs);
  return [];
}
export function _registerParseStatements(fn) {
  _parseStatementsFn = fn;
}

/**
 * The core runtime state machine.
 * Given a sequence of steps, it maintains:
 *   - callStack: array of FrameObjects (top = last item)
 *   - microtaskQueue: array of strings
 *   - callbackQueue: array of strings
 *   - heap: object map { id -> { name, type, size, value } }
 *   - consoleOutput: array of log strings
 *   - eventLoopTick: number
 *   - currentLine: number
 *   - phase: 'idle' | 'running' | 'paused' | 'done'
 */
export function createRuntimeState() {
  return {
    callStack: [],
    microtaskQueue: [],
    callbackQueue: [],
    heap: {},
    consoleOutput: [],
    eventLoopTick: 0,
    currentLine: -1,
    phase: 'idle',
    webApis: [],
    activeStep: null,
    steps: [],
    stepIndex: -1,
  };
}

/**
 * Apply a single simulation step to a runtime state.
 * Returns a NEW state (immutable update).
 */
export function applyStep(state, step) {
  // Deep clone the state
  const next = {
    ...state,
    callStack: [...state.callStack],
    microtaskQueue: [...state.microtaskQueue],
    callbackQueue: [...state.callbackQueue],
    heap: { ...state.heap },
    consoleOutput: [...state.consoleOutput],
    webApis: [...state.webApis],
    activeStep: step,
    currentLine: step.lineNumber ?? state.currentLine,
  };

  switch (step.type) {
    case 'PUSH_FRAME':
      next.callStack.push({
        id: `frame-${Date.now()}-${Math.random()}`,
        name: step.payload.name,
        isAsync: step.payload.isAsync || false,
        isActive: true,
      });
      break;

    case 'POP_FRAME':
      next.callStack.pop();
      break;

    case 'LOG':
      next.consoleOutput.push({
        id: `log-${Date.now()}`,
        text: step.payload.text,
        type: step.payload.logType || 'log',
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      });
      break;

    case 'ENQUEUE_MICROTASK':
      next.microtaskQueue.push({
        id: `micro-${Date.now()}-${Math.random()}`,
        name: step.payload.name,
      });
      break;

    case 'DEQUEUE_MICROTASK':
      next.microtaskQueue = next.microtaskQueue.slice(1);
      break;

    case 'ENQUEUE_CALLBACK':
      next.callbackQueue.push({
        id: `cb-${Date.now()}-${Math.random()}`,
        name: step.payload.name,
      });
      break;

    case 'DEQUEUE_CALLBACK':
      next.callbackQueue = next.callbackQueue.slice(1);
      break;

    case 'HEAP_ALLOC':
      next.heap[step.payload.id] = {
        id: step.payload.id,
        name: step.payload.name,
        type: step.payload.dataType || 'object',
        value: step.payload.value || '{}',
        size: step.payload.size || Math.floor(Math.random() * 400) + 64,
      };
      break;

    case 'HEAP_FREE':
      delete next.heap[step.payload.id];
      break;

    case 'WEB_API_START':
      next.webApis.push({
        id: step.payload.id,
        name: step.payload.name,
        detail: step.payload.detail,
        icon: step.payload.icon || 'timer',
      });
      break;

    case 'WEB_API_END':
      next.webApis = next.webApis.filter(w => w.id !== step.payload.id);
      break;

    case 'EVENT_LOOP_TICK':
      next.eventLoopTick = next.eventLoopTick + 1;
      break;

    case 'PHASE_DONE':
      next.phase = 'done';
      break;

    default:
      break;
  }

  return next;
}
