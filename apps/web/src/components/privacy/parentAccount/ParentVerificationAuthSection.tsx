/**
 * Email/password section for the parent-account verification step.
 */

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Banner, FieldShell, PasswordInput } from './ParentAccountParts';
import { PARENT_FIELD_ERROR_IDS, type AccountMode, type BusyAction, type ParentFieldErrors, type ParentFormValues } from './parentAccount.domain';
import type { ParentAccountCopy } from '@/components/ftue/ftueComplianceCopy';
import type { ParentVerificationFieldRefs } from './useParentVerificationFormState';

export interface ParentVerificationAuthSectionProps {
  copy: ParentAccountCopy;
  mode: AccountMode;
  values: ParentFormValues;
  showPassword: boolean;
  fieldErrors: ParentFieldErrors;
  busyAction: BusyAction;
  isBusy: boolean;
  refs: ParentVerificationFieldRefs;
  toggleShowPassword: () => void;
  toggleMode: () => void;
  handleForgotPassword: () => Promise<void>;
  handlePrimarySubmit: () => Promise<void>;
  updateField: (field: 'fullName' | 'email' | 'password' | 'confirmPassword', value: string) => void;
}

export function ParentVerificationAuthSection({
  copy,
  mode,
  values,
  showPassword,
  fieldErrors,
  busyAction,
  isBusy,
  refs,
  toggleShowPassword,
  toggleMode,
  handleForgotPassword,
  handlePrimarySubmit,
  updateField,
}: ParentVerificationAuthSectionProps) {
  return (
    <div className="space-y-4">
      <FieldShell id="parent-full-name" label={copy.fullNameLabel} errorMessage={fieldErrors.fullName} errorId={PARENT_FIELD_ERROR_IDS.fullName}>
        <Input
          ref={refs.fullName}
          id="parent-full-name"
          value={values.fullName}
          placeholder={copy.fullNamePlaceholder}
          onChange={(event) => updateField('fullName', event.target.value)}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.fullName)}
          aria-describedby={fieldErrors.fullName ? PARENT_FIELD_ERROR_IDS.fullName : undefined}
        />
      </FieldShell>

      <FieldShell id="parent-email" label={copy.emailLabel} errorMessage={fieldErrors.email} errorId={PARENT_FIELD_ERROR_IDS.email}>
        <Input
          ref={refs.email}
          id="parent-email"
          type="email"
          value={values.email}
          placeholder={copy.emailPlaceholder}
          onChange={(event) => updateField('email', event.target.value)}
          disabled={isBusy}
          autoComplete="email"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? PARENT_FIELD_ERROR_IDS.email : undefined}
        />
      </FieldShell>

      <FieldShell id="parent-password" label={copy.passwordLabel} errorMessage={fieldErrors.password} errorId={PARENT_FIELD_ERROR_IDS.password}>
        <PasswordInput
          id="parent-password"
          value={values.password}
          placeholder={copy.passwordPlaceholder}
          disabled={isBusy}
          showPassword={showPassword}
          onToggleVisibility={toggleShowPassword}
          onChange={(value) => updateField('password', value)}
          inputRef={refs.password}
          describedBy={fieldErrors.password ? PARENT_FIELD_ERROR_IDS.password : undefined}
        />
      </FieldShell>

      {mode === 'signin' ? (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto px-0 text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
            onClick={handleForgotPassword}
            disabled={isBusy}
          >
            {busyAction === 'reset' ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : null}
            {copy.forgotPasswordLink}
          </Button>
        </div>
      ) : null}

      {mode === 'create' ? (
        <FieldShell id="parent-password-confirm" label={copy.confirmPasswordLabel} errorMessage={fieldErrors.confirmPassword} errorId={PARENT_FIELD_ERROR_IDS.confirmPassword}>
          <PasswordInput
            id="parent-password-confirm"
            value={values.confirmPassword}
            placeholder={copy.confirmPasswordPlaceholder}
            disabled={isBusy}
            showPassword={showPassword}
            onToggleVisibility={toggleShowPassword}
            onChange={(value) => updateField('confirmPassword', value)}
            inputRef={refs.confirmPassword}
            describedBy={fieldErrors.confirmPassword ? PARENT_FIELD_ERROR_IDS.confirmPassword : undefined}
          />
        </FieldShell>
      ) : null}

      <Button type="button" onClick={handlePrimarySubmit} disabled={isBusy} className="h-12 w-full rounded-xl">
        {busyAction === 'password' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {mode === 'create' ? copy.createAccountButton : copy.signInButton}
      </Button>

      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span>{mode === 'create' ? copy.alreadySignedUpPrompt : copy.createNewAccountPrompt}</span>
        <button
          type="button"
          onClick={toggleMode}
          disabled={isBusy}
          className="font-semibold text-foreground underline decoration-dotted underline-offset-4 hover:opacity-80"
        >
          {mode === 'create' ? copy.signInButton : copy.createAccountButton}
        </button>
      </div>
    </div>
  );
}
