const http = require('http');

const PORT = Number(process.env.PORT || 4000);
const SECRET = (process.env.BOT_BRIDGE_SECRET || '').trim();

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Body too large'));
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

// TODO: Inlocuieste cu apelul real catre worker-ul tau de Instagram
async function fetchThreadsFromInstagram(sessionId) {
  if (!sessionId || String(sessionId).trim().length < 6) {
    throw new Error('Session ID invalid.');
  }
  // Exemplu de structura asteptata de panel:
  // return [{ id: 'thread_123', title: 'Squad Principal' }];
  return [];
}

// TODO: Inlocuieste cu trimiterea reala in thread-ul selectat
async function sendMessageToInstagram({ sessionId, threadId, groupName, text }) {
  if (!sessionId || String(sessionId).trim().length < 6) {
    throw new Error('Lipseste Session ID.');
  }
  if (!threadId && !groupName) {
    throw new Error('Lipseste grupul selectat.');
  }
  if (!text || !String(text).trim()) {
    throw new Error('Mesaj gol.');
  }
  return { ok: true };
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });

  if (SECRET && req.headers['x-bridge-secret'] !== SECRET) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  try {
    const body = JSON.parse((await readBody(req)) || '{}');

    if (url.pathname === '/threads') {
      const threads = await fetchThreadsFromInstagram(body.sessionId);
      return sendJson(res, 200, { ok: true, threads });
    }

    if (url.pathname === '/send') {
      const result = await sendMessageToInstagram(body);
      return sendJson(res, 200, { ok: true, ...result });
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message || 'Bridge error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Bridge pornit pe http://0.0.0.0:${PORT}`);
});
