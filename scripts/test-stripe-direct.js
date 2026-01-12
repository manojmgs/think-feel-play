import fs from 'fs';
import path from 'path';

(async () => {
  try {
    const envPath = path.resolve(process.cwd(), '.netlify', 'env.json');
    const envRaw = fs.readFileSync(envPath, 'utf8');
    const env = JSON.parse(envRaw);
    const stripeKey = env.STRIPE_SECRET_KEY;
    if (!stripeKey) throw new Error('STRIPE_SECRET_KEY not found in .netlify/env.json');

    const StripeModule = await import('stripe');
    const Stripe = StripeModule.default || StripeModule;
    const stripe = Stripe(stripeKey);

    console.log('Creating PaymentIntent...');
    const intent = await stripe.paymentIntents.create({ amount: 999, currency: 'usd', automatic_payment_methods: { enabled: true } });
    const cs = intent.client_secret || null;
    if (cs) {
      console.log('OK: client_secret returned, prefix:', cs.slice(0, 10) + '...');
    } else {
      console.log('FAIL: no client_secret in Stripe response');
    }
  } catch (e) {
    console.error('ERROR:', e && e.message ? e.message : e);
    if (e && e.raw && e.raw.message) console.error('Stripe raw:', e.raw.message);
    process.exit(1);
  }
})();
