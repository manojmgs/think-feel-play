const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event, context) => {
  // CORS Handling
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    // Log basic invocation details (avoid logging secrets)
    console.log('[create-payment-intent] invoked', {
      path: event.path,
      method: event.httpMethod,
      ip: event.headers['client-ip'] || event.headers['x-forwarded-for'] || 'unknown',
      time: new Date().toISOString()
    });

    console.log('[create-payment-intent] raw body:', event.body);

    const { amount, currency = 'usd' } = JSON.parse(event.body);

    console.log('[create-payment-intent] creating paymentIntent', { amount, currency });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe expects cents
      currency: currency,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Log non-sensitive Stripe response details
    console.log('[create-payment-intent] stripe paymentIntent created', {
      id: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ clientSecret: paymentIntent.client_secret }),
    };
  } catch (error) {
    console.error('[create-payment-intent] error:', error && error.message ? error.message : error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
