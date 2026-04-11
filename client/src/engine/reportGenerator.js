// ============================================================
// Runtime Execution Report Generator
// Converts raw simulation steps + final state into a structured
// educational report for demo, viva, and learning purposes.
// ============================================================

/**
 * Builds a step-by-step trace array with snapshots of all queues/stack.
 */
function buildStepTrace(steps) {
  let stackSnap = [];
  let microSnap = [];
  let cbSnap    = [];

  return steps.map((step, i) => {
    // Update snapshots before recording
    if (step.type === 'PUSH_FRAME')        stackSnap = [...stackSnap, step.payload.name];
    if (step.type === 'POP_FRAME')         stackSnap = stackSnap.slice(0, -1);
    if (step.type === 'ENQUEUE_MICROTASK') microSnap = [...microSnap, step.payload.name];
    if (step.type === 'DEQUEUE_MICROTASK') microSnap = microSnap.slice(1);
    if (step.type === 'ENQUEUE_CALLBACK')  cbSnap    = [...cbSnap, step.payload.name];
    if (step.type === 'DEQUEUE_CALLBACK')  cbSnap    = cbSnap.slice(1);

    return {
      index:    i + 1,
      type:     step.type,
      label:    _actionLabel(step),
      description: step.description || '',
      stackSnap:   [...stackSnap],
      microSnap:   [...microSnap],
      cbSnap:      [...cbSnap],
      output:      step.type === 'LOG' ? step.payload.text : null,
      lineNumber:  step.lineNumber,
      isAsync:     ['WEB_API_START','WEB_API_END','ENQUEUE_MICROTASK','DEQUEUE_MICROTASK',
                    'ENQUEUE_CALLBACK','DEQUEUE_CALLBACK','EVENT_LOOP_TICK'].includes(step.type),
    };
  });
}

function _actionLabel(step) {
  const m = {
    PUSH_FRAME:       `Push → ${step.payload?.name || ''}`,
    POP_FRAME:        'Pop frame',
    LOG:              `log("${step.payload?.text || ''}")`,
    HEAP_ALLOC:       `Alloc: ${step.payload?.name || ''} (${step.payload?.dataType || ''})`,
    HEAP_FREE:        `GC: ${step.payload?.id || ''}`,
    ENQUEUE_MICROTASK:`Microtask: ${step.payload?.name || ''}`,
    DEQUEUE_MICROTASK:'Dequeue microtask',
    ENQUEUE_CALLBACK: `Callback: ${step.payload?.name || ''}`,
    DEQUEUE_CALLBACK: 'Dequeue callback',
    WEB_API_START:    `Web API: ${step.payload?.name || ''}`,
    WEB_API_END:      `Web API done: ${step.payload?.id || ''}`,
    EVENT_LOOP_TICK:  'Event loop tick',
    PHASE_DONE:       '✓ Execution complete',
  };
  return m[step.type] || step.type;
}

/**
 * Derives the event loop phases from step sequence.
 */
function buildLoopPhases(steps) {
  const phases = [];
  let phase = 'sync';

  steps.forEach(step => {
    if (step.type === 'PUSH_FRAME' && phase === 'sync') {
      if (!phases.find(p => p.id === 'sync')) phases.push({ id: 'sync', label: 'Synchronous Execution', desc: 'Main script runs on call stack' });
    }
    if (step.type === 'EVENT_LOOP_TICK') {
      if (!phases.find(p => p.id === 'loop')) phases.push({ id: 'loop', label: 'Stack Empty → Event Loop Activates', desc: 'Event loop checks microtask queue first' });
    }
    if (step.type === 'DEQUEUE_MICROTASK') {
      if (!phases.find(p => p.id === 'micro')) phases.push({ id: 'micro', label: 'Microtask Drain', desc: 'All Promise callbacks execute before any setTimeout' });
    }
    if (step.type === 'DEQUEUE_CALLBACK') {
      if (!phases.find(p => p.id === 'macro')) phases.push({ id: 'macro', label: 'Macrotask Execution', desc: 'setTimeout/setInterval callbacks run one at a time' });
    }
    if (step.type === 'PHASE_DONE') {
      phases.push({ id: 'done', label: 'All Tasks Complete', desc: 'Event loop enters idle state' });
    }
  });

  return phases;
}

/**
 * Derives which data structures were actually used in this run.
 */
