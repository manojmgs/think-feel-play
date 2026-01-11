const admin = require('firebase-admin');

// Initialize admin lazily to avoid double-init in serverless warm starts
function initAdmin() {
  if (!admin.apps.length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT (service account JSON) environment variable');
    let serviceAccount;
    try {
      serviceAccount = JSON.parse(raw);
    } catch (e) {
      throw new Error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON: ' + e.message);
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
}

exports.handler = async function (event, context) {
  try {
    initAdmin();
    const db = admin.firestore();

    // Read the test document used by the client smoke test
    const ref = db.collection('test').doc('local-integration');
    const snapshot = await ref.get();

    return {
      statusCode: 200,
      body: JSON.stringify({
        ok: true,
        exists: snapshot.exists,
        data: snapshot.exists ? snapshot.data() : null,
        timestamp: new Date().toISOString(),
      }),
      headers: { 'Content-Type': 'application/json' },
    };
  } catch (error) {
    console.error('Firestore health check failed:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: String(error) }),
      headers: { 'Content-Type': 'application/json' },
    };
  }
};

