import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  DEMO_AGE_BANDS,
  type DemoAgeBand,
  lookupDemoSession,
  type DemoSessionLookupResponse,
} from '@/services/demo/demoSessionApi';
import { DemoWelcomeBack } from './DemoWelcomeBack';

export interface DemoStartScreenSubmitPayload {
  childNickname: string;
  ageBand: DemoAgeBand;
  email?: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  restoredSession?: DemoSessionLookupResponse;
}

interface DemoStartScreenProps {
  onStart: (payload: DemoStartScreenSubmitPayload) => void | Promise<void>;
  onBack: () => void;
}

type DemoLookupState = 'idle' | 'checking' | 'error';

const AGE_BAND_LABELS: Record<DemoAgeBand, string> = {
  '3-5': 'Ages 3–5',
  '5-7': 'Ages 5–7',
  '8-10': 'Ages 8–10',
  '11-13': 'Ages 11–13',
  '14-17': 'Ages 14–17',
};

/** First screen for kid demo starts, including optional email-based restore. */
export const DemoStartScreen = ({ onStart, onBack }: DemoStartScreenProps) => (
  <DemoStartScreenContainer onStart={onStart} onBack={onBack} />
);

function DemoStartScreenContainer({ onStart, onBack }: DemoStartScreenProps) {
  const [childNickname, setChildNickname] = useState('');
  const [ageBand, setAgeBand] = useState<DemoAgeBand>('5-7');
  const [email, setEmail] = useState('');
  const [crossDeviceConsent, setCrossDeviceConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const { lookupState, lookupMessage, restoredSession, clearRestore } = useDemoSessionRestore(
    normalizedEmail,
    crossDeviceConsent,
    hasValidEmail,
  );

  return (
    <DemoStartScreenView
      childNickname={childNickname}
      ageBand={ageBand}
      email={email}
      crossDeviceConsent={crossDeviceConsent}
      marketingConsent={marketingConsent}
      normalizedEmail={normalizedEmail}
      hasValidEmail={hasValidEmail}
      lookupState={lookupState}
      lookupMessage={lookupMessage}
      restoredSession={restoredSession}
      onChildNicknameChange={setChildNickname}
      onAgeBandChange={setAgeBand}
      onEmailChange={setEmail}
      onCrossDeviceConsentChange={setCrossDeviceConsent}
      onMarketingConsentChange={setMarketingConsent}
      onStart={onStart}
      onBack={onBack}
      onStartFresh={clearRestore}
    />
  );
}

interface DemoStartScreenViewProps {
  childNickname: string;
  ageBand: DemoAgeBand;
  email: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  normalizedEmail: string;
  hasValidEmail: boolean;
  lookupState: DemoLookupState;
  lookupMessage: string | null;
  restoredSession: DemoSessionLookupResponse | null;
  onChildNicknameChange: (value: string) => void;
  onAgeBandChange: (value: DemoAgeBand) => void;
  onEmailChange: (value: string) => void;
  onCrossDeviceConsentChange: (value: boolean) => void;
  onMarketingConsentChange: (value: boolean) => void;
  onStart: (payload: DemoStartScreenSubmitPayload) => void | Promise<void>;
  onBack: () => void;
  onStartFresh: () => void;
}

function DemoStartScreenView({
  childNickname,
  ageBand,
  email,
  crossDeviceConsent,
  marketingConsent,
  normalizedEmail,
  hasValidEmail,
  lookupState,
  lookupMessage,
  restoredSession,
  onChildNicknameChange,
  onAgeBandChange,
  onEmailChange,
  onCrossDeviceConsentChange,
  onMarketingConsentChange,
  onStart,
  onBack,
  onStartFresh,
}: DemoStartScreenViewProps) {
  if (restoredSession?.found && restoredSession.childNickname) {
    return (
      <DemoRestorePanel
        childNickname={restoredSession.childNickname}
        insightGenerated={restoredSession.insightGenerated}
        questionsAnswered={restoredSession.questionsAnswered ?? 0}
        onContinue={() => onStart({
          childNickname: restoredSession.childNickname ?? childNickname,
          ageBand: restoredSession.ageBand ?? ageBand,
          email: normalizedEmail,
          crossDeviceConsent: true,
          marketingConsent,
          restoredSession,
        })}
        onStartFresh={onStartFresh}
        onBack={onBack}
      />
    );
  }

  return (
    <DemoStartForm
      childNickname={childNickname}
      ageBand={ageBand}
      email={email}
      crossDeviceConsent={crossDeviceConsent}
      marketingConsent={marketingConsent}
      normalizedEmail={normalizedEmail}
      hasValidEmail={hasValidEmail}
      lookupState={lookupState}
      lookupMessage={lookupMessage}
      restoredSession={restoredSession}
      onChildNicknameChange={onChildNicknameChange}
      onAgeBandChange={onAgeBandChange}
      onEmailChange={onEmailChange}
      onCrossDeviceConsentChange={onCrossDeviceConsentChange}
      onMarketingConsentChange={onMarketingConsentChange}
      onStart={() => onStart({
        childNickname: childNickname.trim(),
        ageBand,
        email: crossDeviceConsent && hasValidEmail ? normalizedEmail : undefined,
        crossDeviceConsent,
        marketingConsent,
      })}
      onBack={onBack}
    />
  );
}

interface DemoRestorePanelProps {
  childNickname: string;
  insightGenerated?: string | null;
  questionsAnswered: number;
  onContinue: () => void;
  onStartFresh: () => void;
  onBack: () => void;
}

function DemoRestorePanel({
  childNickname,
  insightGenerated,
  questionsAnswered,
  onContinue,
  onStartFresh,
  onBack,
}: DemoRestorePanelProps) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <DemoWelcomeBack
        childNickname={childNickname}
        insightGenerated={insightGenerated}
        questionsAnswered={questionsAnswered}
        onContinue={onContinue}
        onStartFresh={onStartFresh}
        onBack={onBack}
      />
    </div>
  );
}

