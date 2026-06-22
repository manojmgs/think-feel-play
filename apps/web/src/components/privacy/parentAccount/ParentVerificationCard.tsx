/**
 * Main card for the parent-account verification step.
 */

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Banner } from './ParentAccountParts';
import { ParentVerificationAuthSection } from './ParentVerificationAuthSection';
import { ParentVerificationMagicLinkSection } from './ParentVerificationMagicLinkSection';
import type { AccountMode, BannerState, BusyAction, ParentFieldErrors, ParentFormValues } from './parentAccount.domain';
import type { ParentAccountCopy } from '@/components/ftue/ftueComplianceCopy';
import type { ParentVerificationFieldRefs } from './useParentVerificationFormState';

export interface ParentVerificationCardProps {
  copy: ParentAccountCopy;
  mode: AccountMode;
  values: ParentFormValues;
  showPassword: boolean;
  fieldErrors: ParentFieldErrors;
  banner: BannerState | null;
  busyAction: BusyAction;
  isBusy: boolean;
  refs: ParentVerificationFieldRefs;
  toggleShowPassword: () => void;
  toggleMode: () => void;
  handleGoogleContinue: () => Promise<void>;
  handleSendMagicLink: () => Promise<void>;
  handleForgotPassword: () => Promise<void>;
  handlePrimarySubmit: () => Promise<void>;
  updateField: (field: 'fullName' | 'email' | 'password' | 'confirmPassword', value: string) => void;
}

export function ParentVerificationCard({
  copy,
  mode,
  values,
  showPassword,
  fieldErrors,
  banner,
  busyAction,
  isBusy,
  refs,
  toggleShowPassword,
  toggleMode,
  handleGoogleContinue,
  handleSendMagicLink,
  handleForgotPassword,
  handlePrimarySubmit,
  updateField,
}: ParentVerificationCardProps) {
  return (
    <div className="rounded-3xl border bg-card p-5 shadow-xl shadow-black/5 dark:border-white/10 dark:bg-slate-950/80">
      <div className="space-y-4">
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sky-900 dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-sky-100">
          <p className="text-xs font-semibold uppercase tracking-[0.24em]">{copy.whyNeedTitle}</p>
          <p className="mt-2 text-sm leading-6">{copy.whyNeedBody}</p>
        </div>

        {banner ? <Banner tone={banner.tone} message={banner.message} /> : null}

        <Button
          type="button"
          onClick={handleGoogleContinue}
          disabled={isBusy}
          className="h-12 w-full rounded-xl bg-slate-950 text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
        >
          {busyAction === 'google' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {copy.googleButton}
        </Button>

        <div className="relative pt-2">
          <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
          <div className="relative mx-auto w-fit rounded-full border bg-background px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {copy.emailPasswordHeading}
          </div>
        </div>

        <ParentVerificationAuthSection
          copy={copy}
          mode={mode}
          values={values}
          showPassword={showPassword}
          fieldErrors={fieldErrors}
          busyAction={busyAction}
          isBusy={isBusy}
          refs={refs}
          toggleShowPassword={toggleShowPassword}
          toggleMode={toggleMode}
          handleForgotPassword={handleForgotPassword}
          handlePrimarySubmit={handlePrimarySubmit}
          updateField={updateField}
        />

        <div className="relative pt-2">
          <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
          <div className="relative mx-auto w-fit rounded-full border bg-background px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {copy.magicLinkHeading}
          </div>
        </div>

        <ParentVerificationMagicLinkSection
          hint={copy.magicLinkHint}
          buttonLabel={copy.magicLinkButton}
          busyActionIsMagic={busyAction === 'magic'}
          disabled={isBusy}
          onSendMagicLink={handleSendMagicLink}
        />
      </div>
    </div>
  );
}
