(async ()=>{
  try{
    const env = require('../.netlify/env.json');
    process.env.STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY;
    process.env.VITE_STRIPE_PUBLISHABLE_KEY = env.VITE_STRIPE_PUBLISHABLE_KEY;
    const fn = require('../netlify/functions/create-payment-intent.js');
    const event = { httpMethod: 'POST', body: JSON.stringify({ amount: 9.99, currency: 'usd' }) };
    const res = await fn.handler(event);
    console.log('STATUS', res.statusCode);
    console.log(res.body);
  } catch (e) {
    console.error('TEST ERROR', e && e.stack ? e.stack : e);
    process.exit(1);
  }
})();
