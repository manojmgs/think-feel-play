import { useState, useEffect } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { PaymentService } from '@/services/PaymentService';

// Load Stripe outside of component (preferred) — but allow runtime init when missing
let publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;

// TEMPORARY CLIENT FALLBACK (only publishable key, safe for client):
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
let stripePromise: Promise<Stripe | null> = isValidPublishableKey(publishableKey)
  ? loadStripe(publishableKey!)
  : Promise.resolve(null);

// Runtime helper: attempt to fetch publishable key from server endpoint
async function fetchPublishableKeyRuntime(): Promise<string | null> {
  try {
    const resp = await fetch('/.netlify/functions/stripe-publishable-key');
    if (!resp.ok) return null;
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

type CreatePaymentIntentResponse =
  | { clientSecret: string }
  | { error: string; hint?: string }
  | null;

interface CheckoutFormProps {
  amount: number;
  currency: string;
  onSuccess: (transactionId: string) => void;
  onCancel: () => void;
}

const CheckoutForm = ({ amount, currency, onSuccess, onCancel }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isElementReady, setIsElementReady] = useState(false); // New state

  const addLog = (msg: string) => {
    console.log('[Stripe Debug]', msg);
  };

  useEffect(() => {
    addLog(`stripe-ready: ${!!stripe}, elements-ready: ${!!elements}`);
  }, [stripe, elements]);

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

      const result = (await stripe.confirmPayment({ elements, redirect: 'if_required' })) as unknown as ConfirmPaymentResult;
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
    <div>
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <PaymentElement
            onReady={() => {
                addLog('PaymentElement fired onReady');
                setIsElementReady(true);
            }}
        />
        {errorMessage && <div className="text-red-500 text-sm mt-2">{errorMessage}</div>}

        <div className="flex gap-3 pt-4">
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
              className="flex-1 bg-gradient-fun"
              disabled={!stripe || processing || !isElementReady}
          >
              {processing ? 'Processing...' : `Pay ${currency.toUpperCase()} ${amount}`}
          </Button>
        </div>
      </form>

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
}

const StripePaymentModal = ({ amount, currency, onSuccess, onCancel }: StripePaymentModalProps) => {
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [statusLogs, setStatusLogs] = useState<string[]>([]);
    const [fatalError, setFatalError] = useState<string | null>(null);

    const addStatus = (s: string) => {
      console.log('[StripePaymentModal]', s);
      setStatusLogs((sarr) => [...sarr.slice(-10), `${new Date().toISOString()}: ${s}`]);
    };

    useEffect(() => {
        async function init() {
            // Try runtime fetch first (always) to prefer server-configured key (helps key rotation & hotfixing)
            addStatus('attempting runtime fetch for publishable key');
            try {
              const runtimeKey = await fetchPublishableKeyRuntime();
              if (runtimeKey && isValidPublishableKey(runtimeKey)) {
                publishableKey = runtimeKey;
                stripePromise = loadStripe(publishableKey!);
                addStatus('runtime publishable key obtained (primary)');
              } else {
                addStatus('runtime publishable key not available or invalid');
                // If build-time key is valid, use it
                if (isValidPublishableKey(publishableKey)) {
                  stripePromise = loadStripe(publishableKey!);
                  addStatus('using build-time publishable key');
                } else if (isValidPublishableKey(CLIENT_FALLBACK_PUBLISHABLE_KEY)) {
                  // Use client fallback as a last resort (temporary)
                  publishableKey = CLIENT_FALLBACK_PUBLISHABLE_KEY;
                  stripePromise = loadStripe(publishableKey!);
                  addStatus('using CLIENT_FALLBACK_PUBLISHABLE_KEY as temporary fallback');
                }
              }
            } catch (e) {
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

            // Fetch Secret on mount
            addStatus('fetching clientSecret');
            try {
              const data = await PaymentService.createPaymentIntent(amount, currency);
              if (data && 'clientSecret' in data && data.clientSecret) {
                  addStatus('received clientSecret');
                  setClientSecret(data.clientSecret);
                  return;
              }

              // If server returned an error payload, surface it.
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
    }, [amount, currency]);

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
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline text-sm font-semibold"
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
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline text-sm font-semibold"
                    >
                        Pay via Secure Payment Link
                    </a>
                </div>
            </div>
        );
    }

    return (
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            // Keep the mobile UI clean and reduce surprises.
            appearance: { theme: 'stripe' },
          }}
        >
            <CheckoutForm
                amount={amount}
                currency={currency}
                onSuccess={onSuccess}
                onCancel={onCancel}
            />

            {/* Fallback Link in footer */}
            <div className="mt-6 pt-4 border-t w-full text-center space-y-3">
                <div>
                    <p className="text-xs text-muted-foreground mb-1">Having trouble?</p>
                    <a
                        href="https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600"
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline text-xs"
                    >
                        Pay via Secure Payment Link ↗
                    </a>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => window.open("https://buy.stripe.com/28EdR3b6i6FI6ya8rJ9R600", "_blank")}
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
