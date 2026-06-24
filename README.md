<div align="center">

# AbyssIDE
### Low-Level JavaScript Runtime Simulator

An interactive, educational web application that visually simulates the internal execution model of JavaScript — including the Call Stack, Heap Memory, Event Loop, Microtask Queue, and Callback Queue — in real time.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Installation and Setup](#installation-and-setup)
- [Usage Guide](#usage-guide)
- [Screenshots](#screenshots)
- [Learning Outcomes](#learning-outcomes)
- [Future Improvements](#future-improvements)
- [License](#license)

---

## About the Project

AbyssIDE is a browser-based educational simulator designed to make the JavaScript runtime model observable and understandable. JavaScript's single-threaded, event-driven execution model — involving the Call Stack, Heap, Microtask Queue, Callback Queue, and Event Loop — is one of the most misunderstood aspects of the language, particularly for students learning asynchronous programming.

This project addresses that gap by allowing users to write JavaScript code, parse it through a custom lightweight engine, and watch every execution step unfold in real time. At the end of each simulation, a structured Execution Report is generated automatically, covering call stack behavior, heap memory analysis, queue ordering, event loop phases, data structure mappings, and key learning takeaways.

**This project is built as an educational tool for students, developers, and educators.**

---

## Features

### Core Simulation
- **Call Stack Visualization** — Animated frame cards showing LIFO structure, stack depth, and per-frame status (Executing / Waiting / Returning)
- **Heap Memory Visualization** — Type-aware object cards with simulated memory addresses, usage bar, and GC activity indicator
- **Event Loop Simulation** — Live status label showing current engine phase (Idle / Executing / Draining Microtasks / Dispatching Callback / Complete)
- **Microtask Queue** — High-priority queue for Promise callbacks, correctly drained before any macrotask
- **Callback Queue** — FIFO macrotask queue for setTimeout and setInterval callbacks
- **Console Output Panel** — Timestamped log output with syntax highlighting

### Execution Engine
- **Custom Code Parser** — Supports `console.log`, function declarations, function calls, `setTimeout`, and `Promise.resolve().then()`
- **Dynamic Execution Engine** — Generates simulation steps from user-written code at runtime
- **Correct Event Loop Ordering** — Microtasks drained after every macrotask (including Promises scheduled inside setTimeout callbacks)
- **Step-by-Step Playback** — Manual step-forward or auto-play with adjustable speed

### Views
- **Live View** — Real-time visualization of all runtime components during execution
- **Execution Trace** — Complete step-by-step table log with per-step call stack and queue snapshots
- **Report View** — Auto-generated 8-section educational document upon execution completion

### Report Generation
- Execution Summary (type, total steps, console output)
- Call Stack Analysis (max depth, call sequence, LIFO explanation)
- Heap Memory Report (allocations, GC count, data structure note)
- Queue Behavior Analysis (microtask vs macrotask priority explanation)
- Event Loop Phase Timeline
- Data Structure Mapping (Stack, Queue, Priority Queue, Heap, State Machine)
- Real-World Impact Scenario Cards
- Key Learning Takeaways

### UI and Accessibility
- **Dark Mode** — Premium dark theme with neon color accents
- **Light Mode** — Clean, high-contrast white theme suitable for classroom projection
- Theme toggle via Sun / Moon button in the header

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 + Vite |
| Styling | Tailwind CSS 3 with custom CSS properties |
| Animation | Framer Motion |
| State Management | Zustand |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Runtime Engine | Custom JavaScript (no external parser) |
| Font | Inter + JetBrains Mono (Google Fonts) |

---

## Folder Structure

```
ayu(IP PROJECT)/
├── client/                         # Frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/             # UI components
│   │   │   ├── CallStackPanel.jsx  # Stack frame visualization
│   │   │   ├── CodeEditor.jsx      # Code input with edit/view toggle
│   │   │   ├── ConsolePanel.jsx    # Simulation console output
│   │   │   ├── EventLoopPanel.jsx  # Event loop status + queues
│   │   │   ├── ExecutionTrace.jsx  # Step-by-step trace table
│   │   │   ├── Header.jsx          # App header with theme toggle
│   │   │   ├── HeapPanel.jsx       # Heap memory visualization
│   │   │   ├── ReportView.jsx      # Auto-generated report document
│   │   │   └── Sidebar.jsx         # Navigation sidebar
│   │   ├── engine/                 # Custom runtime engine
│   │   │   ├── examples.js         # Preloaded simulation examples
│   │   │   ├── parser.js           # Code → AST parser
│   │   │   ├── reportGenerator.js  # Steps → report object
│   │   │   └── runtime.js          # AST → simulation steps + state machine
│   │   ├── pages/                  # Page-level components
│   │   │   ├── EventLoopPage.jsx
│   │   │   ├── HeapExplorerPage.jsx
│   │   │   ├── LearningHubPage.jsx
│   │   │   └── SimulatorPage.jsx   # Main simulator (3-view layout)
│   │   ├── store/
│   │   │   └── simulatorStore.js   # Zustand global state
│   │   ├── App.jsx
│   │   ├── index.css               # Global styles + light/dark themes
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                         # Backend application
│   ├── routes/
│   ├── models/
│   ├── controllers/
│   ├── .env
│   └── index.js
│
└── README.md
```

---

## Installation and Setup

### Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- MongoDB (local or Atlas cloud instance)

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/RajRai77/abyssIDE.git
cd abyssIDE
```

---

### Step 2 — Setup and Run the Frontend

```bash
cd client
npm install
npm run dev
```

The frontend development server will start at:
```
http://localhost:5173
```

---

### Step 3 — Setup and Run the Backend

Open a new terminal:

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/abyssIDE
```

Start the server:

```bash
npm start
```

The backend API will be available at:
```
http://localhost:5000
```

---

## Usage Guide

### Running a Preloaded Example

1. Open the application at `http://localhost:5173`.
2. Click the dropdown menu in the Code Editor panel (top of center column).
3. Select any example (e.g., "Event Loop — Full Example" or "setTimeout (Async)").
4. Click the green **Run** button in the playback bar.
5. Watch the Call Stack, Event Loop, and Queue panels update in real time.

### Running Custom Code

1. Click the **Edit** button in the Code Editor header.
2. Clear the existing code and enter your own JavaScript.
   Supported patterns:
   ```javascript
   console.log('message');
   function name() { ... }
   name();
   setTimeout(() => { ... }, delay);
   Promise.resolve().then(() => { ... });
   ```
3. Click **View** to exit edit mode.
4. Click **Run**.

### Stepping Through Execution

- Click **Step** to advance one simulation step at a time.
- Adjust the speed slider (200ms to 2000ms per step) for slower or faster playback.
- Click **Pause** to pause auto-play at any point.
- Click **Reset** to return to the initial state.

### Viewing the Execution Trace

- Click the **Execution Trace** tab in the view toggle bar.
- View the complete step-by-step table showing each action, call stack snapshot, queue state, and console output at every step.

### Viewing the Report

- After execution completes, a **View Report** button appears in the playback bar.
- Click it to navigate to the Report View.
- The report is organized into collapsible sections covering call stack analysis, heap memory, queue behavior, event loop phases, data structure mapping, real-world scenarios, and learning takeaways.
- Alternatively, click **Execution Trace** > **Report** tabs at any time.

### Switching Themes

- Click the **Sun** icon (Light Mode) or **Moon** icon (Dark Mode) button in the top-right of the header to toggle between themes.

---

## Screenshots

### Simulator — Live View (Dark Mode)
> [![alt text](image.png): Live View with Call Stack, Event Loop, and Queue panels active during simulation]

### Event Loop — Microtask Drain Phase
> [![alt text](image-2.png): Event Loop panel showing DRAINING status with microtask queue populated]

### Execution Trace — Step Log Table
> [![alt text](image-3.png): Execution Trace tab showing complete step-by-step table with stack and queue snapshots]

### Report View — Execution Report
> [![alt text](image-4.png): Report View showing Execution Summary, DS Mapping, and Scenario Cards]

### Light Mode — Classroom Presentation Theme
> [![alt text](image-1.png): Full simulator UI in light mode with white background and readable dark text]

---

## Learning Outcomes

After using this simulator, users gain understanding of the following concepts:

### JavaScript Runtime Model
- The Call Stack is a **Stack (LIFO)** data structure. Functions are pushed on call and popped on return.
- The Heap is an unstructured memory region for reference types. Garbage collection removes unreachable objects.
- The Event Loop is a scheduler that coordinates synchronous and asynchronous execution.

### Asynchronous Behavior
- `setTimeout` callbacks are **macrotasks** — they execute after the call stack clears and all microtasks are drained.
- `Promise.then()` callbacks are **microtasks** — they have higher priority than macrotasks.
- Microtasks scheduled during a macrotask are drained before the next macrotask begins.

### Data Structures in Practice
| Runtime Component | Data Structure |
|---|---|
| Call Stack | Stack (LIFO) |
| Callback Queue | Queue (FIFO) |
| Microtask Queue | Priority Queue |
| Heap Memory | Hash Map / Object Store |
| Event Loop | State Machine / Scheduler |
| Execution Context | Record / Frame |

---

## Future Improvements

The following enhancements are planned for future versions:

1. **Full JavaScript Parser** — Integration of Acorn or Babel to support loops, classes, async/await, destructuring, and other syntax not currently handled by the lightweight pattern-matching parser.

2. **AI-Powered Step Explanation** — Integration of the Gemini API to generate natural language explanations for each simulation step, adapted to the user's experience level.

3. **PDF Report Export** — A button to export the generated Execution Report as a formatted PDF or Word document for academic submission.

4. **Performance Profiler** — A visual profiling panel that charts execution time, heap memory growth, and event loop latency over the course of a simulation.

5. **Breakpoint Debugger** — The ability to set breakpoints on code lines and pause execution at specific points to inspect the live state of all runtime structures.

6. **Collaborative Classroom Mode** — A shared session feature that allows a teacher and multiple students to observe and interact with the same live simulation simultaneously.

7. **Node.js Runtime Mode** — Extension of the simulation to model server-side Node.js execution contexts, including the libuv event loop phases.

---

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2026 [Raj Rai, Ayush Sahu, Pratyush]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">
Built with purpose for learning. Made to make JavaScript runtime visible.
</div>
