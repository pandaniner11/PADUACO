// Serves a lesson only to signed-in agents with current access, with their watermark text.
import { readSession, hasAccess, noStore } from './_agent/lib.js';
import { LESSONS } from './_agent/lessons.js';

export default async function handler(req, res) {
  noStore(res);
  try {
    const s = readSession(req);
    if (!s) return res.status(401).json({ error: 'Sign in first.' });
    if (!hasAccess(s)) return res.status(402).json({ error: s.accessUntil ? 'Your access has ended. Renew for 6 more months to open lessons.' : 'Get access to open the lessons.' });
    const l = LESSONS[String(req.query.id || '')];
    if (!l) return res.status(404).json({ error: 'Lesson not found.' });
    const d = new Date().toISOString().slice(0, 10);
    return res.status(200).json({ ...l, watermark: `${s.name} · ${s.email} · ${d}` });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
