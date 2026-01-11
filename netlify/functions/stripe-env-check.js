// Diagnostic Netlify Function for Stripe config sanity (safe: doesn't reveal secrets)

const json = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
  body: JSON.stringify(body),
});

exports.handler = async function (event) {
  try {
    const secret =
      process.env.STRIPE_SECRET_KEY ||
      process.env.STRIPE_SECRET ||
      process.env.STRIPE_SECRET_API_KEY;

    const publishable = process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY;

    return json(200, {
      ok: true,
      hasStripeSecretKey: !!secret,
      stripeSecretKeyPrefix: secret ? secret.slice(0, 8) : null,
      hasPublishableKeyOnServerEnv: !!publishable,
      publishableKeyPrefix: publishable ? publishable.slice(0, 8) : null,
      nodeVersion: process.version,
    });
  } catch (e) {
    return json(500, { ok: false, error: String(e) });
  }
};

