/**
 * Adapter: Supabase Authentication
 *
 * Implements IAuthPort wrapping Supabase Auth.
 *
 * The class name stays stable to avoid broad call-site churn during migration.
 * Enables test doubles (MockAuthAdapter) without touching UI code.
 */

import type { IAuthPort, AuthUser, AuthResult } from '@pequemente/shared/ports/IAuthPort';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { buildAuthCallbackUrl, rememberPostAuthRedirect } from '@/constants/authRoutes';
import { supabase } from '@/lib/supabase';

function mapUser(user: SupabaseUser): AuthUser {
  return {
    uid: user.id,
    email: user.email ?? null,
    emailVerified: user.email_confirmed_at != null,
    displayName: (user.user_metadata?.display_name as string | undefined)
      ?? (user.user_metadata?.full_name as string | undefined)
      ?? null,
    photoURL: (user.user_metadata?.avatar_url as string | undefined) ?? null,
  };
}

export class SupabaseAuthAdapter implements IAuthPort {
  private currentUser: SupabaseUser | null = null;

  async signIn(
    provider: 'google' | 'email' | 'phone',
    credentials?: Record<string, string>,
  ): Promise<AuthResult> {
    if (provider === 'google') return this.signInWithGoogle();
    if (provider === 'phone') return this.signInWithPhone(credentials?.phone);
    return this.signInWithEmail(credentials?.email, credentials?.password);
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
    this.currentUser = null;
  }

  async getToken(): Promise<string | null> {
    const session = await this.getSession();
    this.currentUser = session?.user ?? null;
    return session?.access_token ?? null;
  }

  onAuthStateChanged(cb: (user: AuthUser | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      this.currentUser = session?.user ?? null;
      cb(this.currentUser ? mapUser(this.currentUser) : null);
    });

    void this.getSession().then((session) => {
      this.currentUser = session?.user ?? null;
      cb(this.currentUser ? mapUser(this.currentUser) : null);
    });

    return () => data.subscription.unsubscribe();
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser ? mapUser(this.currentUser) : null;
  }

  private async getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    return data.session ?? null;
  }

  private async signInWithGoogle(): Promise<AuthResult> {
    rememberPostAuthRedirect();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: buildAuthCallbackUrl() },
    });

    if (error) throw error;

    const session = await this.getSession();
    if (!session?.user) {
      throw new Error('OAuth redirect initiated; no authenticated user is available yet.');
    }

    this.currentUser = session.user;
    return {
      user: mapUser(session.user),
      token: session.access_token,
      isNewUser: false,
    };
  }

  private async signInWithPhone(phone: string | undefined): Promise<AuthResult> {
    if (!phone) {
      throw new Error('Phone number required for phone sign-in');
    }

    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw error;

    return {
      user: { uid: phone, email: null, emailVerified: false, displayName: null, photoURL: null },
      token: '',
      isNewUser: false,
    };
  }

  private async signInWithEmail(email: string | undefined, password: string | undefined): Promise<AuthResult> {
    if (!email || !password) {
      throw new Error('Email and password required for email sign-in');
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) throw error;
    if (!data.user || !data.session?.access_token) {
      throw new Error('Supabase did not return a full authenticated session');
    }

    this.currentUser = data.user;
    return {
      user: mapUser(data.user),
      token: data.session.access_token,
      isNewUser: data.user.created_at === data.user.last_sign_in_at,
    };
  }
}


