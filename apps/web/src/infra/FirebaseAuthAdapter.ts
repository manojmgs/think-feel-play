/**
 * Adapter: Firebase Authentication
 *
 * Implements IAuthPort wrapping Firebase Auth SDK.
 * Per ARCHITECT.md §11: Firebase Auth for Google, Email, Phone OAuth.
 *
 * SOLID-D: Consumers depend on IAuthPort, not on Firebase directly.
 * Enables test doubles (MockAuthAdapter) without touching UI code.
 */

import type { IAuthPort, AuthUser, AuthResult } from '@pequemente/shared/ports/IAuthPort';
import {
  getAuth,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  GoogleAuthProvider,
  type User as FirebaseUser,
} from 'firebase/auth';

function mapUser(fbUser: FirebaseUser): AuthUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    emailVerified: fbUser.emailVerified,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
  };
}

export class FirebaseAuthAdapter implements IAuthPort {
  private readonly auth = getAuth();

  async signIn(
    provider: 'google' | 'email' | 'phone',
    credentials?: Record<string, string>,
  ): Promise<AuthResult> {
    let result;

    switch (provider) {
      case 'google':
        result = await signInWithPopup(this.auth, new GoogleAuthProvider());
        break;
      case 'email':
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required for email sign-in');
        }
        result = await signInWithEmailAndPassword(
          this.auth,
          credentials.email,
          credentials.password,
        );
        break;
      case 'phone':
        throw new Error('Phone auth requires additional setup — use PhoneAuthProvider flow');
      default:
        throw new Error(`Unsupported auth provider: ${provider}`);
    }

    const token = await result.user.getIdToken();

    return {
      user: mapUser(result.user),
      token,
      isNewUser: result.user.metadata.creationTime === result.user.metadata.lastSignInTime,
    };
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(this.auth);
  }

  async getToken(): Promise<string | null> {
    const user = this.auth.currentUser;
    if (!user) return null;
    return user.getIdToken();
  }

  onAuthStateChanged(cb: (user: AuthUser | null) => void): () => void {
    return firebaseOnAuthStateChanged(this.auth, (fbUser) => {
      cb(fbUser ? mapUser(fbUser) : null);
    });
  }

  getCurrentUser(): AuthUser | null {
    const user = this.auth.currentUser;
    return user ? mapUser(user) : null;
  }
}

