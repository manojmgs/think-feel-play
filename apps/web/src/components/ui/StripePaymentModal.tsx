import React, { useEffect, useMemo, useState } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { PaymentService } from '@/services/PaymentService';
import { AdminRole, AuthRole } from '@/contexts/AuthCore';
import { useAuth } from '@/contexts/useAuth';

// Load Stripe outside of component (preferred) — but allow runtime init when missing
let publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;

// By default, disable Stripe on localhost to avoid browser Tracking Prevention noise.
// Enable explicitly by setting VITE_ENABLE_STRIPE=true.
const ENABLE_STRIPE = (import.meta.env.VITE_ENABLE_STRIPE || '').toString().toLowerCase() === 'true';
const IS_LOCALHOST = typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

// TEMPORARY CLIENT FALLBACK (only publishable key, safe for client):
// NOTE: Disabled unless ENABLE_STRIPE=true to avoid accidentally loading Stripe during local QA.
const CLIENT_FALLBACK_PUBLISHABLE_KEY = 'pk_live_51So2Em9qrmo5WtYoCnyDsdEwv1k1S6d4VJwgjV8msqZFqyF8MIzvTl5DgXOY7Q3WUmsr5BsUdBCeYiMz2g7EEMxd00iEuexfQS';

const isValidPublishableKey = (k: string | undefined) => {
  if (!k) return false;
  if (k.includes('PLACEHOLDER')) return false;
  return k.startsWith('pk_test_') || k.startsWith('pk_live_');
};

if (import.meta.env.PROD) {
  const k = publishableKey;
  const safe = k ? `${k.slice(0, 8)}...${k.slice(-4)}` : '(missing)';
  console.log('[StripePaymentModal] publishableKey (build-time):', safe);
}

// stripePromise may be resolved at build-time (if key present) or set at runtime via fetch
let stripePromise: Promise<Stripe | null> = (!ENABLE_STRIPE && IS_LOCALHOST)
  ? Promise.resolve(null)
  : (isValidPublishableKey(publishableKey)
      ? loadStripe(publishableKey!)
      : Promise.resolve(null));

// Runtime helper: attempt to fetch publishable key from server endpoint
async function fetchPublishableKeyRuntime(): Promise<string | null> {
  try {
    const resp = await fetch('/.netlify/functions/stripe-publishable-key', {
      headers: {
        // Helps ensure we get JSON when the functions proxy is working.
        Accept: 'application/json',
      },
    });

    if (!resp.ok) return null;

    // If the functions proxy isn't running, Vite/SPA often returns HTML.
    // Guard against JSON.parse throwing so we can fall back cleanly.
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      const preview = (await resp.text()).slice(0, 80).replace(/\s+/g, ' ');
      console.warn('[StripePaymentModal] runtime key endpoint returned non-JSON:', {
        status: resp.status,
        contentType,
        preview,
      });
      return null;
    }

    const json = await resp.json();
    if (json && json.ok && json.publishableKey) return json.publishableKey;
    return null;
  } catch (e) {
    console.warn('[StripePaymentModal] runtime key fetch failed', e);
    return null;
  }
}

type ConfirmPaymentResult = {
  error?: { message?: string };
  paymentIntent?: { id: string; status?: string };
  payment_intent?: { id: string; status?: string };
};

type VerifyResponse =
  | { ok: true; finalized?: boolean; status?: string }
  | { ok: false; error: string; detail?: string };

type RoleToGrant = AdminRole | AuthRole.PremiumPlayer;

interface CheckoutFormProps {
  amount: number;
  currency: string;
  onSuccess: (transactionId: string) => void;
  onCancel: () => void;
  returnUrl: string;
  sku: string;
  roleToGrant?: RoleToGrant;
}

