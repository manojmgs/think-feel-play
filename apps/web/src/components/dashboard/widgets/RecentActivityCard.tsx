import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ConversationPill } from './ConversationPill';
import { EQSessionReportModal } from './EQSessionReportModal';
import { SessionReportService } from '@/services/dashboard/SessionReportService';
import type { UnifiedGameSession } from '@/services/game/UnifiedSessionService';
import {
  getPilotSupportLanguage,
  isPilotLanguage,
} from '@/components/game/languagebee/domain/pilotConfig';

export interface RecentSessionData {
  id: string;
  gameType: string;
  date: string;
  score: number;
  duration: number;
  skillsPracticed: string[];
  /** Full unified session — present when loaded from UnifiedSessionService. */
  rawSession?: UnifiedGameSession;
  /** Child's display name — used for personalised report copy. */
  childName?: string;
}

// Helper to format "2 hours ago"
function timeAgo(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

/** Language-session metadata persisted by createLanguageBeeSession. */
interface LanguageSessionMeta {
  language: string;
  supportLanguage: string | null;
  cefrLevel: string | null;
  newCefrLevel: string | null;
  practiceMode: 'adaptive' | 'focused-practice' | 'review';
  practicedCefrLevel: string | null;
  adaptiveCefrLevel: string | null;
  reviewWords: ReviewWordMeta[];
  leveledUp: boolean;
  leveledDown: boolean;
  /** Canonical brain skill trained this session (e.g. 'grammar'); drives the practice-area badge. */
  brainSkill: string | null;
}

interface ReviewWordMeta {
  wordId: string;
  word: string;
  definition: string;
}

const LANGUAGE_LABELS: Record<string, { flag: string; name: string }> = {
  en: { flag: '🇬🇧', name: 'English' },
  es: { flag: '🇪🇸', name: 'Spanish' },
  fr: { flag: '🇫🇷', name: 'French' },
  hi: { flag: '🇮🇳', name: 'Hindi' },
};

/** Safely extract language metadata from a unified session, if present. */
function readLanguageMeta(session: RecentSessionData): LanguageSessionMeta | null {
  const raw = session.rawSession?.metadata?.language as Partial<LanguageSessionMeta> | undefined;
  if (!raw || typeof raw.language !== 'string') return null;
  return {
    language: raw.language,
    supportLanguage: typeof raw.supportLanguage === 'string' ? raw.supportLanguage : null,
    cefrLevel: raw.cefrLevel ?? null,
    newCefrLevel: raw.newCefrLevel ?? raw.cefrLevel ?? null,
    practiceMode: raw.practiceMode ?? 'adaptive',
    practicedCefrLevel: raw.practicedCefrLevel ?? raw.cefrLevel ?? null,
    adaptiveCefrLevel: raw.adaptiveCefrLevel ?? raw.cefrLevel ?? null,
    reviewWords: readReviewWords(raw.reviewWords),
    leveledUp: raw.leveledUp ?? false,
    leveledDown: raw.leveledDown ?? false,
    brainSkill: typeof raw.brainSkill === 'string' ? raw.brainSkill : null,
  };
}

function practiceDirectionLabel(meta: LanguageSessionMeta): string | null {
  const targetName = LANGUAGE_LABELS[meta.language]?.name;
  const supportCode = meta.supportLanguage
    ?? (isPilotLanguage(meta.language) ? getPilotSupportLanguage(meta.language) : null);
  const supportName = supportCode ? LANGUAGE_LABELS[supportCode]?.name : null;
  return targetName && supportName
    ? `${targetName} practice with ${supportName} help`
    : null;
}

function readReviewWords(value: unknown): ReviewWordMeta[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return [];
    const record = item as Record<string, unknown>;
    if (typeof record.wordId !== 'string' || typeof record.word !== 'string') return [];
    return [{
      wordId: record.wordId,
      word: record.word,
      definition: typeof record.definition === 'string' ? record.definition : '',
    }];
  });
}

function formatReviewWords(words: ReviewWordMeta[]): string | null {
  if (words.length === 0) return null;
  const names = words.slice(0, 2).map((word) => word.word).join(', ');
  const extra = words.length > 2 ? ` +${words.length - 2}` : '';
  return `Practice again: ${names}${extra}`;
}

/** True when the child completed a metacognition (reflection) step for this session. */
function readReflected(session: RecentSessionData): boolean {
  return session.rawSession?.metadata?.reflected === true;
}

// Generate prompt based on game type and skills
function generatePrompt(session: RecentSessionData): string {
  const game = session.gameType.toLowerCase();

  if (game.includes('hanoi')) {
    return "How did you figure out which ring to move first?";
  }
  if (game.includes('sudoku')) {
    return "What pattern helped you find the missing pieces?";
  }
  if (game.includes('language') || game.includes('bee')) {
    return "Can you teach me a new word you learned today?";
  }
  if (game.includes('think') || game.includes('feel')) {
    return "How did the character feel when that happened?";
  }
  if (game.includes('santa')) {
    return "How did you plan the best route for Santa?";
  }

  return `What was the most fun part of ${session.gameType.replace(/-/g, ' ')}?`;
}