function deriveDSUsage(steps) {
  const used = new Set();
  steps.forEach(s => {
    if (['PUSH_FRAME','POP_FRAME'].includes(s.type)) used.add('stack');
    if (['ENQUEUE_MICROTASK','DEQUEUE_MICROTASK'].includes(s.type)) used.add('microtask');
    if (['ENQUEUE_CALLBACK','DEQUEUE_CALLBACK'].includes(s.type)) used.add('queue');
    if (['HEAP_ALLOC','HEAP_FREE'].includes(s.type)) used.add('heap');
    if (['EVENT_LOOP_TICK'].includes(s.type)) used.add('loop');
  });
  return [...used];
}

/**
 * Picks relevant real-world scenarios based on what was executed.
 */
function pickScenarios(hasMicro, hasMacro, maxDepth, code) {
  const cards = [];

  cards.push({
    title: 'Browser UI Rendering',
    icon: '🖥️',
    color: 'cyan',
    body: hasMicro
      ? 'Promises execute before browser renders the next frame. This ensures DOM updates from Promises are applied before the next paint — resulting in smoother UI.'
      : 'Synchronous code blocks the browser render pipeline. Heavy sync operations cause frame drops and UI freezes.',
  });

  if (hasMacro) {
    cards.push({
      title: 'API Calls & Timers',
      icon: '🌐',
      color: 'blue',
      body: 'setTimeout simulates delayed API responses. In real apps, fetch() resolves as a Promise (microtask), not a setTimeout (macrotask). This is why API responses feel faster than timer-based polling.',
    });
  }

  if (hasMicro) {
    cards.push({
      title: 'Promise Chaining',
      icon: '⚡',
      color: 'purple',
      body: 'Each .then() adds a new microtask. Long Promise chains drain the entire microtask queue before any macrotask runs — important for data processing pipelines where order matters.',
    });
  }

  if (maxDepth > 2) {
    cards.push({
      title: 'Recursion & Stack Overflow',
      icon: '📚',
      color: 'green',
      body: `Stack depth reached ${maxDepth}. Deep recursion fills the call stack. In browsers, the limit is ~10,000 frames. Tail-call optimization or iterative approaches prevent stack overflow.`,
    });
  }

  cards.push({
    title: 'Event-Driven Architecture',
    icon: '🔄',
    color: 'orange',
    body: 'The event loop pattern is the foundation of Node.js servers. Each HTTP request is an event. Async callbacks handle I/O without blocking the server thread — enabling thousands of concurrent connections.',
  });

  return cards;
}

/**
 * Main export — converts execution steps into a complete report object.
 *
 * @param {Array}  steps       - All simulation steps (from activeSteps or generated)
 * @param {Object} finalState  - Final runtimeState after execution
 * @param {string} code        - Source code that was simulated
 * @param {string} title       - Example title or "Custom Code"
 * @returns {Object} Structured report
 */
