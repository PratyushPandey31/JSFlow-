import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Layers, Cpu, BookOpen } from 'lucide-react';

const concepts = [
  {
    id: 'event-loop',
    title: 'Event Loop',
    category: 'Foundation',
    icon: RefreshCw,
    iconColor: 'text-neon-cyan',
    iconBg: 'bg-neon-cyan/10 border-neon-cyan/30',
    description: 'The heartbeat of Node.js. Understand macro and microtask scheduling.',
    content: {
      title: 'Event Loop',
      subtitle: 'Deep dive into the event loop and task scheduling.',
      preview: `console.log('Start');

Promise.resolve().then(() => {
  console.log('Promise');
});

console.log('End');`,
      queues: {
        microtask: ['() => console.log("Promise")'],
        callStack: ['(anonymous) execution context'],
      },
      explanation: `The Event Loop is the mechanism that allows JavaScript to perform non-blocking operations despite being single-threaded. It continuously checks whether the call stack is empty, and if it is, it takes the first task from the task queue and pushes it to the call stack for execution.`,
      highlights: ['Event Loop', 'Microtask Queue', 'Macrotask Queue'],
    }
  },
  {
    id: 'call-stack',
    title: 'Call Stack',
    category: 'Execution',
    icon: Layers,
    iconColor: 'text-neon-green',
    iconBg: 'bg-neon-green/10 border-neon-green/30',
    description: "V8's execution context stack. Visualize synchronous function execution.",
    content: {
      title: 'Call Stack',
      subtitle: 'Understanding synchronous execution order.',
      preview: `function add(a, b) {
  return a + b;
}
function main() {
  const result = add(3, 4);
  console.log(result);
}
main();`,
      queues: {
        microtask: [],
        callStack: ['add(3, 4)', 'main()', 'anonymous'],
      },
      explanation: `The Call Stack is a LIFO (Last In, First Out) data structure that keeps track of function calls. When a function is called, a new frame is pushed onto the stack. When the function returns, its frame is popped off. JavaScript is single-threaded, meaning only one function can execute at a time.`,
      highlights: ['Call Stack', 'LIFO', 'Execution Context'],
    }
  },
  {
    id: 'heap',
    title: 'Memory Heap',
    category: 'Memory',
    icon: Cpu,
    iconColor: 'text-neon-purple',
    iconBg: 'bg-neon-purple/10 border-neon-purple/30',
    description: 'Where objects live. Learn about garbage collection and memory leaks.',
    content: {
      title: 'Memory Heap',
      subtitle: 'How JavaScript allocates and manages memory.',
      preview: `const user = {
  name: 'Alice',
  age: 25,
  skills: ['JS', 'React']
};

// user is stored in the heap
// the variable 'user' holds a reference`,
      queues: {
        microtask: [],
        callStack: ['(anonymous) execution context'],
      },
      explanation: `The Heap is an unstructured region of memory used for dynamic memory allocation. Objects, arrays, and functions are all stored here. JavaScript uses a garbage collector that automatically frees memory that is no longer reachable — objects that have no references pointing to them are collected.`,
      highlights: ['Heap', 'Garbage Collection', 'Memory Leaks'],
    }
  },
];

const categoryColors = {
  Foundation: 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20',
  Execution: 'bg-neon-green/10 text-neon-green border border-neon-green/20',
  Memory: 'bg-neon-purple/10 text-neon-purple border border-neon-purple/20',
};

function ConceptCard({ concept, isActive, onClick }) {
  const Icon = concept.icon;
  return (
    <motion.div
      whileHover={{ x: 3 }}
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200
        ${isActive
          ? 'border-neon-cyan/50 bg-neon-cyan/5 glow-cyan'
          : 'border-border-dim bg-bg-card hover:border-slate-600'
        }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${concept.iconBg}`}>
          <Icon size={18} className={concept.iconColor} />
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${categoryColors[concept.category]}`}>
          {concept.category}
        </span>
      </div>
      <h3 className="text-sm font-semibold text-slate-200 mb-1">{concept.title}</h3>
      <p className="text-[11px] text-slate-500 leading-relaxed">{concept.description}</p>
    </motion.div>
  );
}

