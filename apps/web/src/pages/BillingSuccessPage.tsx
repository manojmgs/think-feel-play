/**
 * BillingSuccessPage — shown after Stripe Checkout completes.
 *
 * Sprint 5 deliverable.
 * Reads ?plan= from URL, shows confirmation, then redirects to appropriate dashboard.
 * Subscription status is refreshed from Firestore (webhook may have already fired).
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/useAuth';
import { AuthSubscriptionPlan, AuthSubscriptionStatus } from '@/contexts/AuthCore';

const PLAN_LABELS: Partial<Record<`${AuthSubscriptionPlan}`, string>> = {
  parent:       'Parent',
  familyPlus:   'Family+',
  teacher:      'Teacher',
  educatorPlus: 'Educator+',
};

type RefreshFn = (opts?: { force?: boolean }) => Promise<string>;

/** Poll subscription status up to maxAttempts×5s waiting for 'active'. */
async function pollUntilActive(refresh: RefreshFn, maxAttempts = 6): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    const status = await refresh({ force: true });
    if (status === AuthSubscriptionStatus.Active) return true;
    await new Promise<void>((r) => setTimeout(r, 5000));
  }
  return false;
}

/** Post-Stripe-checkout confirmation page. */
export default function BillingSuccessPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const auth = useAuth() as ReturnType<typeof useAuth> & { refreshSubscriptionStatus?: RefreshFn };
  const plan = params.get('plan') ?? 'parent';
  const planLabel = PLAN_LABELS[plan as `${AuthSubscriptionPlan}`] ?? 'Premium';

  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function verify() {
      if (!auth.refreshSubscriptionStatus) { setVerifying(false); setSuccess(true); return; }
      const ok = await pollUntilActive(auth.refreshSubscriptionStatus);
      if (!cancelled) { setVerifying(false); setSuccess(ok); }
    }
    void verify();
    return () => { cancelled = true; };
  }, [auth.refreshSubscriptionStatus]);

  const handleContinue = () =>
    navigate(['teacher', 'educatorPlus'].includes(plan) ? '/teacher' : '/parent');

  if (verifying) return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-sm w-full text-center space-y-5">
        <Loader2 className="w-10 h-10 mx-auto animate-spin text-primary" />
        <h2 className="text-xl font-semibold">Confirming your subscription…</h2>
        <p className="text-sm text-muted-foreground">This takes just a moment.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-sm w-full text-center space-y-5">
        <CheckCircle2 className="w-12 h-12 mx-auto text-green-600" />
        <h2 className="text-xl font-semibold">
          {success ? `You're on the ${planLabel} plan!` : 'Payment received!'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {success
            ? 'Your new features are ready. Welcome to the next level of thinking skills.'
            : 'We\'re confirming your payment. Features unlock within a minute.'}
        </p>
        <Button className="w-full" onClick={handleContinue}>Go to dashboard</Button>
      </div>
    </div>
  );
}