export function generateReport(steps, finalState, code, title) {
  const pushFrames  = steps.filter(s => s.type === 'PUSH_FRAME');
  const popFrames   = steps.filter(s => s.type === 'POP_FRAME');
  const logs        = steps.filter(s => s.type === 'LOG');
  const heapAllocs  = steps.filter(s => s.type === 'HEAP_ALLOC');
  const heapFrees   = steps.filter(s => s.type === 'HEAP_FREE');
  const microtasks  = steps.filter(s => s.type === 'ENQUEUE_MICROTASK');
  const callbacks   = steps.filter(s => s.type === 'ENQUEUE_CALLBACK');
  const loopTicks   = steps.filter(s => s.type === 'EVENT_LOOP_TICK');
  const webApis     = steps.filter(s => s.type === 'WEB_API_START');

  // ── Execution type ────────────────────────────────────────────
  let executionType = 'Synchronous';
  if (microtasks.length > 0 && callbacks.length > 0)
    executionType = 'Mixed — Sync + Promises (Microtask) + Timers (Macrotask)';
  else if (microtasks.length > 0)
    executionType = 'Mixed — Sync + Promise Microtasks';
  else if (callbacks.length > 0)
    executionType = 'Mixed — Sync + Timer Callbacks (Macrotasks)';

  // ── Stack depth tracking ──────────────────────────────────────
  let maxDepth = 0, currentDepth = 0;
  steps.forEach(s => {
    if (s.type === 'PUSH_FRAME') { currentDepth++; if (currentDepth > maxDepth) maxDepth = currentDepth; }
    if (s.type === 'POP_FRAME') currentDepth = Math.max(0, currentDepth - 1);
  });

  const callSequence = pushFrames.map(s => s.payload.name).join(' → ');

  // ── Heap totals ───────────────────────────────────────────────
  const totalAlloced = heapAllocs.reduce((s, h) => s + (h.payload.size || 64), 0);
  const netObjects   = heapAllocs.length - heapFrees.length;

  // ── DS usage ──────────────────────────────────────────────────
  const dsUsed = deriveDSUsage(steps);

  return {
    // Meta
    title:         title || 'Custom Code',
    code,
    generatedAt:   new Date().toLocaleTimeString('en-US', { hour12: false }),
    totalSteps:    steps.length,
    executionType,

    // Console
    consoleOutput: logs.map(s => s.payload.text),

    // ── Section 2: Call Stack ─────────────────────────────────
    stackReport: {
      callSequence,
      maxDepth,
      pushCount: pushFrames.length,
      popCount:  popFrames.length,
      frames:    pushFrames.map(s => ({ name: s.payload.name, isAsync: s.payload.isAsync })),
      hasNesting: maxDepth > 2,
      observation: maxDepth > 3
        ? `Deep nesting (depth ${maxDepth}) detected. Recursive or heavily nested code increases memory pressure and can cause stack overflow if unconstrained.`
        : maxDepth > 1
          ? `Stack reached depth ${maxDepth}. Nested function calls are working correctly — each frame waits while inner calls resolve.`
          : 'Simple flat execution — minimal stack activity.',
      dsNote: 'The Call Stack is a Stack data structure (LIFO — Last In, First Out). Functions are pushed when called and popped when they return.',
    },

    // ── Section 3: Heap ──────────────────────────────────────
    heapReport: {
      allocations: heapAllocs.map(s => ({
        name:  s.payload.name,
        type:  s.payload.dataType,
        value: s.payload.value,
        size:  s.payload.size || 64,
      })),
      freeCount:    heapFrees.length,
      totalAlloced,
      netObjects,
      observation: heapAllocs.length === 0
        ? 'No heap allocations in this execution. Primitive values (numbers, strings) live on the stack scope, not heap.'
        : `${heapAllocs.length} object(s) allocated (${(totalAlloced / 1024).toFixed(2)} KB). ${heapFrees.length} collected by GC. ${netObjects} net object(s) remain after execution.`,
      dsNote: 'The Heap is an unstructured memory region. Objects, arrays, functions, and closures are stored here. JavaScript uses a garbage collector to free objects with no remaining references.',
    },

    // ── Section 4: Queues ─────────────────────────────────────
    queueReport: {
      microtasks: microtasks.map(s => s.payload.name),
      callbacks:  callbacks.map(s => s.payload.name),
      webApis:    webApis.map(s => ({ name: s.payload.name, detail: s.payload.detail })),
      priorityExplanation: microtasks.length > 0 && callbacks.length > 0
        ? 'Microtasks (Promise callbacks) executed BEFORE macrotasks (setTimeout). The event loop always drains the entire microtask queue after each task before processing any macrotask.'
        : microtasks.length > 0
          ? 'Only microtasks were present. Promise .then() callbacks ran after the synchronous call stack cleared.'
          : callbacks.length > 0
            ? 'Only macrotasks (setTimeout/setInterval) were present. They ran after the call stack became empty.'
            : 'No asynchronous tasks in this execution — fully synchronous.',
      microDsNote: 'Microtask Queue behaves like a Priority Queue relative to the macrotask queue. All microtasks must complete before the next macrotask begins.',
      macroDsNote: 'Callback Queue is a FIFO (First In, First Out) queue. Tasks are dequeued in the order they were scheduled.',
    },

    // ── Section 5: Event Loop ────────────────────────────────
    eventLoopReport: {
      ticks: loopTicks.length,
      phases: buildLoopPhases(steps),
      observation: loopTicks.length === 0
        ? 'Event loop was not needed — fully synchronous execution. The call stack never became empty while tasks were pending.'
        : `Event loop ran ${loopTicks.length} tick(s). It activated when the call stack became empty and coordinated microtask/macrotask scheduling.`,
      dsNote: 'The Event Loop is a scheduler — a state machine that continuously checks: is the stack empty? → drain microtasks → pick next macrotask → repeat.',
    },

    // ── Section 6: DS Mapping ─────────────────────────────────
    dsUsed,
    dsMapping: [
      {
        name: 'Call Stack',
        ds: 'Stack (LIFO)',
        color: 'green',
        icon: '📚',
        used: dsUsed.includes('stack'),
        description: 'JavaScript uses a stack to track function calls. When a function is called, a frame is pushed. When it returns, the frame is popped. The stack is always processed top-to-bottom.',
        operation: 'push() on call, pop() on return',
        example: 'main() → outer() → inner() — same as Stack.push(main), Stack.push(outer)...',
      },
      {
        name: 'Microtask Queue',
        ds: 'Priority Queue',
        color: 'cyan',
        icon: '⚡',
        used: dsUsed.includes('microtask'),
        description: 'Promise callbacks enter a special high-priority queue. The event loop always drains this completely before processing any macrotask, giving Promises priority over setTimeout.',
        operation: 'enqueue() on .then(), dequeue() before macrotasks',
        example: 'Promise.resolve().then(fn) → microtask queue.enqueue(fn)',
      },
      {
        name: 'Callback Queue',
        ds: 'Queue (FIFO)',
        color: 'orange',
        icon: '⏱️',
        used: dsUsed.includes('queue'),
        description: 'setTimeout and setInterval callbacks wait here. They are processed in order after all microtasks are drained. This is why setTimeout(fn, 0) still runs after Promises.',
        operation: 'enqueue() when timer fires, dequeue() when stack is empty',
        example: 'setTimeout(fn, 1000) → after 1s → queue.enqueue(fn)',
      },
      {
        name: 'Memory Heap',
        ds: 'Hash Map / Object Store',
        color: 'purple',
        icon: '🧠',
        used: dsUsed.includes('heap'),
        description: 'Objects, arrays, functions, and closures are stored in the heap. References (pointers) in stack frames point to heap objects. Garbage collection removes unreachable objects.',
        operation: 'alloc() on object creation, GC when unreachable',
        example: 'const obj = {} → heap.alloc({ id: 0x1A2B, value: {} })',
      },
      {
        name: 'Event Loop',
        ds: 'State Machine / Scheduler',
        color: 'blue',
        icon: '🔄',
        used: dsUsed.includes('loop'),
        description: 'The event loop is a continuous process that checks the call stack and queues. It is the controller of all async behavior in JavaScript — making non-blocking execution possible.',
        operation: 'while(true): check stack → drain microtasks → pick macrotask',
        example: 'Stack empty → check microtask queue → check callback queue → wait',
      },
      {
        name: 'Execution Context',
        ds: 'Record / Frame',
        color: 'slate',
        icon: '📋',
        used: true,
        description: 'Each stack frame is an Execution Context — a record containing: local variables, scope chain, "this" binding, and return address. Created on call, destroyed on return.',
        operation: 'created on PUSH_FRAME, destroyed on POP_FRAME',
        example: 'greet("Alice") → { name: "Alice", this: global, returnTo: line 7 }',
      },
    ],

    // ── Section 7: Scenarios ──────────────────────────────────
    scenarios: pickScenarios(microtasks.length > 0, callbacks.length > 0, maxDepth, code),

    // ── Section 8: Takeaways ──────────────────────────────────
    takeaways: _buildTakeaways(microtasks.length > 0, callbacks.length > 0, maxDepth, netObjects, heapAllocs.length),

    // ── Section 9: Step trace ─────────────────────────────────
    stepTrace: buildStepTrace(steps),
  };
}

