import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { PaymentService } from '@/services/PaymentService';

// Load Stripe outside of component
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_PLACEHOLDER');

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
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    console.log('[Stripe Debug]', msg);
    setLogs((s) => [...s.slice(-10), `${new Date().toISOString()}: ${msg}`]);
  };

  useEffect(() => {
    addLog(`stripe-ready: ${!!stripe}, elements-ready: ${!!elements}`);
  }, [stripe, elements]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    addLog('submit clicked');

    if (!stripe || !elements) {
      addLog('stripe or elements not ready');
      setErrorMessage('Payment system not initialized. Please try again.');
      return;
    }

    setProcessing(true);
    addLog('calling stripe.confirmPayment');

    try {
      const result = await stripe.confirmPayment({ elements, redirect: 'if_required' });
      // Stripe returns different shape depending on SDK version
      // Normal: { error } or a PaymentIntent result
      addLog('stripe.confirmPayment returned');

      const error = (result as any).error;
      const paymentIntent = (result as any).paymentIntent || (result as any).payment_intent;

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
        <PaymentElement />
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
              disabled={!stripe || processing}
          >
              {processing ? 'Processing...' : `Pay ${currency.toUpperCase()} ${amount}`}
          </Button>
        </div>
      </form>

      {/* Debug panel - visible in prod for troubleshooting, remove later */}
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

    const addStatus = (s: string) => {
      console.log('[StripePaymentModal]', s);
      setStatusLogs((sarr) => [...sarr.slice(-10), `${new Date().toISOString()}: ${s}`]);
    };

    useEffect(() => {
        // Fetch Secret on mount
        addStatus('fetching clientSecret');
        PaymentService.createPaymentIntent(amount, currency).then(data => {
            if (data?.clientSecret) {
                addStatus('received clientSecret');
                setClientSecret(data.clientSecret);
            } else {
                addStatus('no clientSecret in response');
            }
        }).catch(e => {
            addStatus('createPaymentIntent error: ' + (e && (e as Error).message ? (e as Error).message : String(e)));
        });
    }, [amount, currency]);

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
                        Pay via Secure Payment Link ↗
                    </a>
                </div>
            </div>
        );
    }

    return (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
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

            {/* small status panel for clientSecret state */}
            <div className="mt-2 text-xs text-muted-foreground">
              {statusLogs.length > 0 && (
                <div className="p-2 bg-muted/5 rounded">{statusLogs[statusLogs.length-1]}</div>
              )}
            </div>
        </Elements>
    );
};

export default StripePaymentModal;