interface DemoStartFormProps {
  childNickname: string;
  ageBand: DemoAgeBand;
  email: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  normalizedEmail: string;
  hasValidEmail: boolean;
  lookupState: DemoLookupState;
  lookupMessage: string | null;
  restoredSession: DemoSessionLookupResponse | null;
  onChildNicknameChange: (value: string) => void;
  onAgeBandChange: (value: DemoAgeBand) => void;
  onEmailChange: (value: string) => void;
  onCrossDeviceConsentChange: (value: boolean) => void;
  onMarketingConsentChange: (value: boolean) => void;
  onStart: () => void;
  onBack: () => void;
}

function DemoStartForm({
  childNickname,
  ageBand,
  email,
  crossDeviceConsent,
  marketingConsent,
  normalizedEmail,
  hasValidEmail,
  lookupState,
  lookupMessage,
  restoredSession,
  onChildNicknameChange,
  onAgeBandChange,
  onEmailChange,
  onCrossDeviceConsentChange,
  onMarketingConsentChange,
  onStart,
  onBack,
}: DemoStartFormProps) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <Card className="w-full max-w-xl rounded-3xl border-2 border-sky-200 bg-white/95 p-6 shadow-xl">
        <div className="space-y-5">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-3xl">🚀</div>
            <h2 className="text-2xl font-black text-slate-900">Start a demo thinking session</h2>
            <p className="text-sm text-slate-600">
              Give your child a nickname, pick their age band, and optionally add your email so this demo can follow you to another device.
            </p>
          </div>

          <div className="space-y-4">
            <DemoNicknameField value={childNickname} onChange={onChildNicknameChange} />
            <DemoAgeBandSelector ageBand={ageBand} onChange={onAgeBandChange} />
            <DemoEmailSection
              email={email}
              crossDeviceConsent={crossDeviceConsent}
              marketingConsent={marketingConsent}
              lookupState={lookupState}
              lookupMessage={lookupMessage}
              restoredSession={restoredSession}
              normalizedEmail={normalizedEmail}
              hasValidEmail={hasValidEmail}
              onEmailChange={onEmailChange}
              onCrossDeviceConsentChange={onCrossDeviceConsentChange}
              onMarketingConsentChange={onMarketingConsentChange}
            />
          </div>

          <DemoStartActions onStart={onStart} onBack={onBack} canStart={Boolean(childNickname.trim()) && (!crossDeviceConsent || hasValidEmail)} />
        </div>
      </Card>
    </div>
  );
}

interface DemoNicknameFieldProps {
  value: string;
  onChange: (value: string) => void;
}

function DemoNicknameField({ value, onChange }: DemoNicknameFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-900" htmlFor="demo-child-nickname">Child nickname</label>
      <Input id="demo-child-nickname" value={value} onChange={(event) => onChange(event.target.value.slice(0, 40))} placeholder="e.g. Maya" />
    </div>
  );
}

interface DemoAgeBandSelectorProps {
  ageBand: DemoAgeBand;
  onChange: (value: DemoAgeBand) => void;
}

