const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const json = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  },
  body: JSON.stringify(body)
});

function initAdmin() {
  if (admin.apps.length) return true;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return false;
  const serviceAccount = JSON.parse(raw);
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  return true;
}

function appendServerLog(eventName, payload) {
  try {
    const line = JSON.stringify({ ts: new Date().toISOString(), event: eventName, ...payload }) + '\n';
    fs.appendFileSync(path.join('/tmp', 'manual_payments.log'), line, { encoding: 'utf8' });
  } catch (e) {
    console.warn('[record-manual-payment] failed to write server log', e);
  }
}

// Minimal Netlify Function to receive manual payment reporting (mock)
exports.handler = async function (event) {
  try {
    if (event.httpMethod === 'OPTIONS') return json(200, { ok: true });
    if (event.httpMethod !== 'POST') {
      return json(405, { error: 'Method not allowed' });
    }

    const payload = JSON.parse(event.body || '{}');
    console.log('[record-manual-payment] Received payload:', payload);

    appendServerLog('manual_payment.reported', payload);

    // Best-effort: persist to Firestore for centralized viewing.
    const firestoreOk = initAdmin();
    if (firestoreOk) {
      try {
        const db = admin.firestore();
        await db.collection('manual_payment_reports').doc(`${payload.userRef || payload.userId || 'unknown'}_${Date.now()}`).set({
          ...payload,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          source: 'netlify-function'
        });
      } catch (e) {
        console.warn('[record-manual-payment] Firestore write failed', e);
        appendServerLog('manual_payment.firestore_failed', { error: String(e), payload });
      }
    } else {
      appendServerLog('manual_payment.firestore_admin_missing', payload);
    }

    return json(200, { success: true });
  } catch (error) {
    console.error('record-manual-payment error', error);
    appendServerLog('manual_payment.error', { error: String(error) });
    return json(500, { error: String(error) });
  }
};
