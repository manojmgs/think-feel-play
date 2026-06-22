// packages/shared/src/ports/IAuthPort.ts
// Port: Authentication — Dependency Inversion (SOLID-D)
// Concrete adapters: FirebaseAuthAdapter (web), MockAuthAdapter (tests)

export interface AuthUser {
  readonly uid: string;
  readonly email: string | null;
  readonly emailVerified: boolean;
  readonly displayName: string | null;
  readonly photoURL: string | null;
}

export interface AuthResult {
  readonly user: AuthUser;
  readonly token: string;
  readonly isNewUser: boolean;
}

export interface IAuthPort {
  signIn(provider: 'google' | 'email' | 'phone', credentials?: Record<string, string>): Promise<AuthResult>;
  signOut(): Promise<void>;
  getToken(): Promise<string | null>;
  onAuthStateChanged(cb: (user: AuthUser | null) => void): () => void;
  getCurrentUser(): AuthUser | null;
}

