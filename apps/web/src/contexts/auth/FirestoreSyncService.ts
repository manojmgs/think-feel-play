/**
 * Firestore Sync Service
 *
 * Handles syncing user data to Firestore
 * Ensures single source of truth keyed by firebase_uid
 */

import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { AuthRole, AuthSubscriptionStatus, AuthUserType, type UserProfile } from '../AuthCore';

/**
 * Save user to Firestore
 * CRITICAL: Always use firebaseUid as document key (single source of truth)
 */
export async function saveUserToFirestore(profile: UserProfile, _isNewUser = false): Promise<void> {
  if (!profile.firebaseUid) {
    console.warn('[FirestoreSyncService] Cannot save to Firestore - missing firebaseUid');
    return;
  }

  try {
    const userRef = doc(db, 'users', profile.firebaseUid);

    // Only save minimal user doc: UID, email, role, displayName
    const minimalData = {
      id: profile.firebaseUid, // Must match document key
      firebaseUid: profile.firebaseUid,
      emailOrPhone: profile.emailOrPhone || null,
      displayName: profile.displayName || null,
      role: profile.role,
      userType: profile.userType,
      loginCount: 1,
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, minimalData, { merge: true });
    console.log('[FirestoreSyncService] ✅ User document saved (single entry):', profile.firebaseUid);
  } catch (e) {
    console.warn('[FirestoreSyncService] Failed to save user doc to Firestore:', e);
  }
}

/**
 * Load user from Firestore
 */
export async function loadUserFromFirestore(firebaseUid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', firebaseUid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        id: data.id || firebaseUid,
        firebaseUid: data.firebaseUid || firebaseUid,
        emailOrPhone: data.emailOrPhone || data.email,
        displayName: data.displayName,
        role: data.role || AuthRole.FreePlayer,
        userType: data.userType || AuthUserType.Player,
        subscriptionStatus: data.subscriptionStatus || AuthSubscriptionStatus.Inactive,
        photoURL: data.photoURL || null,
      };
    }

    return null;
  } catch (e) {
    console.warn('[FirestoreSyncService] Failed to load user from Firestore:', e);
    return null;
  }
}

/**
 * Check if user exists in Firestore
 */
export async function userExistsInFirestore(firebaseUid: string): Promise<boolean> {
  try {
    const userRef = doc(db, 'users', firebaseUid);
    const userDoc = await getDoc(userRef);
    return userDoc.exists();
  } catch (e) {
    console.warn('[FirestoreSyncService] Failed to check user existence:', e);
    return false;
  }
}

