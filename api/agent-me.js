// Account state, plus preview-only tools to test expiry and start over.
import { LIVE, readSession, writeSession, clearSession, publicState, noStore } from './_agent/lib.js';

export default async function handler(req, res) {
  noStore(res);
  try {
    const s = readSession(req);
    if (req.method === 'GET') return res.status(200).json(publicState(s));
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (LIVE) return res.status(403).json({ error: 'Preview tools are off.' });
    const action = (req.body || {}).action;
    if (action === 'reset') { clearSession(res); return res.status(200).json(publicState(null)); }
    if (!s) return res.status(401).json({ error: 'Sign in first.' });
    if (action === 'expire') {
      const n = { ...s, accessUntil: Date.now() - 1000 };
      writeSession(res, n);
      return res.status(200).json(publicState(n));
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
