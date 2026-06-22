import { useMemo, useState, useEffect } from 'react';
import type { ScenarioQuestion, ScenarioChoice } from '@pequemente/shared/types/scenarioQuestions';
import { useLanguage } from '@/contexts/LanguageContext';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import { Button } from '@/components/ui/button';

// Helper: Extract text from LocalizedString or plain string
const getText = (text: LocalizedString | string, lang: string): string => {
  if (typeof text === 'string') {
    return text;
  }
  // text is LocalizedString
  return (text as Record<string, string>)[lang] || (text as Record<string, string>)['en'] || '';
};

// applyDomainMultiplier will be used when we implement token earning rules.

type Phase = 'scenario' | 'challenge' | 'choices' | 'result' | 'rationale' | 'gate' | 'complete' | 'analysis';

export type ScenarioCardResult = {
  questionId: string;
  choiceId: string;
  attemptNumber: number;
  outcome: ScenarioChoice['outcome'];
  rationale?: string;
};

export type PlanningTokensSession = {
  enabled: boolean;
  available: number;
  max: number;
  spent: number;
  spend: (cost: number, reason: 'retryAfter3rd' | 'strategyHint' | 'challengeMode') => boolean;
  message: string | null;
  setMessage: (msg: string | null) => void;
};

export default function ScenarioCard({
  question,
  onComplete,
  onQuit,
  planningTokens,
}: {
  question: ScenarioQuestion;
  onComplete: (result: ScenarioCardResult) => void;
  onQuit?: () => void;
  planningTokens?: PlanningTokensSession;
}) {
  const { t, language } = useLanguage();
  const [phase, setPhase] = useState<Phase>('scenario');
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [rationale, setRationale] = useState('');
  const [showDeepDive, setShowDeepDive] = useState(false);

  // Reflection gate (canonical): attempts 1–3 free; attempt 4+ requires gate completion to retry.
  const [gateCompleted, setGateCompleted] = useState(false);
  const [gateAnswer1, setGateAnswer1] = useState('');
  const [gateAnswer2, setGateAnswer2] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);

  // Fallback session tokens if parent hasn't provided them yet.
  // This keeps the UI functional while we lift token state to ThinkFeelGame.
  const [fallbackAvailable, setFallbackAvailable] = useState(5);
  const [fallbackSpent, setFallbackSpent] = useState(0);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  const effectivePlanningTokens: PlanningTokensSession | undefined = useMemo(() => {
    if (planningTokens) return planningTokens;
    if (question.ageBand !== '12-15') return undefined;
    return {
      enabled: true,
      available: fallbackAvailable,
      max: 10,
      spent: fallbackSpent,
      message: fallbackMessage,
      setMessage: setFallbackMessage,
      spend: (cost) => {
        if (fallbackAvailable < cost) {
          setFallbackMessage('Not enough planning tokens for that action.');
          return false;
        }
        setFallbackMessage(null);
        setFallbackAvailable((t) => Math.max(0, t - cost));
        setFallbackSpent((s) => s + cost);
        return true;
      },
    };
  }, [planningTokens, question.ageBand, fallbackAvailable, fallbackSpent, fallbackMessage]);

  // Planning Tokens are session-scoped and come from parent for 12–15.
  const tokenEnabled = effectivePlanningTokens?.enabled ?? false;

  // Attempt count storage is per question instance.
  useEffect(() => {
    setPhase('scenario');
    setSelectedChoice(null);
    setAttempts(0);
    setRationale('');
    setShowDeepDive(false);
    setGateCompleted(false);
    setGateAnswer1('');
    setGateAnswer2('');
    setGateError(null);
  }, [question.id]);

  const gateOpen = useMemo(() => {
    // canonical: triggersAfter=3 => gate opens on attempt 4+
    const triggersAfter = question.reflectionGate?.triggersAfter ?? 3;
    // attempts increments immediately when a choice is clicked.
    // Gate should appear after the third attempt completes, before attempt #4.
    return attempts >= triggersAfter;
  }, [attempts, question.reflectionGate?.triggersAfter]);

  const retryCost = useMemo(() => {
    // Spend tokens for retries after 3rd attempt (12–15 only)
    if (!tokenEnabled) return 0;
    // Canonical spend condition: retryAfter3rd = -1 token
    return 1;
  }, [tokenEnabled]);

  const canPickChoice = useMemo(() => {
    // For attempt 4+, require reflection gate completion.
    return !gateOpen || gateCompleted;
  }, [gateOpen, gateCompleted]);

  const reflectionQuestions = useMemo(() => {
    // Use question-supplied gate config if present; otherwise a gentle default.
    const qs = question.reflectionGate?.questions;
    if (qs?.length && qs.length >= 2) return qs.slice(0, 2);
    return [
      { text: "What pattern do you notice in your tries?", required: true as const, minLength: 10 },
      { text: "What will you do differently on the next attempt?", required: true as const, minLength: 10 },
    ];
  }, [question.reflectionGate?.questions]);

  const header = (
    <div className="flex items-center justify-between bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-t-2xl border-b-2 border-purple-200">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">🔍</span>
          <span className="text-sm font-semibold text-purple-600">{t('game.gameModes.logic-detectives.title')}</span>
          <span className="text-xs text-gray-500 px-2 py-1 bg-white rounded-full">{t(`game.${question.difficulty}`) || question.difficulty}</span>
        </div>
        <h2 className="text-xl font-bold text-gray-800">{getText(question.challenge, language)}</h2>
      </div>
      <div className="flex gap-2 items-center">
        {tokenEnabled && (
          <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm border border-purple-200">
            <span className="text-2xl">🪙</span>
            <span className="text-base font-bold text-purple-600">
              {effectivePlanningTokens?.available}/{effectivePlanningTokens?.max}
            </span>
          </div>
        )}
        {onQuit && (
          <Button
            variant="outline"
            onClick={onQuit}
            className="rounded-full bg-white hover:bg-gray-100 border-purple-200"
          >
            Quit
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="game-card space-y-4">
        {header}

        {tokenEnabled && effectivePlanningTokens?.message && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {effectivePlanningTokens.message}
          </div>
        )}

        {phase === 'scenario' && (
          <div className="space-y-3">
            <div className="text-base">{getText(question.scenario.text, language)}</div>
            <div className="flex gap-2">
              <Button onClick={() => setPhase('challenge')}>{t('game.continue')}</Button>
            </div>
          </div>
        )}

        {phase === 'challenge' && (
          <div className="space-y-3">
            <div className="text-base font-medium">{getText(question.challenge, language)}</div>
            <Button onClick={() => setPhase('choices')}>{t('game.showChoices')}</Button>
          </div>
        )}

        {phase === 'choices' && (
          <div className="space-y-3">
            {gateOpen && !gateCompleted && (
              <div className="rounded-xl border p-3 bg-muted/50">
                <div className="font-semibold">{t('game.reflection.title')}</div>
                <div className="text-sm text-muted-foreground">{t('game.reflectionGate.message', { count: 3 })}</div>
                <div className="mt-3">
                  <Button onClick={() => setPhase('gate')}>{t('game.openReflection')}</Button>
                </div>
              </div>
            )}

            {tokenEnabled && gateOpen && gateCompleted && (
              <div className="rounded-xl border p-3 bg-muted/50">
                <div className="font-semibold">{t('game.retryCosts.title')}</div>
                <div className="text-sm text-muted-foreground">{t('game.retryCosts.message', { count: retryCost })}</div>
              </div>
            )}

            {tokenEnabled && (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    // Placeholder: show strategy hint (not a solution)
                    if (!effectivePlanningTokens?.spend(2, 'strategyHint')) return;
                    effectivePlanningTokens?.setMessage(t('game.strategyHint.unlocked'));
                  }}
                >
                  {t('game.strategyHint.label', { count: 2 })}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!effectivePlanningTokens?.spend(3, 'challengeMode')) return;
                    effectivePlanningTokens?.setMessage(t('game.challengeMode.unlocked'));
                  }}
                >
                  {t('game.challengeMode.label', { count: 3 })}
                </Button>
              </div>
            )}

            <div className="grid gap-2">
              {question.choices.map((c) => (
                <Button
                  key={c.id}
                  variant="outline"
                  disabled={!canPickChoice}
                  onClick={() => {
                    if (gateOpen && !gateCompleted) {
                      setPhase('gate');
                      return;
                    }

                    // Token spend gate: on 12–15, retries after the gate cost tokens.
                    // attempts === 3 means we are about to attempt #4 (gated already).
                    if (tokenEnabled && gateOpen && gateCompleted) {
                      if (!effectivePlanningTokens?.spend(retryCost, 'retryAfter3rd')) return;
                    }

                    // clear any prior token message on successful action
                    effectivePlanningTokens?.setMessage(null);

                    setAttempts((a) => a + 1);
                    setSelectedChoice(c);
                    setPhase('result');
                  }}
                  className="justify-start"
                >
                  <span className="mr-2">{c.emoji}</span>
                  {getText(c.action, language)}
                </Button>
              ))}
            </div>
          </div>
        )}

        {phase === 'gate' && (
          <div className="space-y-3">
            <div className="font-semibold">Reflection Gate</div>
            <div className="text-sm text-muted-foreground">
              This isn’t a test. It’s a quick reset so your next attempt is more intentional.
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">{getText(reflectionQuestions[0].text, language)}</div>
              <textarea
                className="w-full border rounded-xl p-3"
                rows={3}
                value={gateAnswer1}
                onChange={(e) => setGateAnswer1(e.target.value)}
                placeholder={t('game.placeholder.oneOrTwoSentences')}
              />

              <div className="text-sm font-medium">{getText(reflectionQuestions[1].text, language)}</div>
              <textarea
                className="w-full border rounded-xl p-3"
                rows={3}
                value={gateAnswer2}
                onChange={(e) => setGateAnswer2(e.target.value)}
                placeholder={t('game.placeholder.oneOrTwoSentences')}
              />
            </div>

            {gateError && <div className="text-sm text-red-600">{gateError}</div>}

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  const min1 = reflectionQuestions[0].minLength ?? 10;
                  const min2 = reflectionQuestions[1].minLength ?? 10;
                  const ok1 = gateAnswer1.trim().length >= min1;
                  const ok2 = gateAnswer2.trim().length >= min2;

                  if (!ok1 || !ok2) {
                    setGateError(t('game.gate.minChars', { count: Math.max(min1, min2) }));
                    return;
                  }

                  setGateError(null);
                  setGateCompleted(true);
                  setPhase('choices');
                }}
              >
                {t('game.unlockRetry')}
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  setPhase('choices');
                }}
              >
                {t('game.back')}
              </Button>
            </div>
          </div>
        )}

        {phase === 'result' && selectedChoice && (
          <div className="space-y-3">
            <div className="text-sm text-muted-foreground">Attempt {attempts}</div>
            <div className="space-y-2">
              <div className="rounded-xl border p-3">
                  <div className="font-semibold">{t('game.whatHappens')}</div>
                <div>{getText(selectedChoice.attemptResult.step1.text, language)}</div>
              </div>
              <div className="rounded-xl border p-3">
                <div className="font-semibold">{t('game.thenWhat')}</div>
                <div>{getText(selectedChoice.attemptResult.step2.text, language)}</div>
              </div>
              <div className="rounded-xl border p-3">
                <div className="font-semibold">{t('game.finalOutcome')}</div>
                <div>{getText(selectedChoice.attemptResult.step3.text, language)}</div>
              </div>
            </div>

            {selectedChoice.attemptResult.tryAgainPrompt && (
              <div className="rounded-xl border p-3 bg-muted/50">
                <div className="font-semibold">{t('game.tryAgainPromptTitle')}</div>
                <div className="text-sm">{getText(selectedChoice.attemptResult.tryAgainPrompt, language)}</div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  // Soft rationale prompt always available
                  setPhase('rationale');
                }}
              >
                {t('game.continue')}
              </Button>
            </div>
          </div>
        )}

        {phase === 'rationale' && selectedChoice && (
          <div className="space-y-3">
            <div className="font-semibold">{t('game.rationale.title')}</div>
            <div className="text-sm text-muted-foreground">{t('game.rationale.subtitle')}</div>
            <textarea
              className="w-full border rounded-xl p-3"
              rows={3}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder={t('game.placeholder.typeOneSentence')}
            />

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  // Soft, non-blocking rationale UX.
                  // For 12–15 with post-solution analysis and an optimal outcome, go to analysis.
                  if (selectedChoice.outcome === 'optimal') {
                    if (question.ageBand === '12-15' && question.postSolutionAnalysis) {
                      setPhase('analysis');
                      return;
                    }
                  }
                  
                  setPhase('complete');
                }}
              >
                {showDeepDive ? t('game.continue') : t('game.seeDeepDiveRationale')}
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  setRationale('');
                  if (selectedChoice.outcome === 'optimal') {
                    if (question.ageBand === '12-15' && question.postSolutionAnalysis) {
                      setPhase('analysis');
                      return;
                    }
                  }
                  setPhase('complete');
                }}
              >
                {t('game.skip')}
              </Button>
            </div>
          </div>
        )}

        {phase === 'analysis' && question.postSolutionAnalysis && (
          <div className="space-y-3">
            <div className="font-semibold">Post-solution insight</div>
            <div className="rounded-xl border p-3 bg-muted/50">{getText(question.postSolutionAnalysis.summary, language)}</div>

            {question.postSolutionAnalysis.deepDive && (
              <div className="space-y-2">
                <Button variant="outline" onClick={() => setShowDeepDive((v) => !v)}>
                  {showDeepDive ? t('game.hideFullBreakdown') : t('game.tapForFullBreakdown')}
                </Button>

                {showDeepDive && (
                  <div className="grid gap-2">
                    <div className="rounded-xl border p-3">
                      <div className="font-semibold">Empathy</div>
                      <div className="text-sm">{getText(question.postSolutionAnalysis.deepDive.empathy.explanation, language)}</div>
                    </div>
                    <div className="rounded-xl border p-3">
                      <div className="font-semibold">Long-term thinking</div>
                      <div className="text-sm">{getText(question.postSolutionAnalysis.deepDive.longTermThinking.explanation, language)}</div>
                    </div>
                    <div className="rounded-xl border p-3">
                      <div className="font-semibold">Fairness</div>
                      <div className="text-sm">{getText(question.postSolutionAnalysis.deepDive.fairness.explanation, language)}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={() => setPhase('complete')}>{t('game.continue')}</Button>
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div className="space-y-3">
            <div className="text-lg font-semibold">Nice work!</div>
            <div className="text-sm text-muted-foreground">
              Your thinking is saved as insights (not scores).
            </div>

            {tokenEnabled && (
              <div className="rounded-xl border p-3 bg-muted/50 text-sm">
                Session token summary: spent <b>{effectivePlanningTokens?.spent ?? 0}</b> token{(effectivePlanningTokens?.spent ?? 0) === 1 ? '' : 's'}.
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (!selectedChoice) return;

                  // Only advance the scenario when the child reaches an optimal outcome.
                  // Suboptimal attempts should loop back to choices.
                  if (selectedChoice.outcome !== 'optimal') {
                    setPhase('choices');
                    return;
                  }

                  onComplete({
                    questionId: question.id,
                    choiceId: selectedChoice.id,
                    attemptNumber: attempts,
                    outcome: selectedChoice.outcome,
                    rationale: rationale.trim().length > 0 ? rationale : undefined,
                  });
                }}
              >
                {selectedChoice?.outcome === 'optimal' ? t('game.nextScenario') : t('game.tryAgain')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
