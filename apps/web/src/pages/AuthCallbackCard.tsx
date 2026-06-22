import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AuthCallbackCardProps {
  errorMessage: string | null;
  onHome: () => void;
  onLogin: () => void;
  onRetry?: () => void;
}

/** Presentational status card for the auth callback flow. */
export function AuthCallbackCard({ errorMessage, onHome, onLogin, onRetry }: AuthCallbackCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-3">
          {errorMessage ? <AlertCircle className="h-6 w-6 text-destructive" /> : <Loader2 className="h-6 w-6 animate-spin text-primary" />}
          <h1 className="text-xl font-semibold">{errorMessage ? 'Sign-in needs one more step' : 'Finishing sign-in…'}</h1>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">{errorMessage ?? 'Please wait while we safely restore your session.'}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          {errorMessage && onRetry ? (
            <Button className="flex-1" onClick={onRetry}>Try again</Button>
          ) : null}
          <Button className="flex-1" variant={errorMessage && onRetry ? 'outline' : 'default'} onClick={onHome}>Go home</Button>
          <Button className="flex-1" variant="outline" onClick={onLogin}>Open sign-in</Button>
        </div>
      </div>
    </div>
  );
}

