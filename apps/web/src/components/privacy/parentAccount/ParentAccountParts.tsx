/**
 * Presentational building blocks for the parent-account FTUE step.
 *
 * Pure layout shells — no state, no side effects. Kept out of the orchestration
 * component so each piece has a single rendering responsibility.
 */

import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Mail, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BannerState, BannerTone } from './parentAccount.domain';

const BANNER_CLASSES: Record<BannerTone, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-100',
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/40 dark:bg-sky-950/30 dark:text-sky-100',
};

const BANNER_ICONS: Record<BannerTone, typeof Mail> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: Shield,
  info: Mail,
};

export function Banner({ tone, message }: BannerState) {
  const Icon = BANNER_ICONS[tone];

  return (
    <div className={`rounded-2xl border p-4 ${BANNER_CLASSES[tone]}`} role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm font-medium leading-6">{message}</p>
      </div>
    </div>
  );
}

export function FieldShell({
  label,
  id,
  errorMessage,
  errorId,
  children,
}: {
  label: string;
  id: string;
  errorMessage?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">{label}</Label>
      {children}
      {errorMessage ? (
        <p id={errorId} className="text-sm font-medium text-destructive" aria-live="polite">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordInput({
  id,
  value,
  placeholder,
  disabled,
  showPassword,
  onToggleVisibility,
  onChange,
  inputRef,
  describedBy,
}: {
  id: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  showPassword: boolean;
  onToggleVisibility: () => void;
  onChange: (value: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  describedBy?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(describedBy)}
          aria-describedby={describedBy}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-0 top-0 h-full px-3"
          onClick={onToggleVisibility}
          disabled={disabled}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
