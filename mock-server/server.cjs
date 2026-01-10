require('dotenv').config(); // Load environment variables
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;
const DB_FILE = path.join(__dirname, 'db.json');

// --- Stripe Setup ---
// In a real env, load from .env file
// const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
// For this mock-server context, we allow passing it via environment variable when running server
// OR fallback to a test key if provided by user (WARNING: Do not commit real keys)
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_PLACEHOLDER';
const stripe = require('stripe')(STRIPE_SECRET_KEY);

app.use(cors());
app.use(bodyParser.json());

// Load or create DB
let db = { users: {}, logs: [] };
if (fs.existsSync(DB_FILE)) {
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE));
  } catch (e) { console.error("Error reading DB", e); }
}

const saveDb = () => {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
};

// Ensure payments directory exists
const PAYMENTS_DIR = path.join(__dirname, 'payments');
if (!fs.existsSync(PAYMENTS_DIR)) {
    fs.mkdirSync(PAYMENTS_DIR);
}

// 3. Record Manual Payment
app.post('/api/record-manual-payment', (req, res) => {
    const { referenceId, userRef, name, phone, method, role, amount } = req.body;
    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] REF:${userRef || referenceId} NAME:${name} PHONE:${phone} METHOD:${method} ROLE:${role} AMT:${amount}\n`;

    fs.appendFile(path.join(PAYMENTS_DIR, 'manual_payments.log'), logLine, (err) => {
        if (err) console.error('Failed to write payment log', err);
    });

    console.log('Manual Payment Recorded:', userRef || referenceId);
    res.json({ success: true });
});

// 2. Stripe Payment Intent Endpoint
app.post('/api/create-payment-intent', async (req, res) => {
  const { amount, currency = 'usd' } = req.body;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe expects amounts in cents (e.g. $10.00 = 1000)
      currency: currency,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Stripe Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// --- Endpoints ---

// 1. Log Data Receiver
app.post('/api/log', async (req, res) => {
  const { event, userId, emailOrPhone, displayName, details, meta: clientMeta } = req.body;

  const timestamp = new Date().toISOString();

  // Determine client IP (trust x-forwarded-for if present)
  let clientIp = null;
  try {
    const xff = req.headers['x-forwarded-for'];
    if (xff) {
      clientIp = Array.isArray(xff) ? xff[0] : String(xff).split(',')[0].trim();
    } else if (req.socket && req.socket.remoteAddress) {
      clientIp = req.socket.remoteAddress;
    }
    // strip IPv6 prefix if present
    if (clientIp && clientIp.startsWith('::ffff:')) clientIp = clientIp.replace('::ffff:', '');
  } catch (e) {
    clientIp = null;
  }

  // Resolve geo on the server to avoid client-side rate-limits and privacy issues
  let geo = {};
  try {
    if (clientIp && clientIp !== '127.0.0.1' && clientIp !== '::1') {
      try {
        // Use ipapi.co for quick free lookup for the specific client IP
        const geoRes = await fetch(`https://ipapi.co/${clientIp}/json/`).then(r => r.json());
        geo.city = geoRes.city || null;
        geo.country = geoRes.country_name || null;
        geo.countryCode = geoRes.country || null;
        // ipapi returns the resolved ip in geoRes.ip when asked with no IP; with IP param it may not include ip field
        geo.ip = geoRes.ip || clientIp;
        console.log('Geo lookup for IP', clientIp, '->', geo.country, geo.city);
      } catch (e) {
        console.warn('Server geo lookup by IP failed', e);
      }
    } else {
      // Fallback for localhost/loopback: call the generic endpoint to discover the public IP & location of this machine.
      try {
        const geoRes = await fetch(`https://ipapi.co/json/`).then(r => r.json());
        geo.city = geoRes.city || null;
        geo.country = geoRes.country_name || null;
        geo.countryCode = geoRes.country || null;
        geo.ip = geoRes.ip || null;
        console.log('Generic geo lookup ->', geo.ip, geo.country, geo.city);
        // If we got a public ip, use it as clientIp for logging purposes
        if (geo.ip) clientIp = geo.ip;
      } catch (e) {
        console.warn('Server geo generic lookup failed', e);
      }
    }
  } catch (e) {
    // keep geo empty on any unexpected error
    geo = {};
  }

  // Ensure we have at least a fallback ip/country for local dev
  if (!clientIp && !geo.ip) {
    // try one last time to read socket remote address
    try {
      if (req && req.socket && req.socket.remoteAddress) {
        let s = req.socket.remoteAddress;
        if (s && s.startsWith('::ffff:')) s = s.replace('::ffff:', '');
        clientIp = s;
      }
    } catch (e) { /* ignore */ }
  }
  if (!geo.ip && clientIp) {
    geo.ip = clientIp;
    if (clientIp === '127.0.0.1' || clientIp === '::1') {
      geo.country = 'Localhost';
      geo.city = null;
    }
  }

  const meta = {
    ...clientMeta,
    ip: clientIp || geo.ip || clientMeta?.ip || null,
    city: geo.city || clientMeta?.city || null,
    country: geo.country || clientMeta?.country || null,
    countryCode: geo.countryCode || clientMeta?.countryCode || null,
    deviceType: clientMeta?.deviceType || 'Web',
    userAgent: clientMeta?.userAgent || null,
    screen: clientMeta?.screen || null,
  };

  // Ensure meta always exists and has minimal fields (so dashboard UI can reliably display ip/country)
  const safeMeta = {
    ip: meta.ip || (clientIp || geo.ip) || '127.0.0.1',
    city: meta.city || geo.city || null,
    country: meta.country || geo.country || 'Localhost',
    countryCode: meta.countryCode || geo.countryCode || null,
    deviceType: meta.deviceType || 'Web',
    userAgent: meta.userAgent || null,
    screen: meta.screen || null
  };

  const logEntry = {
    id: Date.now().toString(),
    timestamp,
    event,
    userId,
    emailOrPhone,
    displayName,
    details,
    meta: safeMeta
  };

  // Update User Registry
  if (userId) {
    if (!db.users[userId]) {
      db.users[userId] = {
        id: userId,
        firstSeen: timestamp,
        sessions: 0,
        emailOrPhone: emailOrPhone || 'Anonymous',
        displayName: displayName || null,
        country: safeMeta?.country || null,
        totalPlayTimeSeconds: 0
      };
    }
    db.users[userId].lastSeen = timestamp;

    // Only increment sessions for explicit session-starting event (GAME_START)
    if (event === 'GAME_START') {
      db.users[userId].sessions += 1;
    }

    // Update contact info and displayName if provided
    if (emailOrPhone && db.users[userId].emailOrPhone === 'Anonymous') {
      db.users[userId].emailOrPhone = emailOrPhone;
    }
    if (displayName && !db.users[userId].displayName) {
      db.users[userId].displayName = displayName;
    }
    if (safeMeta?.country) {
      db.users[userId].country = safeMeta.country;
    }

    // Aggregate play time on GAME_COMPLETE
    if (event === 'GAME_COMPLETE') {
      // Accept either details.timeSpentSeconds or compute from start/end timestamps
      let seconds = null;
      if (details && typeof details.timeSpentSeconds === 'number') seconds = details.timeSpentSeconds;
      else if (details && details.startTimestamp && details.endTimestamp) {
        seconds = Math.round((details.endTimestamp - details.startTimestamp) / 1000);
      }

      if (seconds !== null && !isNaN(seconds)) {
        db.users[userId].totalPlayTimeSeconds = (db.users[userId].totalPlayTimeSeconds || 0) + seconds;
      }
    }
  }

  db.logs.unshift(logEntry); // Newest first

  // Keep log size manageable (optional)
  if (db.logs.length > 500) db.logs = db.logs.slice(0, 500);

  saveDb();
  console.log(`[LOG] ${event} - ${displayName || emailOrPhone || userId} - ip:${safeMeta.ip} country:${safeMeta.country}`);
  res.json({ success: true });
});