function _buildTakeaways(hasMicro, hasMacro, maxDepth, netObjects, allocCount) {
  const pts = [
    { icon: '🔵', text: 'JavaScript is single-threaded — only one thing executes at a time on the call stack.' },
    { icon: '📚', text: 'The Call Stack processes synchronous code top-to-bottom using LIFO order.' },
  ];

  if (hasMicro) {
    pts.push({ icon: '⚡', text: 'Promise .then() callbacks are microtasks — they run before any setTimeout callback, always.' });
    pts.push({ icon: '🔗', text: 'Microtask queue is fully drained after each task — even new microtasks added during drain are processed.' });
  }
  if (hasMacro) {
    pts.push({ icon: '⏱️', text: 'setTimeout(fn, 0) does NOT run immediately. It is queued as a macrotask and runs only after microtasks clear.' });
  }
  if (maxDepth > 2) {
    pts.push({ icon: '📈', text: `Stack depth reached ${maxDepth}. Each nested call increases memory usage linearly.` });
  }
  if (allocCount > 0) {
    pts.push({ icon: '🧠', text: `${allocCount} object(s) were heap-allocated. Objects persist until no references remain, then GC collects them.` });
  }
  pts.push({ icon: '🔄', text: 'The Event Loop is the heart of async JavaScript — it enables non-blocking behavior without multiple threads.' });
  pts.push({ icon: '🚀', text: 'Understanding this model is key to writing performant, bug-free async JavaScript in any environment.' });

  return pts;
}
