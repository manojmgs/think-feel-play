// Verify a Stripe PaymentIntent server-side and (if succeeded) finalize entitlement in Firestore.
// Also writes an append-only server log file for redundancy when Firestore is unavailable.
//
// Expected env:
// - STRIPE_SECRET_KEY (or STRIPE_SECRET)
// - FIREBASE_SERVICE_ACCOUNT (JSON string)  [optional but recommended]
//
// Request (POST JSON):
// {
//   paymentIntentId: "pi_...",
//   userId: "<uid>",
//   sku: "premium_player_yearly" | "parent_admin_yearly" | "teacher_admin_yearly" | "college_admin_yearly" | ...,
//   role: "premiumPlayer" | "parentAdmin" | "teacherAdmin" | "collegeAdmin" (optional override)
// }

const Stripe = require('stripe');
const fs = require('fs');
const path = require('path');

let admin;

const json = (statusCode, body, extraHeaders = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    ...extraHeaders,
  },
  body: JSON.stringify(body),
});

const logToServerFile = async (eventName, payload) => {
  try {
    const line = JSON.stringify({ ts: new Date().toISOString(), event: eventName, ...payload }) + '\n';
    const dir = path.join('/tmp');
    const file = path.join(dir, 'payments.log');
    fs.appendFileSync(file, line, { encoding: 'utf8' });
  } catch (e) {
    console.warn('[verify-payment-intent] failed to write server log', e);
  }
};

function initAdmin() {
  try {
    admin = admin || require('firebase-admin');
    if (admin.apps.length) return true;

    const raw = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) return false;

    const serviceAccount = JSON.parse(raw);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    return true;
  } catch (e) {
    console.error('[verify-payment-intent] initAdmin failed', e);
    return false;
  }
}

function computeExpiry(interval) {
  const end = new Date();
  if (interval === 'month') end.setMonth(end.getMonth() + 1);
  else if (interval === 'year') end.setFullYear(end.getFullYear() + 1);
  else end.setFullYear(end.getFullYear() + 1);
  return end;
}

function tierFromSkuOrRole(sku, role) {
  if (role) return role;
  const s = String(sku || '').toLowerCase();
  if (s.includes('parent')) return 'parentAdmin';
  if (s.includes('teacher')) return 'teacherAdmin';
  if (s.includes('college')) return 'collegeAdmin';
  return 'premiumPlayer';
}

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') return json(200, { ok: true });
  if (event.httpMethod !== 'POST') return json(405, { ok: false, error: 'Method not allowed' });

  const stripeSecret = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET || process.env.STRIPE_SECRET_API_KEY;
  if (!stripeSecret) return json(500, { ok: false, error: 'Stripe not configured (missing STRIPE_SECRET_KEY)' });

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON body' });
  }

  const paymentIntentId = payload.paymentIntentId || payload.payment_intent || payload.id;
  const userId = payload.userId || payload.uid;
  const sku = payload.sku || 'premium_player_yearly';
  const role = payload.role;

  if (!paymentIntentId) return json(400, { ok: false, error: 'Missing paymentIntentId' });
  if (!userId) return json(400, { ok: false, error: 'Missing userId' });

  const stripe = new Stripe(stripeSecret);

  try {
    await logToServerFile('verify.request', { userId, sku, paymentIntentId });

    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    const status = pi.status;

    await logToServerFile('verify.pi_retrieved', { userId, sku, paymentIntentId, status });

    if (status !== 'succeeded') {
      return json(200, { ok: true, finalized: false, status });
    }

    const adminReady = initAdmin();
    if (!adminReady) {
      // Stripe says succeeded, but we couldn't initialize Firebase admin.
      // Still return succeeded so the client can show "paid" and retry verification later.
      await logToServerFile('verify.firebase_admin_missing', { userId, sku, paymentIntentId });
      return json(200, { ok: true, finalized: false, status: 'succeeded' });
    }

    const db = admin.firestore();

    // Optional pricing doc controls expiry interval.
    let interval = 'year';
    try {
      const pricingSnap = await db.collection('pricing').doc(String(sku)).get();
      const pricing = pricingSnap.exists ? pricingSnap.data() : null;
      const configured = pricing && pricing.default && pricing.default.interval;
      if (configured) interval = configured;
    } catch (e) {
      await logToServerFile('verify.pricing_fetch_failed', { userId, sku, paymentIntentId, error: String(e) });
    }

    const tier = tierFromSkuOrRole(sku, role);
    const expiresAt = computeExpiry(interval);

    const subscriptionData = {
      userId,
      sku,
      tier,
      status: 'active',
      stripePaymentIntentId: pi.id,
      stripeCustomerId: pi.customer || null,
      amount: (pi.amount_received || pi.amount || 0) / 100,
      currency: pi.currency || null,
      paymentMethod: 'stripe',
      startedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await db.collection('subscriptions').doc(String(userId)).set(subscriptionData, { merge: true });

    // Immutable payment log (best-effort, but we want it)
    try {
      await db.collection('payment_logs').doc(`${userId}_${Date.now()}`).set({
        userId,
        sku,
        tier,
        provider: 'stripe',
        status: 'succeeded',
        stripePaymentIntentId: pi.id,
        amount: subscriptionData.amount,
        currency: subscriptionData.currency,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        meta: { path: 'verify-payment-intent' }
      });
    } catch (e) {
      await logToServerFile('verify.firestore_payment_log_failed', { userId, sku, paymentIntentId, error: String(e) });
    }

    await logToServerFile('verify.finalized', { userId, sku, tier, paymentIntentId: pi.id });

    return json(200, { ok: true, finalized: true, status: 'succeeded', tier });
  } catch (e) {
    await logToServerFile('verify.error', { userId, sku, paymentIntentId, error: String(e) });
    console.error('[verify-payment-intent] error', e);
    return json(500, { ok: false, error: 'Server error', detail: String(e && e.message ? e.message : e) });
  }
};

