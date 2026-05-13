/**
 * SchoolAdminSetup — FTUE step for new SchoolAdmins (Sprint 6)
 * Offline-safe: if API fails, toasts an error. Never collects student data.
 */

import React, { useState } from 'react';
import { School, Copy, Check, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ApiClient } from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';

interface SchoolAdminSetupProps {
  onComplete: (schoolId: number, schoolName: string, inviteCode: string) => void;
}

function validateSchoolName(value: string): string {
  if (!value.trim()) return 'School name is required';
  if (value.trim().length < 3) return 'Name must be at least 3 characters';
  if (value.trim().length > 100) return 'Name must be under 100 characters';
  return '';
}

/* ─── Phase: created ─── */
interface CreatedPhaseProps {
  schoolName: string; inviteCode: string; onContinue: () => void;
}
function CreatedPhase({ schoolName, inviteCode, onContinue }: CreatedPhaseProps) {
  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    try { await navigator.clipboard.writeText(inviteCode); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { toast({ title: 'Copy failed', description: `Your code: ${inviteCode}` }); }
  }
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
            <Check className="w-7 h-7 text-green-600" />
          </div>
          <h2 className="text-xl font-bold">Your school is ready!</h2>
          <p className="text-sm text-muted-foreground mt-1">Share this code with teachers so they can join <strong>{schoolName}</strong>.</p>
        </div>
        <Card className="border-2 border-indigo-200 bg-indigo-50/60">
          <CardContent className="flex items-center justify-between py-4 px-5 gap-4">
            <code className="text-2xl font-mono font-bold tracking-[0.3em] text-indigo-700">{inviteCode}</code>
            <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy invite code">
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-indigo-600" />}
            </Button>
          </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground text-center">Teachers enter this code during their sign-up. You can regenerate it from your dashboard.</p>
        <Button className="w-full" onClick={onContinue}>Continue to dashboard <ArrowRight className="ml-2 w-4 h-4" /></Button>
      </div>
    </div>
  );
}

/* ─── Phase: form + orchestrator ─── */
export function SchoolAdminSetup({ onComplete }: SchoolAdminSetupProps) {
  const [schoolName, setSchoolName] = useState('');
  const [nameError, setNameError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [schoolId, setSchoolId] = useState<number | null>(null);

  const isCreated = inviteCode !== '';

  async function handleCreate() {
    const err = validateSchoolName(schoolName);
    if (err) { setNameError(err); return; }
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await (ApiClient as any).schools.createSchool({ name: schoolName.trim() });
      const created = res.data as { id: number; name: string; inviteCode: string };
      setSchoolId(created.id);
      setInviteCode(created.inviteCode);
    } catch {
      toast({ title: 'Could not create school', description: 'Please try again.', variant: 'destructive' });
    } finally { setLoading(false); }
  }

  if (isCreated && schoolId !== null) {
    return <CreatedPhase schoolName={schoolName.trim()} inviteCode={inviteCode} onContinue={() => onComplete(schoolId, schoolName.trim(), inviteCode)} />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-indigo-100 flex items-center justify-center mb-4">
            <School className="w-7 h-7 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold">Set up your school</h2>
          <p className="text-sm text-muted-foreground mt-1">Give your school a name. You'll get an invite code to share with teachers.</p>
        </div>
        <div className="space-y-1.5">
          <Input value={schoolName} onChange={(e) => { setSchoolName(e.target.value); setNameError(validateSchoolName(e.target.value)); }}
            placeholder="e.g. Rosewood Primary School" maxLength={100}
            className={nameError ? 'border-destructive' : ''}
            onKeyDown={(e) => { if (e.key === 'Enter') void handleCreate(); }}
            aria-label="School name" />
          {nameError && <p className="text-xs text-destructive">{nameError}</p>}
        </div>
        <Button className="w-full" onClick={handleCreate} disabled={loading || !schoolName.trim()}>
          {loading && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
          Create school
        </Button>
      </div>
    </div>
  );
}
