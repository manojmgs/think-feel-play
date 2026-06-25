/**
 * EQQuestionPreview — read-only preview rendering the question as it will appear in the game.
 *
 * Displays the scenario, challenge, choices (with helpfulness indicators), and reflection.
 * NEVER shows qualityRank or thinkingPattern to child — only shows consequences.
 */

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EMOTION_EMOJIS, SITUATION_INDICATORS } from '@pequemente/shared/types/consequence';
import type { EmotionType, SituationChange } from '@pequemente/shared/types/consequence';
import type { WizardState } from './EQQuestionUploadWizard';

interface EQQuestionPreviewProps {
  state: WizardState;
  lang?: 'en' | 'hi' | 'es';
}

function ls(val: Record<string, string> | undefined, lang: string): string {
  if (!val) return '—';
  return val[lang] || val['en'] || '—';
}

export function EQQuestionPreview({ state, lang = 'en' }: EQQuestionPreviewProps) {
  const { metadata, scenario, challenge, choices, reflection } = state;

  return (
    <div className="space-y-4">
      {/* Preview language selector notice */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded p-2">
        <span>🔍 Preview — as seen by child. Previewing: <strong>{lang.toUpperCase()}</strong></span>
      </div>

      {/* Metadata badges */}
      <div className="flex gap-2 flex-wrap">
        <Badge variant="outline">📚 Think-Feel</Badge>
        {metadata.subSkill && <Badge variant="outline">🧠 {metadata.subSkill}</Badge>}
        {metadata.ageBand && <Badge variant="outline">👶 Ages {metadata.ageBand}</Badge>}
        {metadata.bloomLevel && <Badge variant="secondary">{metadata.bloomLevel}</Badge>}
        {metadata.difficulty && <Badge>{metadata.difficulty}</Badge>}
      </div>

      {/* Scenario */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">
              {EMOTION_EMOJIS[(scenario.emotion as EmotionType) || 'calm']}
            </span>
            <span className="font-bold">{scenario.character || 'Character'}</span>
          </div>
          <p className="text-sm leading-relaxed">
            {ls(scenario.setup as any, lang)}
          </p>
        </CardContent>
      </Card>

      {/* Challenge */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
        <p className="font-semibold text-sm">
          💭 {ls(challenge as any, lang)}
        </p>
      </div>

      {/* Choices */}
      <div className="space-y-2">
        {choices.map((choice, idx) => {
          const situationChange = choice.consequence.situationChange;
          const indicator = situationChange
            ? SITUATION_INDICATORS[situationChange as SituationChange]
            : null;
          return (
            <Card key={idx} className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-3 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                  {choice.id || String.fromCharCode(97 + idx)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{ls(choice.action as any, lang)}</p>
                  {choice.consequence.situationChange && (
                    <div className="mt-1.5 text-xs text-muted-foreground rounded-md bg-muted/30 p-1.5">
                      <span>→ {ls(choice.consequence.immediate as any, lang)}</span>
                      {indicator && (
                        <span className={`ml-2 ${indicator.color}`}>
                          {indicator.emoji} {indicator.label}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {choice.emoji && <span className="text-xl shrink-0">{choice.emoji}</span>}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Reflection */}
      {(reflection.prompt.en || reflection.insightToReveal.en) && (
        <Card className="bg-indigo-50 border-indigo-200">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">
              🪞 Reflection
            </p>
            {reflection.prompt.en && (
              <p className="text-sm italic">"{ls(reflection.prompt as any, lang)}"</p>
            )}
            {reflection.insightToReveal.en && (
              <p className="text-xs text-indigo-600 font-medium">
                💡 {ls(reflection.insightToReveal as any, lang)}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completeness check */}
      <ComplianceChecklist state={state} />
    </div>
  );
}

function ComplianceChecklist({ state }: { state: WizardState }) {
  const checks: { label: string; pass: boolean }[] = [
    { label: 'Age band set', pass: !!state.metadata.ageBand },
    { label: 'Sub-skill set', pass: !!state.metadata.subSkill },
    { label: 'Bloom level set', pass: !!state.metadata.bloomLevel },
    { label: 'Scenario has en+hi+es', pass: !!(state.scenario.setup as any)?.en && !!(state.scenario.setup as any)?.hi && !!(state.scenario.setup as any)?.es },
    { label: 'Challenge has en+hi+es', pass: !!(state.challenge as any)?.en && !!(state.challenge as any)?.hi && !!(state.challenge as any)?.es },
    { label: 'Min 2 choices', pass: state.choices.length >= 2 },
    { label: 'All choices have qualityRank', pass: state.choices.every(c => c.qualityRank !== null) },
    { label: 'All choices have helpfulness', pass: state.choices.every(c => c.helpfulness !== null) },
    { label: 'No isCorrect field', pass: state.choices.every(c => !('isCorrect' in c)) },
    { label: 'Reflection present (8+)', pass: ['8-10', '11-13', '14-18'].includes(state.metadata.ageBand as string) ? !!(state.reflection.prompt as any)?.en : true },
  ];

  const allPass = checks.every(c => c.pass);

  return (
    <div className={`rounded-xl border p-3 ${allPass ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
      <p className={`text-xs font-semibold mb-2 ${allPass ? 'text-emerald-700' : 'text-amber-700'}`}>
        {allPass ? '✅ Pre-ship checklist passed' : '⚠️ Pre-ship checklist — issues found'}
      </p>
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {checks.map(c => (
          <div key={c.label} className="flex items-center gap-1 text-xs">
            <span>{c.pass ? '✅' : '❌'}</span>
            <span className={c.pass ? 'text-emerald-700' : 'text-red-600'}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

