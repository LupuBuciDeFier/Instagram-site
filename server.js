const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Sesiuni păstrate doar în memorie (dispar la restart)
const sessions = new Map();

app.post('/api/login', (req, res) => {
  const { sessionId } = req.body || {};
  if (!sessionId || String(sessionId).trim().length < 6) {
    return res.status(400).json({ ok: false, error: 'Session ID invalid.' });
  }

  const token = crypto.randomBytes(16).toString('hex');
  const fingerprint = crypto
    .createHash('sha256')
    .update(String(sessionId))
    .digest('hex')
    .slice(0, 8);

  sessions.set(token, {
    createdAt: Date.now(),
    groupName: null,
    fingerprint
  });

  res.json({ ok: true, token, fingerprint });
});

app.post('/api/group', (req, res) => {
  const auth = req.headers['x-panel-token'];
  const { groupName } = req.body || {};

  if (!auth || !sessions.has(auth)) {
    return res.status(401).json({ ok: false, error: 'Neautentificat.' });
  }
  if (!groupName || !String(groupName).trim()) {
    return res.status(400).json({ ok: false, error: 'Introdu numele grupului.' });
  }

  const session = sessions.get(auth);
  session.groupName = String(groupName).trim();

  res.json({ ok: true, groupName: session.groupName });
});

app.listen(PORT, () => {
  console.log(`Panel pornit pe http://localhost:${PORT}`);
});
