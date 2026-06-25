/**
 * AIPromptHelper — collapsible panel that generates a ready-to-copy AI prompt.
 *
 * Uses the current ageBand, subSkill, bloomLevel, difficulty from wizard context
 * and injects them into the canonical template from doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md.
 *
 * NEVER auto-fills the form. The human author must review and paste.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Copy, Sparkles, Check } from 'lucide-react';
import type { BloomLevel } from '@pequemente/shared/types/bloom';
import type { AgeBand, EQSubSkill } from '@pequemente/shared/schemas/eqUploadSchema';

const EQ_SUBSKILL_NAMES: Record<EQSubSkill, string> = {
  EQ_EMOTION_AWARENESS:    'Emotion Awareness',
  EQ_SELF_AWARENESS:       'Self-Awareness',
  EQ_EMOTION_UNDERSTANDING:'Emotion Understanding',
  EQ_SELF_REGULATION:      'Self-Regulation',
  EQ_EMPATHY:              'Empathy',
  EQ_SOCIAL_SKILLS:        'Social Skills',
  EQ_CONFLICT_RESOLUTION:  'Conflict Resolution',
  EQ_RELATIONSHIPS:        'Relationships',
  EQ_ETHICS:               'Ethics & Values',
  EQ_RESILIENCE:           'Resilience',
};

function buildPrompt(
  ageBand: AgeBand,
  subSkill: EQSubSkill,
  bloomLevel: BloomLevel,
  difficulty: string,
): string {
  const subSkillName = EQ_SUBSKILL_NAMES[subSkill];
  return `You are an expert child psychologist and EQ educator writing a consequence-based social scenario question for the Think-Feel game, part of a Thinking OS platform for children aged ${ageBand}.

## QUESTION METADATA
- Age Band: ${ageBand}
- EQ Sub-skill: ${subSkill} (${subSkillName})
- Bloom Level: ${bloomLevel}
- Difficulty: ${difficulty}

## REQUIREMENTS (NON-NEGOTIABLE)
1. The scenario must feature a relatable child character in a realistic everyday social situation (school, home, playground).
2. Write in 3 languages: English, Hindi (हिंदी), and Spanish (Español). All fields must have all three.
3. Provide exactly ${ageBand === '3-5' ? 3 : ageBand === '6-7' ? 4 : 4} choices.
4. Every choice MUST have:
   - action: what the character chooses to do (verb-first)
   - consequence.immediate: what happens as a direct result (observable)
   - consequence.characterReaction: one of: happy|sad|angry|surprised|calm|frustrated|relieved|worried|proud|confused
   - consequence.situationChange: improves|stays-same|worsens
   - thinkingPattern: internal label for the cognitive strategy (NOT shown to child)
   - helpfulness: 1-5 (5=most helpful, 1=least helpful) — NEVER isCorrect
   - qualityRank: 0-3 (3=best, 0=avoidance) — NEVER isCorrect
5. All text must use child-appropriate language for age ${ageBand}.
6. NEVER use the words "Wrong", "Incorrect", "Bad choice", "Game Over", or award points/badges.
7. ${bloomLevel === 'REMEMBER' ? 'Focus on recognition: can the child NAME what they feel/see?' : ''}
   ${bloomLevel === 'UNDERSTAND' ? 'Focus on EXPLAINING: "why does this happen?"' : ''}
   ${bloomLevel === 'APPLY' ? 'Focus on USING a strategy in a new situation.' : ''}
   ${bloomLevel === 'ANALYZE' ? 'Focus on BREAKING DOWN relationships or causes.' : ''}
   ${bloomLevel === 'EVALUATE' ? 'Focus on JUDGING which approach is better and why.' : ''}
   ${bloomLevel === 'CREATE' ? 'Focus on DESIGNING a new approach or plan.' : ''}
8. Include a reflection block:
   - prompt: open-ended question about what the child observed (NOT "What was the best choice?")
   - insightToReveal: the universal principle in one sentence, no praise.

## OUTPUT FORMAT (strict JSON matching ConsequenceQuestion schema)
Output ONLY valid JSON — no markdown, no comments, no explanation. Match this exact structure:
{
  "id": "eq-{subSkill-lowercase}-{random 3-digit}",
  "scenario": { "setup": { "en": "", "hi": "", "es": "" }, "character": "", "emotion": "" },
  "challenge": { "en": "", "hi": "", "es": "" },
  "choices": [
    {
      "id": "a",
      "action": { "en": "", "hi": "", "es": "" },
      "consequence": {
        "immediate": { "en": "", "hi": "", "es": "" },
        "characterReaction": "",
        "situationChange": "",
        "longTermHint": { "en": "", "hi": "", "es": "" }
      },
      "thinkingPattern": "",
      "helpfulness": 5,
      "qualityRank": 3,
      "emoji": ""
    }
  ],
  "reflection": {
    "prompt": { "en": "", "hi": "", "es": "" },
    "insightToReveal": { "en": "", "hi": "", "es": "" }
  },
  "skill": "empathy",
  "ageGroup": "${ageBand}",
  "difficulty": "${difficulty}",
  "tags": [],
  "mainSkill": "EQ",
  "subSkill": "${subSkill}"
}`;
}

interface AIPromptHelperProps {
  ageBand: AgeBand | '';
  subSkill: EQSubSkill | '';
  bloomLevel: BloomLevel | '';
  difficulty: string;
}

export function AIPromptHelper({ ageBand, subSkill, bloomLevel, difficulty }: AIPromptHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const canGenerate = ageBand && subSkill && bloomLevel && difficulty;
  const prompt = canGenerate
    ? buildPrompt(ageBand as AgeBand, subSkill as EQSubSkill, bloomLevel as BloomLevel, difficulty)
    : '';

  const handleCopy = async () => {
    if (!prompt) return;
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="gap-2 w-full">
          <Sparkles className="w-4 h-4 text-purple-500" />
          AI Prompt Helper — Generate draft question with AI
          <ChevronDown className={`w-4 h-4 ml-auto transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-2">
        <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 space-y-3">
          <div className="flex items-start gap-2">
            <span className="text-purple-600 text-lg">✨</span>
            <div>
              <p className="text-sm font-medium text-purple-800">How to use:</p>
              <ol className="text-xs text-purple-700 list-decimal list-inside space-y-0.5">
                <li>Copy the prompt below</li>
                <li>Paste into ChatGPT / Claude / Gemini</li>
                <li>Review the JSON output carefully</li>
                <li>Paste the JSON into each field manually</li>
              </ol>
              <p className="text-xs text-red-600 mt-1 font-medium">
                ⚠️ AI output is a DRAFT only. You must review every field before submitting.
              </p>
            </div>
          </div>

          {!canGenerate && (
            <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs text-amber-700">
              Complete Step 1 (age band, sub-skill, bloom level, difficulty) to generate the prompt.
              <div className="flex gap-1 mt-1 flex-wrap">
                {!ageBand && <Badge variant="secondary" className="text-xs">Need: Age Band</Badge>}
                {!subSkill && <Badge variant="secondary" className="text-xs">Need: Sub-Skill</Badge>}
                {!bloomLevel && <Badge variant="secondary" className="text-xs">Need: Bloom Level</Badge>}
                {!difficulty && <Badge variant="secondary" className="text-xs">Need: Difficulty</Badge>}
              </div>
            </div>
          )}

          {canGenerate && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-purple-700">Generated Prompt:</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="gap-1 h-7 text-xs"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy Prompt'}
                </Button>
              </div>
              <Textarea
                readOnly
                value={prompt}
                rows={12}
                className="text-xs font-mono bg-white select-all"
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              />
            </>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

