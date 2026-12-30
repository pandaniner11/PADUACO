// Final exam: random questions, server-side timer and scoring, limited tries, certificate on pass.
import crypto from 'crypto';
import { EXAM, sign, unsign, readSession, writeSession, hasAccess, issueCert, publicState, noStore } from './_agent/lib.js';
import { BANK } from './_agent/exam.js';

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export default async function handler(req, res) {
  noStore(res);
  try {
    const s = readSession(req);
    if (!s) return res.status(401).json({ error: 'Sign in first.' });
    if (!hasAccess(s)) return res.status(402).json({ error: s.accessUntil ? 'Your access has ended. Renew to take the exam.' : 'Get access to take the exam.' });
    const st = publicState(s).exam;

    if (req.method === 'GET') {
      if (s.cert && s.cert.expires > Date.now()) return res.status(403).json({ error: 'You already passed. Your certificate is ready.' });
      if (st.used >= EXAM.triesPerAccess) return res.status(403).json({ error: 'You have used all tries for this access period.' });
      if (st.nextTryAt && st.nextTryAt > Date.now()) return res.status(403).json({ error: 'Your next try opens later.', nextTryAt: st.nextTryAt });
      const picked = shuffle(BANK).slice(0, EXAM.questions).map(q => {
        const order = shuffle(q.a.map((_, i) => i));
        return { q, order };
      });
      const started = Date.now();
      const token = sign({ t: 'exam', email: s.email, started, items: picked.map(p => [p.q.id, p.order]) });
      return res.status(200).json({
        token, started, endsAt: started + EXAM.minutes * 6e4, minutes: EXAM.minutes, passPct: EXAM.passPct,
        questions: picked.map(p => ({ id: p.q.id, q: p.q.q, a: p.order.map(i => p.q.a[i]) })),
      });
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const t = unsign(b.token);
      if (!t || t.t !== 'exam' || t.email !== s.email) return res.status(400).json({ error: 'This exam session is not valid.' });
      if ((s.attempts || []).some(a => a.started === t.started)) return res.status(409).json({ error: 'This exam was already submitted.' });
      const late = Date.now() > t.started + (EXAM.minutes + 1) * 6e4; // one minute of grace for slow connections
      let right = 0;
      if (!late) {
        for (const [id, order] of t.items) {
          const q = BANK.find(x => x.id === id);
          const pick = Number((b.answers || {})[id]);
          if (q && Number.isInteger(pick) && order[pick] === q.c) right++;
        }
      }
      const score = Math.round((right / t.items.length) * 100);
      const passed = !late && score >= EXAM.passPct;
      const n = { ...s, attempts: [...(s.attempts || []), { at: Date.now(), started: t.started, score, passed }].slice(-10) };
      if (passed) n.cert = issueCert(n);
      writeSession(res, n);
      return res.status(200).json({ score, passed, late, right, total: t.items.length, state: publicState(n) });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
