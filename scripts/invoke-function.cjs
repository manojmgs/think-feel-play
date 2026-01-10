// Simple Node script to POST JSON to the deployed Netlify function (CommonJS)
const https = require('https');

const data = JSON.stringify({ amount: 1.00, currency: 'usd' });

const options = {
  hostname: 'zingy-fox-ca97ec.netlify.app',
  port: 443,
  path: '/.netlify/functions/create-payment-intent',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', JSON.stringify(res.headers));
    console.log('Body:', body);
  });
});

req.on('error', (e) => console.error('Request error:', e));
req.write(data);
req.end();

