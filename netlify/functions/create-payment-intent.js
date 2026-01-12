// Minimal Netlify Function to create a payment intent (mock or real if Stripe secret provided)
//
// Expected env:
// - STRIPE_SECRET_KEY (recommended) or STRIPE_SECRET (legacy)
//
// Returns: { clientSecret }

const json = (statusCode, body, extraHeaders = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    // Allow same-origin + Netlify dev. In prod, origins are same-site.
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    ...extraHeaders,
  },
  body: JSON.stringify(body),
});

exports.handler = async function (event) {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return json(200, { ok: true });
    }

    if (event.httpMethod !== 'POST') {
      return json(405, { error: 'Method not allowed' });
    }

    const payload = JSON.parse(event.body || '{}');
    const amount = payload.amount || 0;
    const currency = (payload.currency || 'usd').toLowerCase();
    const userId = payload.userId || payload.uid || null;
    const sku = payload.sku || 'premium_player_yearly';

    const stripeSecret =
      process.env.STRIPE_SECRET_KEY ||
      process.env.STRIPE_SECRET ||
      process.env.STRIPE_SECRET_API_KEY;

    // Debug: surface env and incoming payload to netlify dev logs (redact secrets when sharing)
    console.log('[create-payment-intent] incoming payload:', { amount, currency });
    console.log('[create-payment-intent] stripeSecret present:', !!stripeSecret, stripeSecret ? `${stripeSecret.slice(0,8)}...` : null);

    if (!stripeSecret) {
      // Without a real Stripe secret key we cannot create a valid PaymentIntent.
      // Returning a mock clientSecret causes Stripe Elements/PaymentElement to fail in confusing ways.
      return json(500, {
        error: 'Stripe is not configured on the server.',
        hint: 'Set STRIPE_SECRET_KEY (test or live) in the Netlify environment.',
      });
    }

    const Stripe = require('stripe');
    const stripe = new Stripe(stripeSecret, {
      // Debug: confirm Stripe client creation
      // Note: we'll log more after creating intent
      // (no other options needed here)

      // apiVersion: '2025-09-30.clover',
    });
    console.log('[create-payment-intent] stripe client created');

    // Stripe expects amount in the smallest currency unit.
    // Our UI passes `amount` like 9.99 or 9. We convert robustly.
    const normalizedAmount = Number(amount);
    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      return json(400, { error: 'Invalid amount' });
    }

    const amountInMinorUnits = Math.round(normalizedAmount * 100);

    const intent = await stripe.paymentIntents.create({
      amount: amountInMinorUnits,
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: {
        ...(userId ? { userId: String(userId) } : {}),
        sku: String(sku),
      },
    });
    console.log('[create-payment-intent] intent created id:', intent.id, 'client_secret present:', !!intent.client_secret);

    return json(200, { clientSecret: intent.client_secret });
  } catch (error) {
    console.error('create-payment-intent handler error', error);
    return json(500, { error: 'Server error', detail: String(error) });
  }
};