export function RecentActivityCard({ session }: { session: RecentSessionData }) {
  const [showReport, setShowReport] = useState(false);
  const prompt = generatePrompt(session);
  const languageMeta = readLanguageMeta(session);
  const directionLabel = languageMeta ? practiceDirectionLabel(languageMeta) : null;
  const reviewWordsLabel = languageMeta ? formatReviewWords(languageMeta.reviewWords) : null;
  const reflected = readReflected(session);

  // Build report eagerly — only real work if rawSession has eqDetail
  const report = session.rawSession
    ? SessionReportService.buildReport(session.rawSession, session.childName ?? 'your child')
    : null;
  const hasEQReport = report?.hasRichDetail === true;

  // Clamp score to 0-100 range to prevent display bugs
  const displayScore = Math.max(0, Math.min(100, session.score));

  // Mapping game types to nice names & emojis
  const gameDisplay: Record<string, {name: string, emoji: string}> = {
    'tower-hanoi': { name: 'Tower of Hanoi', emoji: '🗼' },
    'spanish-sudoku': { name: 'Language Sudoku', emoji: '🌍' },
    'languagebee': { name: 'Language Bee', emoji: '🐝' },
    'languagebee-flashcard': { name: 'Word Match', emoji: '🃏' },
    'languagebee-sentence-builder': { name: 'Grammar Quest', emoji: '🏗️' },
    'meanings': { name: 'Word Recall', emoji: '🧠' },
    'think-feel': { name: 'Think & Feel', emoji: '❤️' },
    'logic-detectives': { name: 'Logic Detectives', emoji: '🔍' },
    'santa-delivery': { name: "Santa's Delivery", emoji: '🎅' },
  };

  const display = gameDisplay[session.gameType] || {
    name: session.gameType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    emoji: '🎮'
  };

  return (
    <>
      <Card className="p-4 mb-3 border-l-4 border-l-indigo-400 shadow-sm relative overflow-hidden bg-white">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{display.emoji}</span>
            <div>
              <h4 className="font-bold text-slate-800 text-sm leading-tight">{display.name}</h4>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                 <Clock className="w-3 h-3" />
                 <span>{Math.ceil(session.duration / 60)} min</span>
                 <span>•</span>
                 <span className={displayScore >= 80 ? "text-green-600 font-bold" : "text-slate-600"}>
                   Score: {displayScore}%
                 </span>
              </div>
            </div>
          </div>
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
            {timeAgo(session.date)}
          </span>
        </div>

        {session.skillsPracticed && session.skillsPracticed.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3 ml-9">
            {session.skillsPracticed.slice(0, 3).map((skill, i) => (
               <Badge key={i} variant="secondary" className="text-[10px] h-5 bg-slate-100 text-slate-600 font-normal">
                 {skill.replace(/_/g, ' ')}
               </Badge>
            ))}
          </div>
        )}

        {/* Language-session detail: which language + CEFR level the child practised */}
        {languageMeta && (
          <div className="flex flex-wrap items-center gap-1 mb-3 ml-9">
            {directionLabel && (
              <p className="w-full text-xs text-slate-600">{directionLabel}</p>
            )}
            <Badge variant="secondary" className="text-[10px] h-5 bg-indigo-50 text-indigo-700 font-medium">
              {(LANGUAGE_LABELS[languageMeta.language]?.flag ?? '🌍')}{' '}
              {LANGUAGE_LABELS[languageMeta.language]?.name ?? languageMeta.language.toUpperCase()}
            </Badge>
            {languageMeta.newCefrLevel && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-purple-50 text-purple-700 font-bold">
                {languageMeta.newCefrLevel}
              </Badge>
            )}
            {languageMeta.brainSkill === 'grammar' && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-emerald-50 text-emerald-700 font-medium">
                📐 Grammar
              </Badge>
            )}
            {languageMeta.practiceMode === 'focused-practice' && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-blue-50 text-blue-700 font-medium">
                Focused practice
              </Badge>
            )}
            {languageMeta.practiceMode === 'review' && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-amber-50 text-amber-700 font-medium">
                Review practice
              </Badge>
            )}
            {languageMeta.leveledUp && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-green-50 text-green-700 font-medium">
                ⬆ Leveled up
              </Badge>
            )}
            {languageMeta.leveledDown && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-amber-50 text-amber-700 font-medium">
                Easier words for confidence
              </Badge>
            )}
            {reviewWordsLabel && (
              <Badge variant="secondary" className="text-[10px] h-5 bg-blue-50 text-blue-700 font-medium">
                {reviewWordsLabel}
              </Badge>
            )}
          </div>
        )}

        {/* Metacognition: the child reflected on HOW they learned this session */}
        {reflected && (
          <div className="flex flex-wrap items-center gap-1 mb-3 ml-9">
            <Badge variant="secondary" className="text-[10px] h-5 bg-sky-50 text-sky-700 font-medium">
              🧠 Reflected
            </Badge>
          </div>
        )}

        {/* EQ rich report button — shown only for Think-Feel sessions with full detail */}
        {hasEQReport && (
          <motion.button
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setShowReport(true)}
            className="w-full ml-0 mb-2 flex items-center justify-between bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-xl px-3 py-2 text-left hover:from-purple-100 hover:to-indigo-100 transition-all group"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">💜</span>
              <div>
                <p className="text-xs font-bold text-purple-800 leading-tight">View Emotional Learning Report</p>
                <p className="text-[10px] text-purple-500">Skills practiced • Choices made • Conversation starters</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-purple-400 group-hover:translate-x-0.5 transition-transform" />
          </motion.button>
        )}

        {/* Contextual Conversation Pill */}
        <div className="ml-1">
          <ConversationPill
            prompt={prompt}
            gameType={session.gameType}
            onMarkAsked={() => console.log('Asked about session:', session.id)}
          />
        </div>
      </Card>

      {/* EQ report modal */}
      {showReport && hasEQReport && report.hasRichDetail && (
        <EQSessionReportModal
          report={report}
          childName={session.childName ?? 'your child'}
          onClose={() => setShowReport(false)}
        />
      )}
    </>
  );
}