export default function LearningHubPage() {
  const [activeConcept, setActiveConcept] = useState(concepts[0]);

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      {/* Left: Concept list */}
      <div className="w-80 flex-shrink-0 p-5 border-r border-border-dim flex flex-col gap-4 overflow-y-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-200 mb-1">Concept Guide</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Master JavaScript internals through interactive visualizations. Select a topic to explore its deep-sea mechanics.
          </p>
        </div>
        <div className="space-y-3">
          {concepts.map(c => (
            <ConceptCard
              key={c.id}
              concept={c}
              isActive={activeConcept.id === c.id}
              onClick={() => setActiveConcept(c)}
            />
          ))}
        </div>
      </div>

      {/* Right: Active explanation */}
      <div className="flex-1 p-6 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeConcept.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Title */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-neon-cyan text-glow-cyan">{activeConcept.content.title}</h2>
                <p className="text-sm text-slate-400 mt-1">{activeConcept.content.subtitle}</p>
              </div>
              <span className="text-[10px] px-2.5 py-1 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">
                Active View
              </span>
            </div>

            {/* Interactive Preview */}
            <div className="glass rounded-xl overflow-hidden">
              <div className="grid grid-cols-2 divide-x divide-border-dim">
                {/* Code */}
                <div className="p-4">
                  <div className="text-[10px] text-slate-600 mb-3 uppercase tracking-wider">Code Execution</div>
                  <div className="space-y-2">
                    {activeConcept.content.preview.split('\n').filter(l => l.trim()).map((line, i) => (
                      <div key={i} className={`px-3 py-2 rounded-lg font-mono text-[11px] transition-all
                        ${i === 2 ? 'bg-neon-cyan/8 border border-neon-cyan/20 text-slate-300' : 'text-slate-500'}`}>
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Queue state */}
                <div className="p-4">
                  <div className="text-[10px] text-slate-600 mb-3 uppercase tracking-wider">Queue State</div>
                  {activeConcept.content.queues.microtask.length > 0 && (
                    <div className="mb-4">
                      <div className="text-[10px] text-neon-cyan mb-2">Microtask Queue</div>
                      <div className="space-y-1.5">
                        {activeConcept.content.queues.microtask.map((item, i) => (
                          <div key={i} className="px-3 py-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/20 text-[11px] font-mono text-neon-cyan flex items-center justify-between">
                            <span>{item}</span>
                            <span className="w-2 h-2 rounded-full bg-neon-cyan pulse-dot" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeConcept.content.queues.callStack.length > 0 && (
                    <div>
                      <div className="text-[10px] text-slate-500 mb-2">Call Stack</div>
                      <div className="space-y-1.5">
                        {activeConcept.content.queues.callStack.map((item, i) => (
                          <div key={i} className="px-3 py-2 rounded-lg bg-bg-card border border-border-dim text-[11px] font-mono text-slate-400">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Explanation text */}
            <div className="glass rounded-xl p-5">
              <p className="text-sm text-slate-400 leading-relaxed">
                {activeConcept.content.explanation.split(new RegExp(`(${activeConcept.content.highlights.join('|')})`)).map((part, i) =>
                  activeConcept.content.highlights.includes(part)
                    ? <strong key={i} className="text-neon-cyan font-semibold">{part}</strong>
                    : part
                )}
              </p>
            </div>

            {/* Key takeaways */}
            <div className="glass rounded-xl p-4">
              <div className="text-xs font-semibold text-slate-300 mb-3">Key Concepts</div>
              <div className="flex flex-wrap gap-2">
                {activeConcept.content.highlights.map(h => (
                  <span key={h} className="px-3 py-1 rounded-full text-[11px] bg-neon-cyan/8 text-neon-cyan border border-neon-cyan/20">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
