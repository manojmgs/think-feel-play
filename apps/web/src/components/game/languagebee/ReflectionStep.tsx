// @languagebee-mode
/**
 * LanguageBee — ReflectionStep (MODULE-OWNED metacognition UI).
 *
 * Renders the developmentally-correct reflection modality resolved purely from
 * the child's age band. It NEVER judges: every response (including a skip) is
 * celebrated. Reflection NEVER blocks the session — `onComplete` always fires.
 *
 * Modes (instructions §16):
 *   - confidence / know-guess / strategy → tap an option (one-hand, large targets)
 *   - text (11-17)                       → optional textarea
 *
 * TTS (instructions §18): auto-played & blocking-friendly for 3-7; silent for 8+.
 * Dependency-free of app-wide services (no SkillPillarId, AnalyticsService,
 * RealWorldBridge, tiers) so it travels with a detached LanguageBee app.
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { speakText, stopSpeaking } from '@/lib/tts';
import type { AgeBand, TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';
import {
  resolveReflectionMode,
  shouldAutoPlayReflectionTts,
  resolveReflectionContent,
  type ReflectionResult,
} from './engine/reflection';

interface ReflectionStepProps {
  ageBand: AgeBand;
  /** Support (known) language for prompt copy + TTS voice. */
  supportLanguage: string;
  /** Session this reflection belongs to (for dashboard joins). */
  sessionId?: string;
  language?: TargetLanguage;
  cefrLevel?: CEFRLevel;
  /** Fires for every outcome — a real response OR a skip. Never blocks. */
  onComplete: (result: ReflectionResult) => void;
}

export function ReflectionStep({
  ageBand,
  supportLanguage,
  sessionId,
  language,
  cefrLevel,
  onComplete,
}: ReflectionStepProps) {
  const mode = useMemo(() => resolveReflectionMode(ageBand), [ageBand]);
  const content = useMemo(
    () => resolveReflectionContent(mode, supportLanguage),
    [mode, supportLanguage],
  );

  const [startedAt] = useState(() => Date.now());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  // Auto-play the prompt for young children who cannot yet read fluently.
  useEffect(() => {
    if (!shouldAutoPlayReflectionTts(ageBand)) return;
    speakText(`${content.title}. ${content.subtitle}`, supportLanguage);
    return () => stopSpeaking();
  }, [ageBand, content.title, content.subtitle, supportLanguage]);

  const finish = useCallback(
    (result: Omit<ReflectionResult, 'reflectionTimeMs' | 'createdAtIso' | 'ageBand' | 'mode' | 'sessionId' | 'language' | 'cefrLevel'>) => {
      stopSpeaking();
      onComplete({
        ...result,
        mode,
        ageBand,
        reflectionTimeMs: Date.now() - startedAt,
        createdAtIso: new Date().toISOString(),
        sessionId,
        language,
        cefrLevel,
      });
    },
    [mode, ageBand, startedAt, sessionId, language, cefrLevel, onComplete],
  );

  const celebrateThen = useCallback(
    (result: Parameters<typeof finish>[0]) => {
      setCelebrating(true);
      window.setTimeout(() => finish(result), 1200);
    },
    [finish],
  );

  const handleOption = useCallback(
    (id: string) => {
      if (celebrating) return;
      setSelectedId(id);
      celebrateThen({ responseId: id, engaged: true, skipped: false });
    },
    [celebrating, celebrateThen],
  );

  const handleTextDone = useCallback(() => {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      // Empty text = skip, still celebrated, never judged.
      finish({ engaged: false, skipped: true });
      return;
    }
    celebrateThen({ responseText: trimmed, engaged: true, skipped: false });
  }, [text, finish, celebrateThen]);

  const handleSkip = useCallback(() => {
    finish({ engaged: false, skipped: true });
  }, [finish]);

  const isText = mode === 'text';

  return (
    <Card className="mx-auto w-full max-w-md p-6 text-center">
      <AnimatePresence mode="wait">
        {celebrating ? (
          <motion.div
            key="celebrate"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[12rem] flex-col items-center justify-center gap-3"
          >
            <span className="text-5xl" role="img" aria-hidden>🧠</span>
            <p className="text-lg font-semibold">{content.celebrate}</p>
          </motion.div>
        ) : (
          <motion.div
            key="prompt"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-4"
          >
            <header className="space-y-1">
              <h2 className="text-xl font-bold">{content.title}</h2>
              <p className="text-sm text-muted-foreground">{content.subtitle}</p>
            </header>

            {isText ? (
              <div className="flex flex-col gap-3">
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder={content.placeholder}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-input bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  aria-label={content.title}
                />
                <div className="flex items-center justify-between gap-2">
                  <Button variant="ghost" onClick={handleSkip}>
                    {content.skipLabel}
                  </Button>
                  <Button onClick={handleTextDone}>{content.doneLabel}</Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {content.options.map(opt => (
                  <Button
                    key={opt.id}
                    variant={selectedId === opt.id ? 'default' : 'outline'}
                    onClick={() => handleOption(opt.id)}
                    className="h-auto min-h-[3rem] justify-start gap-3 py-3 text-base"
                  >
                    <span className="text-2xl" role="img" aria-hidden>{opt.emoji}</span>
                    <span>{opt.label}</span>
                  </Button>
                ))}
                <Button variant="ghost" onClick={handleSkip} className="mt-1">
                  {content.skipLabel}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
