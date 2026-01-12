console.log('DIAG START');
console.log('Node version', process.version);
console.log('PWD', process.cwd());
try{
  const env = require('../.netlify/env.json');
  console.log('Loaded env.json publishable prefix', env.VITE_STRIPE_PUBLISHABLE_KEY && env.VITE_STRIPE_PUBLISHABLE_KEY.slice(0,8)+'...');
  console.log('Loaded env.json secret prefix', env.STRIPE_SECRET_KEY && env.STRIPE_SECRET_KEY.slice(0,8)+'...');
  process.env.STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY;
  const Stripe = require('stripe');
  console.log('stripe module loaded, version check maybe available');
  try{
    console.log('stripe require.resolve =>', require.resolve('stripe'));
  }catch(e){console.log('stripe resolve failed', e && e.message);
  }
  // Try a tiny timeout-safe call to Stripe to avoid hanging in this environment
  (async ()=>{
    try{
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      console.log('Stripe client created');
      const intent = await stripe.paymentIntents.create({ amount: 50, currency: 'usd', automatic_payment_methods: { enabled: true } });
      console.log('intent created, has client_secret?', !!intent.client_secret);
      console.log('client_secret prefix =>', intent.client_secret ? intent.client_secret.slice(0,12)+'...' : 'none');
    }catch(e){
      console.error('Stripe call error:', e && e.message);
      if(e && e.raw && e.raw.message) console.error('Stripe raw:', e.raw.message);
      process.exit(1);
    }
  })();
}catch(e){
  console.error('diag load error', e && e.stack ? e.stack : e);
  process.exit(1);
}

