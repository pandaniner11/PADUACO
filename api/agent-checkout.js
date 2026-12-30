// One-time $10.99 payment for 6 months of access.
// With a Stripe TEST key (sk_test_...) in STRIPE_SECRET_KEY it uses Stripe Checkout in test mode.
// Without one, the preview grants access from a "test payment" button. Live keys are refused in this build.
import { PRICE_CENTS, ACCESS_MONTHS, readSession, writeSession, addMonths, publicState, noStore } from './_agent/lib.js';

const KEY = process.env.STRIPE_SECRET_KEY || '';
const stripeKey = KEY.startsWith('sk_test_') ? KEY : '';

async function stripe(path, method, form) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + stripeKey, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form ? new URLSearchParams(form).toString() : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || 'Stripe error');
  return j;
}

function grant(s) {
  const now = Date.now();
  const from = s.accessUntil && s.accessUntil > now ? s.accessUntil : now; // paying early adds 6 months to the end date
  return { ...s, accessStart: s.accessUntil > now ? s.accessStart : now, accessUntil: addMonths(from, ACCESS_MONTHS) };
}

export default async function handler(req, res) {
  noStore(res);
  try {
    const s = readSession(req);
    if (!s) return res.status(401).json({ error: 'Sign in first.' });
    const origin = 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);

    // Return from Stripe Checkout
    if (req.method === 'GET' && req.query.session_id) {
      if (!stripeKey) return res.redirect(302, '/learn');
      const cs = await stripe('checkout/sessions/' + encodeURIComponent(req.query.session_id), 'GET');
      const paidFor = cs.metadata && cs.metadata.email === s.email && cs.payment_status === 'paid' && cs.amount_total === PRICE_CENTS;
      const used = (s.paidSessions || []).includes(cs.id);
      if (paidFor && !used) writeSession(res, { ...grant(s), paidSessions: [...(s.paidSessions || []), cs.id].slice(-5) });
      return res.redirect(302, '/learn' + (paidFor ? '?paid=1' : '?paid=0'));
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    if (!stripeKey) {
      const n = grant(s);
      writeSession(res, n);
      return res.status(200).json({ ok: true, testPayment: true, state: publicState(n) });
    }
    const cs = await stripe('checkout/sessions', 'POST', {
      mode: 'payment',
      customer_email: s.email,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(PRICE_CENTS),
      'line_items[0][price_data][product_data][name]': 'Federal Benefits Agent Training: 6 months of access',
      'metadata[email]': s.email,
      success_url: origin + '/api/agent-checkout?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: origin + '/learn',
    });
    return res.status(200).json({ ok: true, url: cs.url });
  } catch (e) {
    return res.status(500).json({ error: 'Payment could not start.' });
  }
}
