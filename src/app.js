// Express app. The database model and status check are passed in, so tests can
// use a fake in-memory model and do not need a real MongoDB.
const express = require('express');

// Stop user text from being treated as HTML (prevents script injection).
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function createApp({ Note, isDbConnected }) {
  const app = express();
  app.use(express.json());

  // Home page: lists the notes and has a form to add one.
  app.get('/', async (req, res) => {
    const notes = await Note.find();
    const items = notes.map((n) => `<li>${escapeHtml(n.text)} <button data-id="${escapeHtml(n._id)}">Delete</button></li>`).join('');
    res.send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Notes App</title>
<style>body{font-family:sans-serif;max-width:640px;margin:40px auto}li{margin:8px 0}</style></head>
<body>
  <h1>Notes App</h1>
  <p>Node.js + Express + MongoDB | Sharon Mathew | 2547247</p>
  <form id="f"><input id="t" maxlength="200" placeholder="Write a note" required> <button>Add</button></form>
  <ul>${items || '<li>No notes yet</li>'}</ul>
  <script>
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      await fetch('/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: document.getElementById('t').value }) });
      location.reload();
    };
    document.querySelectorAll('button[data-id]').forEach((b) => {
      b.onclick = async () => {
        await fetch('/notes/' + b.dataset.id, { method: 'DELETE' });
        location.reload();
      };
    });
  </script>
</body></html>`);
  });

  // List all notes as JSON.
  app.get('/notes', async (req, res) => res.json(await Note.find()));

  // Create a note. Text must be 1 to 200 characters.
  app.post('/notes', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 200) {
      return res.status(400).json({ error: 'text must be 1 to 200 characters' });
    }
    res.status(201).json(await Note.create({ text }));
  });

  // Delete one note. A MongoDB id is always 24 hex characters.
  app.delete('/notes/:id', async (req, res) => {
    if (!/^[0-9a-f]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ error: 'invalid note id' });
    }
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'note not found' });
    res.status(204).end();
  });

  // Health check: 200 when the database is connected, otherwise 503.
  app.get('/health', (req, res) => {
    const ok = isDbConnected();
    res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'error', db: ok ? 'connected' : 'disconnected' });
  });

  return app;
}

module.exports = { createApp };
