// Minimal Netlify function to expose the Stripe publishable key at runtime.
// This is safe: publishable keys (pk_test_ / pk_live_) are meant for client-side use.
// Returns JSON: { ok: true, publishableKey: 'pk_test_...' }

const json = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
  body: JSON.stringify(body),
});

// TEMPORARY FALLBACK: use a hardcoded publishable key when runtime env isn't available.
// You said you'll fix it later — this fallback will allow the client to initialize.
// NOTE: Do NOT hardcode your secret key here. Only the publishable key (pk_...) is safe.
const FALLBACK_PUBLISHABLE_KEY = 'pk_live_51So2Em9qrmo5WtYoCnyDsdEwv1k1S6d4VJwgjV8msqZFqyF8MIzvTl5DgXOY7Q3WUmsr5BsUdBCeYiMz2g7EEMxd00iEuexfQS';

exports.handler = async function (event) {
  try {
    const key = process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY || FALLBACK_PUBLISHABLE_KEY;

    if (!key) {
      return json(404, { ok: false, error: 'Publishable key not configured on server' });
    }

    // Return the key (safe for client-side). We also return a small prefix for diagnostics.
    return json(200, {
      ok: true,
      publishableKey: key,
      publishableKeyPrefix: key ? `${key.slice(0, 8)}...${key.slice(-4)}` : null,
    });
  } catch (e) {
    return json(500, { ok: false, error: String(e) });
  }
};
