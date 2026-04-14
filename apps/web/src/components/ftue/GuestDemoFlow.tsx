/**
 * Guest Demo Flow
 *
 * Allows anonymous users to try the app as:
 * - Kid: Play games
 * - Parent: View parent dashboard with demo data
 * - Teacher: View teacher dashboard with demo data
 *
 * Requires email entry for:
 * 1. Creating demo Firebase account (no password needed, auto-generated)
 * 2. DB record for promotional tracking
 * 3. Follow-up email after trial
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { RoleSelection, type UserRole } from './RoleSelection';
import { AgeSelection } from './AgeSelection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { ApiClient } from '@/services/api/ApiClient';
import { auth, db, hasFirebaseApiKey } from '@/config/firebase';
import { setDoc as setDocFirestore, doc } from 'firebase/firestore';
import type { AgeGroup } from '@/contexts/ThemeContext';

interface GuestDemoFlowProps {
  onDemoComplete: (role: UserRole) => void;
  onCancel: () => void;
}

type Step = 'role-select' | 'age-select' | 'email-entry' | 'creating';

export function GuestDemoFlow({ onDemoComplete, onCancel }: GuestDemoFlowProps) {
  const { signUpWithEmail } = useAuth();
  const [step, setStep] = useState<Step>('role-select');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [selectedAge, setSelectedAge] = useState(6);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>('5-7');
  const [email, setEmail] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const persistDemoSession = (demoEmail: string | null, localOnly: boolean) => {
    const demoMetadata = {
      email,
      demoEmail,
      role: selectedRole,
      age: selectedAge,
      ageGroup: selectedAgeGroup,
      createdAt: new Date().toISOString(),
      isDemo: true,
      localOnly,
      marketingOptIn: !!marketingOptIn,
    };

    localStorage.setItem('pequemente_demo_metadata', JSON.stringify(demoMetadata));

    try {
      sessionStorage.setItem('pequemente_demo_session_active', 'true');
      if (localOnly) {
        sessionStorage.setItem('pequemente_demo_local_only', 'true');
      } else {
        sessionStorage.removeItem('pequemente_demo_local_only');
      }
    } catch {
      // ignore
    }

    localStorage.setItem('pequemente_demo_verified', 'true');
    localStorage.setItem('pequemente_demo_policy_accepted', 'true');
  };

  const saveDemoToHostedServer = async (demoEmail: string | null, localOnly: boolean, reason: string) => {
    try {
      await ApiClient.pending.saveConsent({
        email,
        consent: {
          kind: 'guest-demo',
          isDemo: true,
          localOnly,
          reason,
          role: selectedRole,
          age: selectedAge,
          ageGroup: selectedAgeGroup,
          demoEmail,
          marketingOptIn: !!marketingOptIn,
          createdAt: new Date().toISOString(),
        },
        acceptedAt: new Date().toISOString(),
      });
      console.info('[GuestDemoFlow] Demo metadata saved on hosted server');
    } catch (err) {
      console.warn('[GuestDemoFlow] Failed to save demo metadata on hosted server', err);
    }
  };

  const completeLocalDemo = async (reason: string, demoEmail: string | null = null) => {
    persistDemoSession(demoEmail, true);
    void saveDemoToHostedServer(demoEmail, true, reason);
    console.info('[GuestDemoFlow] Continuing in local-only demo mode:', reason);
    toast({
      title: 'Demo ready',
      description: 'Firebase Auth is unavailable, so we opened the demo in local-only mode.',
    });
    onDemoComplete(selectedRole as UserRole);
  };

  const isApiKeyAuthError = (error: unknown) => {
    const firebaseError = error as { code?: string; message?: string } | null;
    const code = firebaseError?.code ?? '';
    const message = firebaseError?.message ?? '';
    return (
      code === 'auth/api-key-not-valid' ||
      code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.' ||
      message.includes('api-key-not-valid') ||
      message.includes('Please pass a valid API key')
    );
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('age-select');
  };

  const handleAgeComplete = (age: number, ageGroup: AgeGroup) => {
    setSelectedAge(age);
    setSelectedAgeGroup(ageGroup);
    setStep('email-entry');
  };

  const handleAgeBack = () => {
    setStep('role-select');
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Enforce email provided
    if (!email.trim() || !selectedRole) {
      toast({
        title: 'Missing information',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    if (!email.includes('@')) {
      toast({
        title: 'Invalid email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    // Marketing consent is required for demo access per product policy
    if (!marketingOptIn) {
      toast({
        title: 'Marketing consent required',
        description: 'To try the demo we need your email for product updates and feature invitations — please opt in to receive emails or sign up for a full account to continue.',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);

    let demoEmail: string | null = null;

    try {
      // Generate a temporary password for the demo account
      const tempPassword = `Demo!${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      const displayName = selectedRole === 'kid' ? 'Demo Kid' : selectedRole === 'teacher' ? 'Demo Teacher' : 'Demo Parent';

      // Helper to create truly unique demo email (independent of user input)
      const makeUniqueDemoEmail = () => `demo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,5)}@pequemente.demo`;
      demoEmail = makeUniqueDemoEmail();

      if (!hasFirebaseApiKey) {
        await completeLocalDemo('missing firebase api key', demoEmail);
        return;
      }

      let created = false;
      let lastErr: unknown = null;

      // Try up to 3 times to create a unique demo account (extremely low chance of collision)
      for (let attempt = 0; attempt < 3 && !created; attempt++) {
        try {
          if (signUpWithEmail) {
            await signUpWithEmail(demoEmail, tempPassword, displayName, true); // skip verification for demo
            created = true;
            console.log('[GuestDemoFlow] Created demo account:', demoEmail);
            break;
          }
        } catch (err) {
          lastErr = err;
          const firebaseError = err as { code?: string; message?: string };
          // If collision (very unlikely), retry with a new random suffix. For anything else,
          // we still fall back to local-only demo so the user can continue.
          if (firebaseError.code === 'auth/email-already-in-use') {
            console.warn('[GuestDemoFlow] Demo email collision, retrying with new email');
            continue;
          }
          if (attempt < 2) {
            console.warn('[GuestDemoFlow] Demo auth step failed, retrying before local fallback', firebaseError?.code || firebaseError?.message || err);
            continue;
          } else {
            // Non-collision error after retries - fall through to local-only fallback
            break;
          }
        }
      }

      if (!created) {
        throw lastErr || new Error('Failed to create demo account');
      }

      // Save demo metadata to localStorage for tracking (store ORIGINAL email for marketing)
      persistDemoSession(demoEmail, false);

      // Persist original email and marketing consent in Firestore under the demo user's doc (non-blocking)
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userRef = doc(db, 'users', currentUser.uid);
          await setDocFirestore(userRef, {
            originalEmail: email,
            marketingOptIn: !!marketingOptIn,
            demoAccount: true,
            demoCreatedAt: new Date().toISOString()
          }, { merge: true });
          console.log('[GuestDemoFlow] persisted original email and consent to Firestore for', currentUser.uid);

          // Log demo session start for marketing tracking
          const demoLogRef = doc(db, 'demo_logs', `start_${currentUser.uid}_${Date.now()}`);
          await setDocFirestore(demoLogRef, {
            demoEmail,
            originalEmail: email,
            role: selectedRole,
            action: 'session_started',
            marketingOptIn: !!marketingOptIn,
            userId: currentUser.uid,
            createdAt: new Date().toISOString(),
          });
          console.log('[GuestDemoFlow] Demo session start logged to Firestore');
        }
      } catch (e) {
        console.warn('[GuestDemoFlow] Failed to persist original email to Firestore', e);
      }

      // Mark demo as verified (to skip verification page)
      localStorage.setItem('pequemente_demo_verified', 'true');
      localStorage.setItem('pequemente_demo_policy_accepted', 'true');

      toast({
        title: 'Demo account created! 🎉',
        description: `Welcome to pequeMente! You're logged in as a ${selectedRole}.`,
      });

      onDemoComplete(selectedRole);
    } catch (error) {
      console.error('[GuestDemoFlow] Failed to create demo account:', error);
      const firebaseError = error as { code?: string; message?: string };

      const reason = isApiKeyAuthError(firebaseError)
        ? 'invalid firebase api key'
        : typeof firebaseError?.message === 'string' && firebaseError.message.trim().length > 0
          ? firebaseError.message
          : 'firebase/auth/firestore/network failure';

      // For the guest demo, any Firebase/Auth/Firestore/network failure should still let the user in.
      await completeLocalDemo(reason, demoEmail || null);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'role-select' && (
        <motion.div
          key="role-select"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <RoleSelection onRoleSelect={handleRoleSelect} />
          <button
            onClick={onCancel}
            className="fixed top-4 left-4 z-50 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </motion.div>
      )}

      {step === 'age-select' && selectedRole && (
        <motion.div
          key="age-select"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <AgeSelection
            role={selectedRole === 'parent' ? 'parent' : 'user'}
            onComplete={handleAgeComplete}
            onBack={handleAgeBack}
          />
        </motion.div>
      )}

      {step === 'email-entry' && (
        <motion.div
          key="email-entry"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background to-muted/50"
        >
          <div className="w-full max-w-md">
            <div className="game-card p-8 space-y-6">
              {/* Header */}
              <div className="text-center">
                <h2 className="text-2xl font-black text-gradient-fun mb-2">
                  {selectedRole === 'kid' && '🎮 Try Demo Game'}
                  {selectedRole === 'parent' && '👨‍👩‍👧 Try Parent Portal'}
                  {selectedRole === 'teacher' && '👩‍🏫 Try Teacher Portal'}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Age selected: {selectedAge}. Enter your email to get started. We'll use this for follow-up and product updates.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-dashed border-muted-foreground/30 bg-muted/40 px-4 py-3 text-sm">
                <div>
                  <div className="font-semibold text-foreground">Current demo age</div>
                  <div className="text-muted-foreground">{selectedAge} years old</div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStep('age-select')}
                  disabled={isCreating}
                >
                  Change age
                </Button>
              </div>

              <p className="text-xs text-muted-foreground -mt-2 px-1">
                Tip: This age is for the demo only. Real age changes happen in Profile Settings.
              </p>

              {/* Email Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Email Address</label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isCreating}
                    className="h-12 rounded-xl text-base"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    ✓ No password needed for demo
                  </p>
                </div>

                {/* Marketing Opt-in - REQUIRED for demo per product policy */}
                <div className="flex items-start gap-3 mt-2">
                  <input
                    id="marketingOptIn"
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    disabled={isCreating}
                    className="mt-1 h-4 w-4"
                  />
                  <label htmlFor="marketingOptIn" className="text-sm text-muted-foreground">
                    I agree to receive product updates and feature invitations by email. (Required for demo access)
                  </label>
                </div>

                <div className="space-y-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isCreating || !email.trim()}
                    className="w-full py-6 rounded-xl bg-gradient-to-r from-primary to-accent hover:shadow-lg"
                  >
                    {isCreating ? '✨ Creating account...' : '🚀 Start Demo'}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setStep('role-select')}
                    disabled={isCreating}
                    variant="outline"
                    className="w-full py-6 rounded-xl"
                  >
                    ← Back
                  </Button>
                </div>
              </form>

              {/* Info Box */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center text-xs text-muted-foreground">
                <p>
                  🔒 <strong>Your email is secure.</strong> We never share your data.
                  <br />📧 You'll get a follow-up email about our product updates.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type { UserRole };
