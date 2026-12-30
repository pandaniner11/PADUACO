// Shared helpers for the agent training area (preview build).
// Preview mode keeps everything in a signed cookie, so it needs no database.
// A live launch replaces the cookie state with a database (see PREVIEW notes in the PR).
import crypto from 'crypto';

export const PRICE_CENTS = 1099;            // $10.99 one time (owner's price)
export const ACCESS_MONTHS = 6;             // access length after payment
export const CERT_YEARS = 2;                // certificate valid for 2 years
export const EXAM = { questions: 10, minutes: 20, passPct: 80, triesPerAccess: 3, retryHours: 24 }; // preview sizes; planned: 50 of ~250, 90 min

export const LIVE = process.env.AGENT_LIVE === '1';
const SECRET = process.env.AGENT_SECRET || (LIVE ? '' : 'preview-only-secret-not-for-production');

function key() {
  if (!SECRET) throw new Error('AGENT_SECRET is not set');
  return SECRET;
}
const b64 = s => Buffer.from(s).toString('base64url');
const unb64 = s => Buffer.from(s, 'base64url').toString('utf8');

export function sign(obj) {
  const body = b64(JSON.stringify(obj));
  const mac = crypto.createHmac('sha256', key()).update(body).digest('base64url');
  return body + '.' + mac;
}
export function unsign(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const want = crypto.createHmac('sha256', key()).update(body).digest('base64url');
  const a = Buffer.from(mac || ''), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { return JSON.parse(unb64(body)); } catch { return null; }
}

// Sign-in codes: 6 digits from an HMAC of the email and a 10-minute window (no storage needed).
function codeFor(email, win) {
  const h = crypto.createHmac('sha256', key()).update('code|' + email + '|' + win).digest();
  return String(h.readUInt32BE(0) % 1000000).padStart(6, '0');
}
export function makeCode(email) { return codeFor(email, Math.floor(Date.now() / 6e5)); }
export function checkCode(email, code) {
  const w = Math.floor(Date.now() / 6e5);
  return [w, w - 1].some(x => codeFor(email, x) === String(code).trim());
}

export function cleanEmail(e) {
  e = String(e || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length < 200 ? e : '';
}
export function cleanName(n) {
  return String(n || '').replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

const COOKIE = 'pc_agent';
export function readSession(req) {
  const raw = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  if (!raw) return null;
  return unsign(decodeURIComponent(raw.slice(COOKIE.length + 1)));
}
export function writeSession(res, s) {
  const v = encodeURIComponent(sign(s));
  res.setHeader('Set-Cookie', `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 400}`);
}
export function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

export function addMonths(t, m) { const d = new Date(t); d.setMonth(d.getMonth() + m); return d.getTime(); }
export function hasAccess(s) { return !!(s && s.accessUntil && s.accessUntil > Date.now()); }

export function noStore(res) { res.setHeader('Cache-Control', 'no-store'); }

// Certificate: a signed record, so the verify page can check it without a database.
export function issueCert(s) {
  const issued = Date.now();
  const id = 'PC-' + crypto.randomBytes(4).toString('hex').toUpperCase().replace(/(.{4})/, '$1-');
  const cert = { id, name: s.name, issued, expires: addMonths(issued, CERT_YEARS * 12), course: 'Federal Benefits Agent Training' };
  return { ...cert, token: sign({ t: 'cert', ...cert }) };
}

export function publicState(s) {
  if (!s) return { signedIn: false, preview: !LIVE };
  const now = Date.now();
  const tries = (s.attempts || []).filter(a => a.at >= (s.accessStart || 0));
  const last = tries[tries.length - 1];
  return {
    signedIn: true, preview: !LIVE, name: s.name, email: s.email,
    access: hasAccess(s), accessUntil: s.accessUntil || null,
    priceCents: PRICE_CENTS, accessMonths: ACCESS_MONTHS,
    exam: {
      ...EXAM, used: tries.length,
      nextTryAt: last && !last.passed ? last.at + EXAM.retryHours * 36e5 : null,
      lastScore: last ? last.score : null,
    },
    cert: s.cert ? { id: s.cert.id, name: s.cert.name, issued: s.cert.issued, expires: s.cert.expires, token: s.cert.token, valid: s.cert.expires > now } : null,
  };
}
