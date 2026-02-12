import type { Request } from 'express';

/**
 * UserService
 * - Upsert user record from firebase token claims
 * - Map firebase_uid -> internal user id
 *
 * NOTE: This is a skeleton. Integrate with your DB layer (Sequelize/Prisma) in implementation.
 */

export async function createOrSyncFromFirebaseClaims(claims: { uid: string; email?: string; name?: string; role?: string; locale?: string }) {
  // TODO: Implement DB upsert using your preferred ORM
  // Example pseudo-logic:
  // const existing = await db.users.findOne({ where: { firebase_uid: claims.uid } });
  // if (!existing) return await db.users.create({ firebase_uid: claims.uid, email: claims.email, display_name: claims.name, role: claims.role || 'parent', language: claims.locale });
  // else return await existing.update({ email: claims.email || existing.email, display_name: claims.name || existing.display_name, language: claims.locale || existing.language });

  // For now, return a mock object for dev flows
  return {
    id: `internal_${claims.uid}`,
    firebase_uid: claims.uid,
    email: claims.email,
    display_name: claims.name,
    role: claims.role || 'parent',
    language: claims.locale || 'en',
  };
}

export function getUserFromRequest(req: Request) {
  return (req as any).user;
}

export default { createOrSyncFromFirebaseClaims, getUserFromRequest };
