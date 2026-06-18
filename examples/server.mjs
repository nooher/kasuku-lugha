// Kasuku Lugha — HTTP mediator stub.
//
// Exposes the language primitives over plain JSON so NON-JS clients (Python,
// PHP, mobile native, gov systems) can call them. Pure functions, no state, no
// network out — safe to run anywhere. Run:  node examples/server.mjs
//
// Endpoints:
//   GET  /version
//   POST /phonemize       { "text": "karibu" }
//   POST /transliterate   { "text": "asante sana" }
//   POST /conjugate       { "verb": "soma", "tense": "present", "negative": false }
//   POST /score           { "target": "asante sana", "heard": "asante sana" }

import { createServer } from 'node:http';
import { Lugha } from '../dist/index.js';

const PORT = process.env.PORT || 8088;

const json = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};
const readBody = (req) => new Promise((resolve) => {
  let d = '';
  req.on('data', (c) => { d += c; });
  req.on('end', () => { try { resolve(d ? JSON.parse(d) : {}); } catch { resolve({}); } });
});

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/version') return json(res, 200, { name: '@laetoli/lugha', version: Lugha.version });
    if (req.method !== 'POST') return json(res, 404, { error: 'not found' });
    const b = await readBody(req);
    switch (req.url) {
      case '/phonemize':     return json(res, 200, Lugha.phonemize(String(b.text || '')));
      case '/transliterate': return json(res, 200, { text: Lugha.transliterate(String(b.text || '')) });
      case '/conjugate':     return json(res, 200, { rows: Lugha.conjugate(String(b.verb || ''), b.tense || 'present', !!b.negative) });
      case '/score':         return json(res, 200, Lugha.scoreReading(String(b.target || ''), String(b.heard || '')));
      default:               return json(res, 404, { error: 'unknown endpoint' });
    }
  } catch (e) {
    json(res, 500, { error: String(e?.message || e) });
  }
});

server.listen(PORT, () => console.log(`Kasuku Lugha mediator on http://localhost:${PORT}`));
