/**
 * VerifyParentPage - Email Verification Callback Handler
 *
 * Handles the callback from Supabase auth when parent clicks email verification link.
 * Path: /verify-parent?email=...
 *
 * Flow:
 * 1. Extract email from URL query parameter
 * 2. Check if Supabase auth was completed (session established)
 * 3. Mark verification as complete in sessionStorage (so FTUE knows)
 * 4. If verified: Redirect to FTUE or dashboard
 * 5. If not verified: Show guided verification UI
 */

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/useAuth';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VerifyParentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState<'loading' | 'verified' | 'not-verified' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const email = searchParams.get('email');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        if (!email) {
          setStatus('not-verified');
          setErrorMessage('No email provided in verification link');
          return;
        }

        // Wait a moment for Supabase to process the link (especially on localhost)
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Check if Supabase established a session (auth link was clicked)
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        const user = sessionData?.session?.user;

        if (user?.email === email && user?.email_confirmed_at) {
          // ✅ Email verified and session established
          console.log('[VerifyParentPage] Verification successful for:', email);

          // Mark verification as complete in sessionStorage (for FTUE to detect)
          sessionStorage.setItem('parent_email_verified', email);
          sessionStorage.setItem('parent_verification_completed_at', new Date().toISOString());

          // Also store in localStorage as backup
          localStorage.setItem('pequemente_parent_email_verified', email);
          localStorage.setItem('pequemente_parent_verified_at', new Date().toISOString());

          setStatus('verified');

          // Redirect to FTUE (which will detect the verified flag)
          setTimeout(() => {
            navigate('/ftue', { replace: true });
          }, 2000);

          return;
        }

        // Email not verified yet
        setStatus('not-verified');
        setErrorMessage('Email verification incomplete. Session established: ' + (user?.email ? 'yes' : 'no'));
        console.warn('[VerifyParentPage] Verification incomplete', { email, sessionEmail: user?.email, emailConfirmed: user?.email_confirmed_at });
      } catch (err) {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Verification failed');
        console.error('[VerifyParentPage] Error:', err);
      }
    };

    verifyEmail();
  }, [email, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center">

        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verifying Your Email
            </h1>
            <p className="text-gray-600 mb-6">
              {email ? `Confirming ${email}...` : 'Processing verification...'}
            </p>
          </>
        )}

        {status === 'verified' && (
          <>
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              ✅ Email Verified!
            </h1>
            <p className="text-gray-600 mb-6">
              Welcome! Redirecting to setup...
            </p>
          </>
        )}

        {status === 'not-verified' && (
          <>
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              ⚠️ Verification Incomplete
            </h1>
            <p className="text-gray-600 mb-6 text-sm">
              {errorMessage || 'The verification link may have expired.'}
            </p>
            <Button
              onClick={() => navigate('/ftue', { replace: true })}
              className="w-full bg-blue-500 hover:bg-blue-600"
            >
              Back to Setup
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              ❌ Error
            </h1>
            <p className="text-gray-600 mb-6 text-sm">
              {errorMessage}
            </p>
            <Button
              onClick={() => navigate('/', { replace: true })}
              className="w-full bg-red-500 hover:bg-red-600"
            >
              Start Over
            </Button>
          </>
        )}

      </div>
    </div>
  );
}

