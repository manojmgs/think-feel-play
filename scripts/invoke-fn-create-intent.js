(async () => {
  try {
    console.log('[invoke-fn-create-intent] starting');

    // Optional: set env from .netlify/env.json (useful when invoking against a prod URL or other tooling)
    let env = null;
    try {
      const fs = await import('node:fs/promises');
      const path = await import('node:path');
      const url = await import('node:url');

      const __filename = url.fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const envPath = path.resolve(__dirname, '../.netlify/env.json');
      const raw = await fs.readFile(envPath, 'utf8');

      // Strip UTF-8 BOM if present
      const cleaned = raw.replace(/^\uFEFF/, '');
      env = JSON.parse(cleaned);
      console.log('[invoke-fn-create-intent] loaded .netlify/env.json');
    } catch {
      // Not fatal for local netlify dev — it loads env itself
      env = null;
      console.log('[invoke-fn-create-intent] no .netlify/env.json found/parsed (ok)');
    }

    if (env?.STRIPE_SECRET_KEY) process.env.STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY;
    if (env?.STRIPE_SECRET) process.env.STRIPE_SECRET = env.STRIPE_SECRET;

    const base = process.env.NETLIFY_FUNCTIONS_BASE || 'http://localhost:8888/.netlify/functions';
    const fnUrl = `${base.replace(/\/$/, '')}/create-payment-intent`;

    console.log('POST', fnUrl);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(fnUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 9.99, currency: 'usd' }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    const text = await res.text();
    console.log('RESPONSE STATUS', res.status);
    console.log('RESPONSE BODY', text);
  } catch (e) {
    console.error('INVOKE ERROR', e && e.stack ? e.stack : e);
    process.exit(1);
  }
})();