function DemoAgeBandSelector({ ageBand, onChange }: DemoAgeBandSelectorProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-slate-900">Age band</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {DEMO_AGE_BANDS.map((band) => (
          <button
            key={band}
            type="button"
            onClick={() => onChange(band)}
            className={`rounded-2xl border-2 px-3 py-3 text-sm font-semibold transition-colors ${ageBand === band ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}
          >
            {AGE_BAND_LABELS[band]}
          </button>
        ))}
      </div>
    </div>
  );
}

interface DemoEmailSectionProps {
  email: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  lookupState: DemoLookupState;
  lookupMessage: string | null;
  restoredSession: DemoSessionLookupResponse | null;
  normalizedEmail: string;
  hasValidEmail: boolean;
  onEmailChange: (value: string) => void;
  onCrossDeviceConsentChange: (value: boolean) => void;
  onMarketingConsentChange: (value: boolean) => void;
}

function DemoEmailSection({
  email,
  crossDeviceConsent,
  marketingConsent,
  lookupState,
  lookupMessage,
  restoredSession,
  normalizedEmail,
  hasValidEmail,
  onEmailChange,
  onCrossDeviceConsentChange,
  onMarketingConsentChange,
}: DemoEmailSectionProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-900" htmlFor="demo-email">Parent email (optional)</label>
      <Input id="demo-email" type="email" value={email} onChange={(event) => onEmailChange(event.target.value)} placeholder="name@example.com" />
      <DemoConsentToggle
        checked={crossDeviceConsent}
        onChange={onCrossDeviceConsentChange}
        label="I want this demo to be restorable on another device with this email."
      />
      <DemoConsentToggle
        checked={marketingConsent}
        onChange={onMarketingConsentChange}
        label="Send gentle reminders about this demo and account setup."
      />
      <DemoLookupStatus lookupState={lookupState} lookupMessage={lookupMessage} restoredSession={restoredSession} normalizedEmail={normalizedEmail} crossDeviceConsent={crossDeviceConsent} hasValidEmail={hasValidEmail} />
    </div>
  );
}

interface DemoConsentToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}

function DemoConsentToggle({ checked, onChange, label }: DemoConsentToggleProps) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1" />
      <span>{label}</span>
    </label>
  );
}

interface DemoLookupStatusProps {
  lookupState: DemoLookupState;
  lookupMessage: string | null;
  restoredSession: DemoSessionLookupResponse | null;
  normalizedEmail: string;
  crossDeviceConsent: boolean;
  hasValidEmail: boolean;
}

function DemoLookupStatus({ lookupState, lookupMessage, restoredSession, normalizedEmail, crossDeviceConsent, hasValidEmail }: DemoLookupStatusProps) {
  return (
    <>
      {lookupState === 'checking' ? <p className="text-xs text-slate-500">Checking for an existing demo…</p> : null}
      {lookupMessage ? <p className="text-xs text-rose-600">{lookupMessage}</p> : null}
      {restoredSession?.found ? <p className="text-xs text-emerald-600">We found a demo you can continue.</p> : null}
      {!crossDeviceConsent && normalizedEmail ? <p className="text-xs text-slate-500">Add consent above if you want this email to unlock demo restore on another device.</p> : null}
      {crossDeviceConsent && normalizedEmail && !hasValidEmail ? <p className="text-xs text-rose-600">Please enter a valid email address to enable cross-device restore.</p> : null}
    </>
  );
}

interface DemoStartActionsProps {
  onStart: () => void;
  onBack: () => void;
  canStart: boolean;
}

function DemoStartActions({ onStart, onBack, canStart }: DemoStartActionsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Button onClick={onStart} disabled={!canStart} className="min-h-12 rounded-2xl bg-sky-600 text-white hover:bg-sky-700">Start demo</Button>
      <Button onClick={onBack} variant="outline" className="min-h-12 rounded-2xl border-2">Back</Button>
    </div>
  );
}

function useDemoSessionRestore(normalizedEmail: string, crossDeviceConsent: boolean, hasValidEmail: boolean): {
  lookupState: DemoLookupState;
  lookupMessage: string | null;
  restoredSession: DemoSessionLookupResponse | null;
  clearRestore: () => void;
} {
  const [lookupState, setLookupState] = useState<DemoLookupState>('idle');
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [restoredSession, setRestoredSession] = useState<DemoSessionLookupResponse | null>(null);

  useEffect(() => {
    if (!crossDeviceConsent || !hasValidEmail) {
      setLookupState('idle');
      setLookupMessage(null);
      setRestoredSession(null);
      return;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      void (async () => {
        if (cancelled) return;
        setLookupState('checking');
        const result = await lookupDemoSession(normalizedEmail);
        if (cancelled) return;
        if (result.error) {
          setLookupState('error');
          setLookupMessage(result.error);
          setRestoredSession(null);
          return;
        }
        setLookupState('idle');
        setLookupMessage(null);
        setRestoredSession(result.data.found ? result.data : null);
      })();
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [crossDeviceConsent, hasValidEmail, normalizedEmail]);

  return {
    lookupState,
    lookupMessage,
    restoredSession,
    clearRestore: () => setRestoredSession(null),
  };
}

