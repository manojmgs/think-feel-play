/**
 * ParentEQUploadPage — Age-locked EQ question authoring page for parents.
 *
 * Reads ?childId= from URL, looks up the child's age band, locks it in the wizard.
 * The parent can submit a question for admin review; progress tables are NEVER written here.
 *
 * Route: /parent/eq-upload?childId=<id>
 */

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Heart, ShieldCheck, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EQQuestionUploadWizard } from '@/components/admin/eq-question-upload/EQQuestionUploadWizard';
import { PinGate } from '@/components/auth/PinGate';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { isParentPinSet, isParentPinVerifiedRecently, PARENT_PIN_STATUS_CHANGED_EVENT } from '@/services/parent/parentPinService';
import type { AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ageToAgeBand(age: number): AgeBand {
  if (age <= 5) return '3-5';
  if (age <= 7) return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-18';
}

interface ChildProfile {
  id: string | number;
  name: string;
  age: number;
  avatar?: string;
}

function resolveChildProfiles(): ChildProfile[] {
  try {
    const raw = browserStorage.getItem('childProfiles');
    if (raw) return JSON.parse(raw) as ChildProfile[];
  } catch { /* ignore */ }
  return [];
}

function readParentPinStatus(): boolean {
  try {
    return isParentPinSet();
  } catch {
    return false;
  }
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function ParentEQUploadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const childId = searchParams.get('childId');
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [hasParentPin, setHasParentPin] = useState(readParentPinStatus);
  const [isPinUnlocked, setIsPinUnlocked] = useState(() => isParentPinVerifiedRecently());

  useEffect(() => {
    const refreshPinStatus = () => setHasParentPin(readParentPinStatus());
    refreshPinStatus();
    window.addEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinStatus);
    return () => window.removeEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinStatus);
  }, []);

  useEffect(() => {
    if (hasParentPin) return;
    navigate('/parent', { replace: true });
  }, [hasParentPin, navigate]);

  useEffect(() => {
    const profiles = resolveChildProfiles();
    if (childId) {
      const found = profiles.find(c => String(c.id) === String(childId));
      if (found) {
        setChild(found);
      } else {
        setNotFound(true);
      }
    } else if (profiles.length > 0) {
      // Fallback: use first child if no childId provided
      setChild(profiles[0]);
    } else {
      setNotFound(true);
    }
  }, [childId]);

  const ageBand: AgeBand = child ? ageToAgeBand(child.age) : '6-7';

  if (!hasParentPin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-md text-center space-y-3">
          <h2 className="text-xl font-bold text-slate-800">Opening parent dashboard</h2>
          <p className="text-sm text-slate-500">Finish parent PIN setup before creating learning scenarios.</p>
        </div>
      </div>
    );
  }

  if (!isPinUnlocked) {
    return (
      <PinGate
        isOpen={true}
        reason="parent_dashboard"
        onSuccess={() => setIsPinUnlocked(true)}
        onCancel={() => navigate('/parent', { replace: true })}
      />
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-md text-center space-y-4">
          <div className="text-5xl">🔍</div>
          <h2 className="text-xl font-bold text-slate-800">Child profile not found</h2>
          <p className="text-slate-500 text-sm">
            Please select a child profile from your dashboard before creating a scenario.
          </p>
          <Button onClick={() => navigate('/parent')} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (successId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-md text-center space-y-4">
          <div className="text-5xl">✨</div>
          <h2 className="text-xl font-bold text-slate-800">Scenario Submitted!</h2>
          <p className="text-slate-600 text-sm">
            Your learning scenario for <strong>{child?.name}</strong> has been submitted for review.
            An educator will check it before it appears in the game.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => { setSuccessId(null); }} className="gap-1">
              Create Another
            </Button>
            <Button onClick={() => navigate('/parent')} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/parent')}
            className="gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-slate-800 text-sm">Create Learning Scenario</h1>
            {child && (
              <p className="text-xs text-slate-500">
                For <strong>{child.name}</strong> · Ages {ageBand}
              </p>
            )}
          </div>
          {child && (
            <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
              {child.avatar || '👦'} Ages {ageBand}
            </Badge>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Explainer cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm text-center space-y-2">
            <Heart className="w-7 h-7 text-pink-500 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">No right or wrong</p>
            <p className="text-xs text-slate-500">Every choice leads somewhere — children explore consequences, not judgment.</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-sm text-center space-y-2">
            <Brain className="w-7 h-7 text-blue-500 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">Age-matched to {child?.name}</p>
            <p className="text-xs text-slate-500">
              All questions are calibrated for ages {ageBand}. Age band is locked and cannot be changed.
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-sm text-center space-y-2">
            <ShieldCheck className="w-7 h-7 text-emerald-500 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">Progress is safe</p>
            <p className="text-xs text-slate-500">Your scenario won't affect {child?.name}'s progress until it's reviewed and played.</p>
          </div>
        </div>

        {/* Role notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 flex items-start gap-2">
          <span className="text-lg leading-none shrink-0">📋</span>
          <div>
            <p className="font-semibold">Submitted for educator review</p>
            <p className="text-xs mt-0.5">
              Your scenario will be reviewed by an educator before appearing in the game.
              All three languages (English, Hindi, Spanish) are required.
            </p>
          </div>
        </div>

        {/* Wizard — age band locked to child's age */}
        <EQQuestionUploadWizard
          creatorType="parent"
          lockedAgeBand={ageBand}
          onSuccess={(id) => setSuccessId(id)}
        />
      </main>
    </div>
  );
}

