// ============================================================
// Code Example Snippets with Pre-computed Simulation Steps
// Each snippet has: id, title, description, code, steps[]
// ============================================================

const examples = [
  {
    id: 'basic-call',
    title: 'Basic Function Call',
    category: 'Foundation',
    description: 'Demonstrates how synchronous functions are pushed and popped from the call stack.',
    code: `function greet(name) {
  console.log('Hello, ' + name + '!');
  return name;
}

function main() {
  const result = greet('World');
  console.log('Done:', result);
}

main();`,
    steps: [
      { type: 'PUSH_FRAME', payload: { name: 'main()' }, lineNumber: 9, description: 'main() enters the call stack.' },
      { type: 'PUSH_FRAME', payload: { name: 'greet("World")' }, lineNumber: 2, description: 'greet() is called — pushed to stack.' },
      { type: 'HEAP_ALLOC', payload: { id: 'h1', name: 'name', dataType: 'string', value: '"World"', size: 64 }, lineNumber: 1, description: 'Parameter "name" allocated in heap.' },
      { type: 'LOG', payload: { text: 'Hello, World!', logType: 'log' }, lineNumber: 2, description: 'console.log() executes.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 3, description: 'greet() returns — popped from stack.' },
      { type: 'LOG', payload: { text: 'Done: World', logType: 'log' }, lineNumber: 7, description: 'console.log() executes in main().' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 9, description: 'main() returns — popped from stack.' },
      { type: 'HEAP_FREE', payload: { id: 'h1' }, lineNumber: 10, description: 'Garbage collected: name ref freed.' },
      { type: 'PHASE_DONE', payload: {}, lineNumber: -1, description: 'Execution complete. Stack is empty.' },
    ],
  },

  {
    id: 'nested-calls',
    title: 'Nested Function Calls',
    category: 'Foundation',
    description: 'Shows how deeply nested functions build up the call stack frame by frame.',
    code: `function add(a, b) {
  return a + b;
}

function multiply(x, y) {
  const sum = add(x, y);
  return sum * 2;
}

function compute() {
  const result = multiply(3, 4);
  console.log('Result:', result);
}

compute();`,
    steps: [
      { type: 'PUSH_FRAME', payload: { name: 'compute()' }, lineNumber: 10, description: 'compute() pushed to call stack.' },
      { type: 'PUSH_FRAME', payload: { name: 'multiply(3, 4)' }, lineNumber: 5, description: 'multiply() pushed — stack grows.' },
      { type: 'HEAP_ALLOC', payload: { id: 'h2', name: 'x, y', dataType: 'number', value: '3, 4', size: 48 }, lineNumber: 5, description: 'Arguments allocated.' },
      { type: 'PUSH_FRAME', payload: { name: 'add(3, 4)' }, lineNumber: 1, description: 'add() pushed — stack depth = 3.' },
      { type: 'HEAP_ALLOC', payload: { id: 'h3', name: 'a, b', dataType: 'number', value: '3, 4', size: 48 }, lineNumber: 1, description: 'add() arguments allocated.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 2, description: 'add() returns 7 — popped from stack.' },
      { type: 'HEAP_FREE', payload: { id: 'h3' }, lineNumber: 3, description: 'add() locals garbage collected.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 7, description: 'multiply() returns 14 — popped.' },
      { type: 'HEAP_FREE', payload: { id: 'h2' }, lineNumber: 8, description: 'multiply() locals garbage collected.' },
      { type: 'LOG', payload: { text: 'Result: 14', logType: 'log' }, lineNumber: 11, description: 'console.log() in compute().' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 12, description: 'compute() returns — stack empty.' },
      { type: 'PHASE_DONE', payload: {}, lineNumber: -1, description: 'All frames resolved.' },
    ],
  },

  {
    id: 'settimeout',
    title: 'setTimeout (Async)',
    category: 'Async',
    description: 'Shows how setTimeout moves a callback to the Web APIs, then to the callback queue after the delay.',
    code: `console.log('Start');

setTimeout(() => {
  console.log('Timeout callback!');
}, 1000);

console.log('End');
// Output: Start → End → Timeout callback!`,
    steps: [
      { type: 'PUSH_FRAME', payload: { name: 'anonymous()' }, lineNumber: 0, description: 'Global script enters the stack.' },
      { type: 'LOG', payload: { text: 'Start', logType: 'log' }, lineNumber: 1, description: 'console.log("Start") executes.' },
      { type: 'WEB_API_START', payload: { id: 'wa1', name: 'Timers', detail: 'setTimeout(cb, 1000)', icon: 'timer' }, lineNumber: 3, description: 'setTimeout handed off to Web APIs. Main thread is NOT blocked.' },
      { type: 'LOG', payload: { text: 'End', logType: 'log' }, lineNumber: 7, description: 'console.log("End") executes immediately.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 8, description: 'Global frame exits — call stack is empty.' },
      { type: 'EVENT_LOOP_TICK', payload: {}, lineNumber: -1, description: 'Event loop tick: stack is empty, checking queues...' },
      { type: 'WEB_API_END', payload: { id: 'wa1' }, lineNumber: -1, description: '1000ms elapsed — timer fires! Callback moved to queue.' },
      { type: 'ENQUEUE_CALLBACK', payload: { name: 'setTimeout cb' }, lineNumber: -1, description: 'Callback pushed to the Callback (Macrotask) Queue.' },
      { type: 'EVENT_LOOP_TICK', payload: {}, lineNumber: -1, description: 'Event loop picks callback from queue.' },
      { type: 'PUSH_FRAME', payload: { name: 'setTimeout cb' }, lineNumber: 4, description: 'Callback pushed to call stack.' },
      { type: 'DEQUEUE_CALLBACK', payload: {}, lineNumber: -1, description: 'Callback dequeued.' },
      { type: 'LOG', payload: { text: 'Timeout callback!', logType: 'log' }, lineNumber: 4, description: 'console.log inside callback executes.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 5, description: 'Callback frame exits.' },
      { type: 'PHASE_DONE', payload: {}, lineNumber: -1, description: 'Done. Notice: "End" logged before "Timeout callback!"' },
    ],
  },

  {
    id: 'promise',
    title: 'Promise.resolve().then()',
    category: 'Async',
    description: 'Demonstrates microtask priority — Promise callbacks always run before setTimeout callbacks.',
    code: `console.log('Start');

Promise.resolve().then(() => {
  console.log('Microtask resolved!');
});

console.log('End');
// Output: Start → End → Microtask resolved!`,
    steps: [
      { type: 'PUSH_FRAME', payload: { name: 'anonymous()' }, lineNumber: 0, description: 'Global script starts.' },
      { type: 'LOG', payload: { text: 'Start', logType: 'log' }, lineNumber: 1, description: 'console.log("Start") runs synchronously.' },
      { type: 'HEAP_ALLOC', payload: { id: 'h4', name: 'Promise', dataType: 'object', value: 'Promise { resolved }', size: 128 }, lineNumber: 3, description: 'Promise object allocated in heap.' },
      { type: 'ENQUEUE_MICROTASK', payload: { name: 'Promise.then()' }, lineNumber: 3, description: '.then() callback scheduled in Microtask Queue.' },
      { type: 'LOG', payload: { text: 'End', logType: 'log' }, lineNumber: 7, description: 'console.log("End") runs synchronously.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 8, description: 'Global frame exits — stack is now empty.' },
      { type: 'EVENT_LOOP_TICK', payload: {}, lineNumber: -1, description: 'Stack is empty — event loop checks MICROTASK queue first (high priority).' },
      { type: 'PUSH_FRAME', payload: { name: 'Promise.then cb' }, lineNumber: 4, description: 'Microtask callback pushed to call stack.' },
      { type: 'DEQUEUE_MICROTASK', payload: {}, lineNumber: -1, description: 'Microtask dequeued.' },
      { type: 'LOG', payload: { text: 'Microtask resolved!', logType: 'log' }, lineNumber: 4, description: 'console.log inside .then() executes.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 5, description: 'Microtask frame exits.' },
      { type: 'HEAP_FREE', payload: { id: 'h4' }, lineNumber: -1, description: 'Promise garbage collected.' },
      { type: 'PHASE_DONE', payload: {}, lineNumber: -1, description: 'Done. Microtasks always run before macrotasks!' },
    ],
  },

  {
    id: 'combined',
    title: 'Event Loop — Full Example',
    category: 'Advanced',
    description: 'The complete event loop in action: sync code, microtasks, and macrotasks all together.',
    code: `console.log('1: Start');

setTimeout(() => {
  console.log('4: setTimeout');
}, 0);

Promise.resolve().then(() => {
  console.log('3: Promise microtask');
});

console.log('2: End');
// Output order: 1 → 2 → 3 → 4`,
    steps: [
      { type: 'PUSH_FRAME', payload: { name: 'anonymous()' }, lineNumber: 0, description: 'Script starts executing.' },
      { type: 'LOG', payload: { text: '1: Start', logType: 'log' }, lineNumber: 1, description: 'Synchronous: logged immediately.' },
      { type: 'WEB_API_START', payload: { id: 'wa2', name: 'Timers', detail: 'setTimeout(cb, 0)', icon: 'timer' }, lineNumber: 3, description: 'setTimeout(0) handed to Web APIs. Even 0ms delay goes async!' },
      { type: 'HEAP_ALLOC', payload: { id: 'h5', name: 'Promise', dataType: 'object', value: 'Promise { resolved }', size: 128 }, lineNumber: 7, description: 'Promise created in heap.' },
      { type: 'ENQUEUE_MICROTASK', payload: { name: 'Promise.then()' }, lineNumber: 7, description: 'Promise.then() scheduled in microtask queue.' },
      { type: 'LOG', payload: { text: '2: End', logType: 'log' }, lineNumber: 11, description: 'Synchronous: logged second.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 12, description: 'Main script done — stack is empty.' },
      { type: 'WEB_API_END', payload: { id: 'wa2' }, lineNumber: -1, description: 'setTimeout fires — callback moved to Callback Queue.' },
      { type: 'ENQUEUE_CALLBACK', payload: { name: 'setTimeout cb' }, lineNumber: -1, description: 'Callback sits in queue, waiting...' },
      { type: 'EVENT_LOOP_TICK', payload: {}, lineNumber: -1, description: 'Event loop: stack empty. Check microtasks FIRST.' },
      { type: 'PUSH_FRAME', payload: { name: 'Promise.then cb' }, lineNumber: 8, description: 'Microtask has priority — runs first.' },
      { type: 'DEQUEUE_MICROTASK', payload: {}, lineNumber: -1, description: 'Microtask dequeued.' },
      { type: 'LOG', payload: { text: '3: Promise microtask', logType: 'log' }, lineNumber: 8, description: 'Microtask logs third.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 9, description: 'Microtask frame exits.' },
      { type: 'EVENT_LOOP_TICK', payload: {}, lineNumber: -1, description: 'All microtasks done. Now check callback queue.' },
      { type: 'PUSH_FRAME', payload: { name: 'setTimeout cb' }, lineNumber: 4, description: 'setTimeout callback finally runs.' },
      { type: 'DEQUEUE_CALLBACK', payload: {}, lineNumber: -1, description: 'Callback dequeued.' },
      { type: 'LOG', payload: { text: '4: setTimeout', logType: 'log' }, lineNumber: 4, description: 'setTimeout logs last — after all microtasks.' },
      { type: 'POP_FRAME', payload: {}, lineNumber: 5, description: 'Callback frame exits.' },
      { type: 'HEAP_FREE', payload: { id: 'h5' }, lineNumber: -1, description: 'Promise garbage collected.' },
      { type: 'PHASE_DONE', payload: {}, lineNumber: -1, description: 'Complete! Order: 1 → 2 → 3 → 4. Microtasks always before macrotasks!' },
    ],
  },
];

export default examples;
