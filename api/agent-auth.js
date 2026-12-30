// Sign-in with a 6-digit code. Preview: the code is shown on screen (no email service yet).
import { LIVE, makeCode, checkCode, cleanEmail, cleanName, readSession, writeSession, clearSession, publicState, noStore } from './_agent/lib.js';

export default async function handler(req, res) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {};
  try {
    if (b.action === 'start') {
      const email = cleanEmail(b.email);
      if (!email) return res.status(400).json({ error: 'Enter a valid email.' });
      if (LIVE) {
        // Live launch: send the code by email here (email service account needed). Never return it.
        return res.status(501).json({ error: 'Email sign-in is not set up yet.' });
      }
      return res.status(200).json({ ok: true, previewCode: makeCode(email) });
    }
    if (b.action === 'verify') {
      const email = cleanEmail(b.email), name = cleanName(b.name);
      if (!email || !name) return res.status(400).json({ error: 'Enter your full name and email.' });
      if (!checkCode(email, b.code)) return res.status(401).json({ error: 'That code is wrong or expired.' });
      const old = readSession(req);
      const s = old && old.email === email ? { ...old, name } : { email, name, accessUntil: 0, accessStart: 0, attempts: [], cert: null };
      writeSession(res, s);
      return res.status(200).json(publicState(s));
    }
    if (b.action === 'signout') {
      clearSession(res);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
