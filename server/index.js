const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// ─── Routes ────────────────────────────────────────────────

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', name: 'AbyssIDE API' });
});

// Get all example snippets
app.get('/api/examples', (req, res) => {
  // These mirror the client-side examples for API completeness
  res.json({
    examples: [
      { id: 'basic-call', title: 'Basic Function Call', category: 'Foundation' },
      { id: 'nested-calls', title: 'Nested Function Calls', category: 'Foundation' },
      { id: 'settimeout', title: 'setTimeout (Async)', category: 'Async' },
      { id: 'promise', title: 'Promise.resolve().then()', category: 'Async' },
      { id: 'combined', title: 'Event Loop — Full Example', category: 'Advanced' },
    ]
  });
});

// Save a simulation session (in-memory for MVP)
const sessions = [];
app.post('/api/sessions', (req, res) => {
  const { exampleId, steps, timestamp } = req.body;
  const session = { id: Date.now().toString(), exampleId, steps, timestamp: timestamp || new Date().toISOString() };
  sessions.push(session);
  res.json({ success: true, session });
});

app.get('/api/sessions', (req, res) => {
  res.json({ sessions: sessions.slice(-10) }); // last 10
});

// ─── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌊 AbyssIDE API running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
});
