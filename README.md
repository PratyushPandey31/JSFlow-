<div align="center">

# 🌊 JSFlow
### **Interactive Low-Level JavaScript Runtime Simulator**

🚀 **Live Demo: [https://abyss-ide-simulator.vercel.app](https://abyss-ide-simulator.vercel.app)**

A high-fidelity, educational web application designed to demystify the internal execution model of JavaScript. JSFlow visualizes the Call Stack, Heap Memory, Event Loop, Microtask Queue, and Callback Queue in real-time, helping developers and students master asynchronous JavaScript execution.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?logo=vercel)](https://abyss-ide-simulator.vercel.app)

</div>

---

## 📖 Table of Contents

- [About the Project](#about-the-project)
- [Interactive Features & Deep-Dive Explanations](#interactive-features--deep-dive-explanations)
- [How the Custom Simulation Engine Works](#how-the-custom-simulation-engine-works)
- [Tech Stack](#tech-stack)
- [Project Directory Structure](#project-directory-structure)
- [Local Setup and Run Guide](#local-setup-and-run-guide)
- [Deployment Instructions](#deployment-instructions)
- [License & Credits](#license--credits)

---

## 🔍 About the Project

JavaScript's single-threaded nature, combined with its asynchronous capabilities, is one of the most common sources of confusion for developers. Concepts like **The Event Loop**, **Microtask Queue (Promises)**, and **Callback Queue (setTimeout)** are often treated as black boxes.

**JSFlow** turns these abstract concepts into an interactive, step-by-step visual sandbox. You can write custom JavaScript code, run it through our built-in simulation parser, and watch how each line interacts with the runtime environment. Upon completion, JSFlow generates a comprehensive **Execution Report** analyzing your code's performance and takeaways.

---

## ⚡ Interactive Features & Deep-Dive Explanations

### 1. Call Stack Panel (LIFO)
* **What it simulates**: The Last-In, First-Out (LIFO) stack mechanism that tracks the execution context of active functions.
* **Key Visuals**: Animated cards representing Stack Frames.
* **States Represented**:
  * `Executing` (Active frame currently on top of the stack)
  * `Waiting` (Paused frame waiting for sub-routines to finish)
  * `Returning` (Frame popping off the stack while returning a value)

### 2. Event Loop visualizer
* **What it simulates**: The core scheduler checking if the Call Stack is empty to decide when to push callbacks from the queues into the stack.
* **Key Visuals**: A circular active dial highlighting different phases:
  * `Idle` — Waiting for task inputs.
  * `Executing Synchronous` — Working through main script execution.
  * `Draining Microtasks` — Running Promise callbacks (`.then()`).
  * `Dispatching Macrotasks` — Running timer callbacks (`setTimeout`).

### 3. Heap Memory Panel
* **What it simulates**: Unstructured memory allocator for objects, function references, and variables.
* **Key Visuals**: Type-labeled visual blocks showing simulated memory addresses (e.g., `0x7b2f`).
* **Garbage Collector Indicator**: Visual trigger flash showing when reference variables are deallocated and cleaned from memory.

### 4. Dual Asynchronous Queues
JSFlow demonstrates the precise priority difference between the two runtime queues:
* **Microtask Queue (High Priority)**: Dedicated to Promise resolution callbacks (`.then()`). Drained immediately after the call stack empties, before any macrotask is allowed to run.
* **Callback/Macrotask Queue (Low Priority)**: Dedicated to timer loops (`setTimeout`, `setInterval`). Only executed once the stack is completely empty and the entire Microtask queue has been cleared.

### 5. Playback Controller
* **Manual Step-Forward**: Pause the execution and inspect the exact state of stack and queues step-by-step.
* **Auto-Play Speed Slider**: Speed up or slow down the step-by-step animations (between 200ms to 2000ms per step) for easy classroom projections or debugging.

---

## 🛠 How the Custom Simulation Engine Works

Instead of running code directly in the browser where execution is too fast to observe, JSFlow parses the code using a custom **AST (Abstract Syntax Tree) Parser** and a **Runtime Simulator**:

```
[ User Javascript Code ]
          │
          ▼
   [ AST Parser ]  ───► Outputs Syntax Tokens and Structure
          │
          ▼
 [ Runtime Simulator ] ───► Generates Visual Simulation Steps
          │
          ▼
   [ Zustand Store ]  ───► Drives Framer-Motion Animations in UI
```

### Supported Syntax Syntax Rules:
1. `console.log('message')` — Logs outputs straight to the custom terminal console.
2. `function name() { ... }` — Registers a function context on the Heap.
3. `setTimeout(() => { ... }, delay)` — Registers a macrotask timer.
4. `Promise.resolve().then(() => { ... })` — Registers a high-priority microtask.

---

## 💻 Tech Stack

| Component | Technology |
|---|---|
| **Frontend Framework** | React 19 + Vite 6 |
| **Animation Engine** | Framer Motion (for fluid, smooth transitions) |
| **State Management** | Zustand (for lightweight, centralized state) |
| **Styling** | Tailwind CSS 3 (Dark Mode + Neon theme) |
| **Backend API** | Node.js + Express |
| **Icons & Font** | Lucide React + JetBrains Mono |

---

## 📂 Project Directory Structure

```
JSFlow/
├── client/                     # React Frontend App
│   ├── src/
│   │   ├── components/         # UI Panels (CallStack, EventLoop, Heap, Report)
│   │   ├── engine/             # Custom AST Parser & Simulator
│   │   ├── pages/              # Main dashboard layouts
│   │   └── store/              # Zustand global state config
│   └── package.json
│
├── server/                     # Express Backend API
│   ├── index.js                # Server entry point & Static Serving
│   └── package.json
│
├── package.json                # Root package manager (build & start scripts)
├── render.yaml                 # Render Blueprint deployment config
└── README.md                   # Project Documentation
```

---

## 🚀 Local Setup and Run Guide

### Prerequisites
* **Node.js** v18 or higher installed on your machine.
* **npm** v9 or higher.

### Step 1: Clone the repository
```bash
git clone https://github.com/PratyushPandey31/JSFlow-.git
cd JSFlow-
```

### Step 2: Install dependencies and build client
Run the following monorepo script in the root directory. This will install dependencies for both `client` and `server` and compile the frontend:
```bash
npm run build
```

### Step 3: Run the project
Start the Express server which serves the API and the React frontend statically:
```bash
npm start
```
Open your browser and navigate to:
👉 **`http://localhost:5000`**

---

## ☁️ Deployment Instructions

### 1. Vercel (Frontend Only)
You can deploy the client independently using Vercel CLI:
```bash
cd client
npx vercel --prod
```

### 2. Render (Unified Full-Stack App)
This repository includes a `render.yaml` configuration. 
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** > **Blueprint**.
3. Link this repository. Render will automatically parse `render.yaml` and set up the build commands and ports.

---

## 📄 License & Credits

This project is licensed under the MIT License.

Created & Modernized by **Pratyush Pandey** (in collaboration with Raj Rai and Ayush Sahu).
