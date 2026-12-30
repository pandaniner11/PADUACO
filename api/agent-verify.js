// Public certificate check. Preview: the certificate link carries a signed record.
// Live: look the certificate ID up in the database instead.
import { unsign, noStore } from './_agent/lib.js';

export default async function handler(req, res) {
  noStore(res);
  try {
    const c = unsign(String(req.query.c || ''));
    if (!c || c.t !== 'cert') return res.status(404).json({ found: false });
    return res.status(200).json({ found: true, id: c.id, name: c.name, course: c.course, issued: c.issued, expires: c.expires, valid: c.expires > Date.now() });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