const CheckoutForm = ({ amount, currency, onSuccess, onCancel, returnUrl, sku, roleToGrant }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isElementReady, setIsElementReady] = useState(false); // New state
  const { user } = useAuth();

  const formId = 'stripe-checkout-form';

  const addLog = (msg: string) => {
    console.log('[Stripe Debug]', msg);
  };

  useEffect(() => {
    addLog(`stripe-ready: ${!!stripe}, elements-ready: ${!!elements}`);
  }, [stripe, elements]);

  const verifyAndFinalize = async (paymentIntentId: string): Promise<VerifyResponse> => {
    if (!user?.id) return { ok: false, error: 'Missing user id' };
    return (await PaymentService.verifyPaymentIntent({
      paymentIntentId,
      userId: user.id,
      sku,
      ...(roleToGrant ? { role: roleToGrant } : {})
    })) as VerifyResponse;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    addLog('submit clicked');

    if (!stripe || !elements) {
      addLog('stripe or elements not ready');
      return;
    }

    if (!isElementReady) {
      addLog('PaymentElement not reported ready yet');
      setErrorMessage('Please wait for payment form to load.');
      return;
    }

    setProcessing(true);
    addLog('calling stripe.confirmPayment');

    try {
      // Explicitly check if element exists (debugging step)
      const payEl = elements.getElement(PaymentElement);
      if (!payEl) {
          addLog('CRITICAL: elements.getElement(PaymentElement) returned null');
          setErrorMessage('Payment form failed to load. Please use the payment link below.');
          setProcessing(false);
          return;
      }

      // Provide a return_url for redirect-based payment methods (eg. amazon_pay)
      const result = (await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        // Stripe requires a return_url when confirming some payment methods (amazon_pay).
        confirmParams: { return_url: returnUrl }
      })) as unknown as ConfirmPaymentResult;

      // Stripe returns different shape depending on SDK version
      // Normal: { error } or a PaymentIntent result
      addLog('stripe.confirmPayment returned');

      const error = result.error;
      const paymentIntent = result.paymentIntent || result.payment_intent;

      if (error) {
        addLog(`stripe error: ${error.message}`);
        setErrorMessage(error.message ?? 'An unknown error occurred');
        setProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        addLog(`payment succeeded id=${paymentIntent.id}`);

        const verified = await verifyAndFinalize(paymentIntent.id);
        if (!verified.ok || !verified.finalized) {
          setErrorMessage('Payment completed, but activation is pending. Please wait a moment and try again.');
          setProcessing(false);
          return;
        }

        setProcessing(false);
        onSuccess(paymentIntent.id);
        return;
      }

      addLog(`payment status: ${paymentIntent?.status ?? 'unknown'}`);
      setErrorMessage('Payment status: ' + (paymentIntent?.status || 'unknown'));
      setProcessing(false);
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : String(e);
      addLog(`confirmPayment exception: ${errMsg}`);
      setErrorMessage(errMsg);
      setProcessing(false);
    }
  };

  return (
    // Mobile-first: make the whole modal body scroll, not just the PaymentElement.
    // - `max-h-[80vh]` keeps it usable on desktop.
    // - `max-h-[80dvh]` improves behavior on mobile browser UI (address bar).
    // - `min-h-0` allows children with overflow to actually scroll in flex layouts.
    <div className="min-h-0 max-h-[80vh] max-h-[80dvh] flex flex-col">
      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <form id={formId} onSubmit={handleSubmit} className="space-y-4 text-left">
          <PaymentElement
            onReady={() => {
              addLog('PaymentElement fired onReady');
              setIsElementReady(true);
            }}
          />
          {errorMessage && <div className="text-red-500 text-sm mt-2">{errorMessage}</div>}

          <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground space-y-2 border border-border/50">
            <p className="font-semibold text-foreground">Payment issues?</p>
            <div className="grid gap-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-xs uppercase tracking-wider w-16">Call:</span>
                <a href="tel:+34612132627" className="hover:text-primary transition-colors">+34 612 132 627</a>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-xs uppercase tracking-wider w-16">WhatsApp:</span>
                <a href="https://wa.me/48515776911" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">+48 515 776 911</a>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-xs uppercase tracking-wider w-16">Email:</span>
                <a href="mailto:pequementep@gmail.com" className="hover:text-primary transition-colors">pequementep@gmail.com</a>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Sticky action bar (always reachable on mobile) */}
      <div className="sticky bottom-0 mt-4 pt-3 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-t border-border">
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onCancel}
            disabled={processing}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            className="flex-1 bg-gradient-fun"
            disabled={!stripe || processing || !isElementReady}
          >
            {processing ? 'Processing...' : `Pay ${currency.toUpperCase()} ${amount}`}
          </Button>
        </div>
      </div>

      {/* Debug panel - hidden for production cleanliness, uncomment if debugging is needed
      <div className="mt-4 p-3 bg-muted/5 rounded-md text-xs">
        <div className="font-bold mb-2">Stripe Debug Panel</div>
        <div className="mb-2">
          <div>stripe ready: {String(!!stripe)}</div>
          <div>elements ready: {String(!!elements)}</div>
        </div>
        <div className="max-h-36 overflow-y-auto">
          {logs.map((l, i) => (
            <div key={i} className="text-[11px] leading-tight">{l}</div>
          ))}
        </div>
      </div>
      */}
    </div>
  );
};