// 2. Dashboard Data Provider
app.get('/api/dashboard', (req, res) => {
  // If the browser navigates here directly, redirect to the UI page unless the client explicitly wants JSON (?raw=1)
  try {
    const accept = String(req.headers.accept || '');
    const ua = String(req.headers['user-agent'] || '');
    const looksLikeBrowser = accept.indexOf('text/html') !== -1 || /mozilla|chrome|safari/i.test(ua);
    const wantsJson = accept.indexOf('application/json') !== -1 || accept.indexOf('text/json') !== -1 || String(req.query.raw || '') === '1';
    if (looksLikeBrowser && !wantsJson) {
      return res.redirect('/auth');
    }
  } catch (e) {
    // ignore and fall through to JSON
  }

  // Build a computed users map based on logs to ensure aggregated play time is accurate
  const computedUsers = {};

  // Start with any existing user registry entries (to preserve ids and known metadata)
  Object.keys(db.users || {}).forEach(uid => {
    const src = db.users[uid];
    computedUsers[uid] = {
      id: src.id,
      emailOrPhone: src.emailOrPhone || 'Anonymous',
      displayName: src.displayName || null,
      country: src.country || null,
      firstSeen: src.firstSeen || null,
      lastSeen: src.lastSeen || null,
      sessions: src.sessions || 0,
      totalPlayTimeSeconds: src.totalPlayTimeSeconds || 0
    };
  });

  // Iterate logs chronologically (oldest first) to compute accurate firstSeen/lastSeen and totals
  const logsChrono = (db.logs || []).slice().reverse();

  logsChrono.forEach(log => {
    const uid = log.userId;
    if (!uid) return; // skip anonymous

    if (!computedUsers[uid]) {
      computedUsers[uid] = {
        id: uid,
        emailOrPhone: log.emailOrPhone || 'Anonymous',
        displayName: log.displayName || null,
        country: log.meta?.country || null,
        firstSeen: log.timestamp,
        lastSeen: log.timestamp,
        sessions: 0,
        totalPlayTimeSeconds: 0
      };
    }

    const u = computedUsers[uid];

    // Update contact and displayName if provided
    if (log.emailOrPhone && (!u.emailOrPhone || u.emailOrPhone === 'Anonymous')) u.emailOrPhone = log.emailOrPhone;
    if (log.displayName && !u.displayName) u.displayName = log.displayName;
    if (log.meta?.country) u.country = log.meta.country;

    // firstSeen = earliest timestamp
    if (!u.firstSeen || new Date(log.timestamp) < new Date(u.firstSeen)) u.firstSeen = log.timestamp;
    // lastSeen = latest timestamp
    if (!u.lastSeen || new Date(log.timestamp) > new Date(u.lastSeen)) u.lastSeen = log.timestamp;

    // Sessions: count session-starting events (GAME_START, GAME_PLAY_START)
    if (['GAME_START', 'GAME_PLAY_START', 'GAME_SETUP_START'].includes(log.event)) {
      u.sessions = (u.sessions || 0) + 1;
    }

    // Aggregate play time on GAME_COMPLETE events
    if (log.event === 'GAME_COMPLETE') {
      let seconds = null;
      if (log.details && typeof log.details.timeSpentSeconds === 'number') seconds = log.details.timeSpentSeconds;
      else if (log.details && log.details.startTimestamp && log.details.endTimestamp) {
        // details may be numbers or ISO strings — handle both
        const s = typeof log.details.startTimestamp === 'string' ? Date.parse(log.details.startTimestamp) : Number(log.details.startTimestamp);
        const e = typeof log.details.endTimestamp === 'string' ? Date.parse(log.details.endTimestamp) : Number(log.details.endTimestamp);
        if (!isNaN(s) && !isNaN(e)) seconds = Math.round((e - s) / 1000);
      }
      if (seconds !== null && !isNaN(seconds)) {
        u.totalPlayTimeSeconds = (u.totalPlayTimeSeconds || 0) + seconds;
      }
    }
  });

  res.json({ users: computedUsers, logs: db.logs });
});

// 3. Serve Status Dashboard UI
app.get('/auth', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`Mock Analytics Server running at http://localhost:${PORT}/auth`);
});
