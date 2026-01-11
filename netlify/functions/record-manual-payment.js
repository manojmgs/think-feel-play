// Minimal Netlify Function to receive manual payment reporting (mock)
exports.handler = async function (event) {
  try {
    if (event.httpMethod !== 'POST') {
      return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
    }
    const payload = JSON.parse(event.body || '{}');
    console.log('[record-manual-payment] Received payload:', payload);

    // Optionally: forward to Firestore or send email. For now, just return success.
    return {
      statusCode: 200,
      body: JSON.stringify({ success: true })
    };
  } catch (error) {
    console.error('record-manual-payment error', error);
    return { statusCode: 500, body: JSON.stringify({ error: String(error) }) };
  }
};