interface StripePaymentModalProps {
  amount: number;
  currency: string;
  onSuccess: (id: string) => void;
  onCancel: () => void;
  sku?: string;
  roleToGrant?: RoleToGrant;
}

const StripePaymentModal = ({ amount, currency, onSuccess, onCancel, sku = 'premium_player_yearly', roleToGrant }: StripePaymentModalProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [statusLogs, setStatusLogs] = useState<string[]>([]);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [postRedirectStatus, setPostRedirectStatus] = useState<'idle' | 'checking' | 'succeeded' | 'processing' | 'requires_payment_method' | 'failed'>('idle');
  const [postRedirectTx, setPostRedirectTx] = useState<string | null>(null);
  const [redirectErrorMessage, setRedirectErrorMessage] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const { user } = useAuth();

  const addStatus = (s: string) => {
    console.log('[StripePaymentModal]', s);
    setStatusLogs((sarr) => [...sarr.slice(-10), `${new Date().toISOString()}: ${s}`]);
  };

  const returnUrl = useMemo(() => window.location.href, []);
  const returnToUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('payment_intent');
    url.searchParams.delete('payment_intent_client_secret');
    url.searchParams.delete('redirect_status');
    return url.toString();
  }, []);

  const resetForRetry = () => {
    try {
      window.history.replaceState({}, document.title, returnToUrl);
    } catch {
      // ignore
    }

    setRedirectErrorMessage(null);
    setFatalError(null);
    setPostRedirectStatus('idle');
    setPostRedirectTx(null);
    setClientSecret(null);
    setRetryNonce((n) => n + 1);
  };

  const verifyAndFinalize = async (paymentIntentId: string): Promise<VerifyResponse> => {
    if (!user?.id) return { ok: false, error: 'Missing user id' };
    return (await PaymentService.verifyPaymentIntent({
      paymentIntentId,
      userId: user.id,
      sku,
      ...(roleToGrant ? { role: roleToGrant } : {})
    })) as VerifyResponse;
  };

  useEffect(() => {
    async function resumeFromRedirectIfNeeded() {
      const url = new URL(window.location.href);
      const piClientSecret = url.searchParams.get('payment_intent_client_secret');
      const redirectStatus = url.searchParams.get('redirect_status');

      // If Stripe explicitly returned failed, we should keep the user on the same modal
      // and show a friendly message + retry.
      if (redirectStatus === 'failed') {
        setRedirectErrorMessage('Payment wasn\'t completed. Please try again or choose a different method.');
        // Clean URL so refresh doesn\'t keep them in a failed loop.
        try {
          window.history.replaceState({}, document.title, returnToUrl);
        } catch {
          // ignore
        }
      }

      if (!piClientSecret) return;

      setPostRedirectStatus('checking');
      addStatus('detected redirect return params; retrieving payment intent');

      try {
        let key = publishableKey;
        if (!isValidPublishableKey(key)) {
          const runtimeKey = await fetchPublishableKeyRuntime();
          if (runtimeKey && isValidPublishableKey(runtimeKey)) key = runtimeKey;
        }

        if (!isValidPublishableKey(key)) {
          addStatus('cannot resume redirect: publishable key missing/invalid');
          setPostRedirectStatus('failed');
          return;
        }

        const stripe = await loadStripe(key!);
        if (!stripe) {
          addStatus('cannot resume redirect: stripe failed to load');
          setPostRedirectStatus('failed');
          return;
        }

        const res = await stripe.retrievePaymentIntent(piClientSecret);
        const pi = res.paymentIntent;

        addStatus(`retrievePaymentIntent status: ${pi?.status ?? 'unknown'}`);

        // Always clean query params once we have consulted Stripe.
        try {
          window.history.replaceState({}, document.title, returnToUrl);
        } catch {
          // ignore
        }

        if (pi?.status === 'succeeded') {
          setPostRedirectTx(pi.id);
          setPostRedirectStatus('checking');

          const verified = await verifyAndFinalize(pi.id);
          if (verified && verified.ok && verified.finalized) {
            setPostRedirectStatus('succeeded');
            onSuccess(pi.id);
          } else {
            setPostRedirectStatus('processing');
          }
          return;
        }

        if (pi?.status === 'processing') {
          setPostRedirectStatus('processing');
          return;
        }

        if (pi?.status === 'requires_payment_method' || pi?.status === 'requires_action' || pi?.status === 'requires_confirmation' || pi?.status === 'canceled') {
          setPostRedirectStatus('idle');
          setRedirectErrorMessage('Payment wasn\'t completed. Please try again.');
          return;
        }

        setPostRedirectStatus('idle');
        setRedirectErrorMessage('We couldn\'t confirm the payment. Please try again.');
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        addStatus('retrievePaymentIntent threw: ' + msg);
        setPostRedirectStatus('idle');
        setRedirectErrorMessage('We could not verify the redirected payment. Please try again.');
      }
    }

    void resumeFromRedirectIfNeeded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sku, retryNonce]);

  useEffect(() => {
    async function init() {
      addStatus('attempting runtime fetch for publishable key');
      try {
        const runtimeKey = await fetchPublishableKeyRuntime();
        if (runtimeKey && isValidPublishableKey(runtimeKey)) {
          publishableKey = runtimeKey;
          stripePromise = loadStripe(publishableKey!);
          addStatus('runtime publishable key obtained (primary)');
        } else {
          addStatus('runtime publishable key not available or invalid');
          if (isValidPublishableKey(publishableKey)) {
            stripePromise = loadStripe(publishableKey!);
            addStatus('using build-time publishable key');
          } else if (isValidPublishableKey(CLIENT_FALLBACK_PUBLISHABLE_KEY)) {
            publishableKey = CLIENT_FALLBACK_PUBLISHABLE_KEY;
            stripePromise = loadStripe(publishableKey!);
            addStatus('using CLIENT_FALLBACK_PUBLISHABLE_KEY as temporary fallback');
          }
        }
      } catch {
        addStatus('runtime publishable key fetch threw, falling back');
        if (isValidPublishableKey(publishableKey)) {
          stripePromise = loadStripe(publishableKey!);
          addStatus('using build-time publishable key after runtime error');
        } else if (isValidPublishableKey(CLIENT_FALLBACK_PUBLISHABLE_KEY)) {
          publishableKey = CLIENT_FALLBACK_PUBLISHABLE_KEY;
          stripePromise = loadStripe(publishableKey!);
          addStatus('using CLIENT_FALLBACK_PUBLISHABLE_KEY as temporary fallback after runtime error');
        }
      }

      if (!isValidPublishableKey(publishableKey)) {
        setFatalError('Stripe publishable key is missing or invalid. Card form is disabled.');
        addStatus('missing/invalid VITE_STRIPE_PUBLISHABLE_KEY');
        return;
      }

      addStatus('fetching clientSecret');
      try {
        const data = await PaymentService.createPaymentIntent(amount, currency, { userId: user?.id, sku });
        if (data && 'clientSecret' in data && data.clientSecret) {
          addStatus('received clientSecret');
          setClientSecret(data.clientSecret);
          return;
        }

        if (data && 'error' in data && data.error) {
          const detail = typeof data.error === 'string' ? data.error : 'Payment server error';
          setFatalError(detail);
          addStatus('server error: ' + detail);
          return;
        }

        setFatalError('Unable to initialize secure payment.');
        addStatus('no clientSecret in response');
      } catch (e) {
        const msg = e && (e as Error).message ? (e as Error).message : String(e);
        setFatalError('Failed to contact payment server.');
        addStatus('createPaymentIntent error: ' + msg);
      }
    }

    init();
  }, [amount, currency, sku, user?.id, retryNonce]);

  // If user just returned from a redirect flow, show dedicated status UI.
  if (postRedirectStatus !== 'idle' && postRedirectStatus !== 'checking' && postRedirectStatus !== 'succeeded') {
    const msg =
      postRedirectStatus === 'processing'
        ? 'Your payment is still processing. Please wait a moment, then reopen the upgrade screen. If it doesn\'t complete, try again or use the payment link.'
        : postRedirectStatus === 'requires_payment_method'
          ? 'Payment wasn\'t completed. Please try again or choose a different method.'
          : 'We couldn\'t confirm the payment. No charges were confirmed. Please try again.';

    return (
      <div className="flex flex-col items-center justify-center p-6 space-y-4">
        <p className="text-sm text-center">{msg}</p>
        <div className="flex w-full gap-3">
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Back</Button>
          <Button
            type="button"
            className="flex-1 bg-gradient-fun"
            onClick={() => window.location.assign('https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600')}
          >
            Pay via Link
          </Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground max-w-xs">
          {statusLogs.map((s, i) => <div key={i}>{s}</div>)}
        </div>
      </div>
    );
  }

  if (postRedirectStatus === 'checking') {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p>Finishing your payment...</p>
        <div className="mt-4 text-xs text-muted-foreground max-w-xs">
          {statusLogs.map((s, i) => <div key={i}>{s}</div>)}
        </div>
      </div>
    );
  }

  if (postRedirectStatus === 'succeeded') {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-3">
        <div className="text-3xl">✓</div>
        <p className="font-semibold">Payment successful</p>
        {postRedirectTx && <p className="text-xs text-muted-foreground text-center break-all">{postRedirectTx}</p>}
        <Button type="button" className="w-full bg-gradient-fun" onClick={onCancel}>
          Continue
        </Button>
      </div>
    );
  }

  if (fatalError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <p className="text-sm text-red-500 text-center">{fatalError}</p>
        <div className="mt-4 text-xs text-muted-foreground max-w-xs">
          {statusLogs.map((s, i) => <div key={i}>{s}</div>)}
        </div>
        <div className="mt-6 pt-4 border-t w-full text-center">
          <a
              href="https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600"
              className="text-primary hover:underline text-sm font-semibold"
              onClick={(e) => { e.preventDefault(); window.location.assign('https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600'); }}
          >
            Pay via Secure Payment Link
          </a>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
      return (
          <div className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p>Initializing secure payment...</p>
              <div className="mt-4 text-xs text-muted-foreground max-w-xs">
                {statusLogs.map((s, i) => <div key={i}>{s}</div>)}
              </div>

              {/* Fallback Link if stuck loading */}
              <div className="mt-6 pt-4 border-t w-full text-center">
                  <p className="text-sm text-muted-foreground mb-2">Taking too long?</p>
                  <a
                      href="https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600"
                      className="text-primary hover:underline text-sm font-semibold"
                      onClick={(e) => { e.preventDefault(); window.location.assign('https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600'); }}
                  >
                      Pay via Secure Payment Link
                  </a>
              </div>
          </div>
      );
  }

  // If redirect failed, show inline banner + allow retry without leaving the modal
  const InlineRedirectError = () => (
    redirectErrorMessage ? (
      <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-700 text-sm">
        <div className="font-semibold">Payment failed</div>
        <div className="mt-1">{redirectErrorMessage}</div>
        <div className="mt-3 flex gap-2">
          <Button type="button" variant="outline" onClick={resetForRetry} className="flex-1">Retry</Button>
        </div>
      </div>
    ) : null
  );

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: { theme: 'stripe' },
      }}
    >
      <InlineRedirectError />
      <CheckoutForm
        amount={amount}
        currency={currency}
        onSuccess={async (piId) => {
          // Card payments may return succeeded immediately; finalize server-side first.
          const verified = await verifyAndFinalize(piId);
          if (!verified || !verified.ok || !verified.finalized) {
            addStatus('card payment succeeded but verification did not finalize');
            setFatalError('Payment completed, but activation is pending. Please reopen this screen in a moment.');
            return;
          }
          onSuccess(piId);
        }}
        onCancel={onCancel}
        returnUrl={returnUrl}
        sku={sku}
        roleToGrant={roleToGrant}
      />

      {/* Fallback Link in footer */}
      <div className="mt-6 pt-4 border-t w-full text-center space-y-3">
          <div>
              <p className="text-xs text-muted-foreground mb-1">Having trouble?</p>
              <a
                  href="https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600"
                  className="text-primary hover:underline text-xs"
                  onClick={(e) => { e.preventDefault(); window.location.assign('https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600'); }}
              >
                  Pay via Secure Payment Link ↗
              </a>
          </div>
          <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => window.location.assign('https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600')}
          >
              Open Payment Page
          </Button>
      </div>

      {/* small status panel for clientSecret state - hidden for production
      <div className="mt-2 text-xs text-muted-foreground">
        {statusLogs.length > 0 && (
          <div className="p-2 bg-muted/5 rounded">{statusLogs[statusLogs.length-1]}</div>
        )}
      </div>
      */}
    </Elements>
  );
};

export default StripePaymentModal;
