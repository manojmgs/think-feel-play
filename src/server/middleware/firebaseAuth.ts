import admin from 'firebase-admin';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';

// Define a User type to replace 'any'
interface User {
  uid: string;
  email: string;
  role: string;
  name?: string;
  locale?: string;
}

// Strict mode: removed X-Dev-Bypass header support.
export async function verifyFirebaseTokenMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Missing or invalid Authorization header. Expected: Bearer <token>' });
    }

    const idToken = authHeader.split(' ')[1];
    // Initialize Firebase Admin if not initialized
    if (!admin.apps.length) {
      try {
        const serviceAccountPath = path.resolve(__dirname, '../../../config/firebase-service-account.template.json');
        import(serviceAccountPath).then((serviceAccount) => {
          admin.initializeApp({
            credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
          });
        });
      } catch (error) {
        console.error('[firebaseAuth] Firebase initialization error:', error);
        return res.status(500).json({ error: 'ServerError', message: 'Firebase initialization failed' });
      }
    }

    try {
      const decoded = await admin.auth().verifyIdToken(idToken);
      (req as Request & { user: User }).user = {
        uid: decoded.uid,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role || 'parent',
        locale: decoded.locale || req.acceptsLanguages()?.[0] || 'en',
      };
      return next();
    } catch (e) {
      console.error('[firebaseAuth] token verify error:', e);
      return res.status(401).json({ error: 'Unauthorized', message: 'Invalid token' });
    }
  } catch (err) {
    console.error('[firebaseAuth] Unexpected error:', err);
    return res.status(500).json({ error: 'ServerError' });
  }
}
