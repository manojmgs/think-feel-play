import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { ArrowRight, Eye, Lightbulb, Clock, MessageCircle } from 'lucide-react';

/**
 * ReflectionGate Component - Per MASTER_DESIGN_FRAMEWORK
 *
 * Triggers after 2-3 consecutive less-helpful choices (per ages 8-10 rules).
 *
 * Framework Quote: "Use reflection gates after 2-3 failed attempts"
 * Framework Quote: "Reflection over Repetition"
 *
 * Purpose:
 * - Pause the game to encourage meta-cognition
 * - Ask "What did you notice?" not "What went wrong?"
 * - Enable self-discovery, not punishment
 */

interface ReflectionChoice {
  id: string;
  questionIndex: number;
  choiceText: string;
  consequence: string;
  wasHelpful: boolean;
}

export interface ReflectionGateProps {
  /** Recent choices that led to this reflection gate */
  recentChoices: ReflectionChoice[];
  /** Callback when reflection is complete */
  onContinue: (reflectionResponse: ReflectionResponse) => void;
  /** Player's name for personalization */
  playerName?: string;
  /** Current skill being practiced */
  currentSkill?: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
}

export interface ReflectionResponse {
  /** What the child noticed */
  noticeOption: string;
  /** What they want to try differently (optional) */
  changeStrategy?: string;
  /** Time spent reflecting in ms */
  reflectionTimeMs: number;
  /** Whether they engaged meaningfully */
  meaningfulEngagement: boolean;
}

// Reflection options - informational, not judgmental
const NOTICE_OPTIONS = [
  { id: 'character-upset', emoji: '😟', text: 'The character seemed upset' },
  { id: 'situation-harder', emoji: '🔄', text: 'The situation got more difficult' },
  { id: 'chose-quickly', emoji: '⚡', text: 'I chose quickly without thinking' },
  { id: 'didnt-read', emoji: '📖', text: "I didn't read all the options" },
  { id: 'something-else', emoji: '💭', text: 'Something else...' },
];

// Strategy options - forward-looking, not backward-blaming
const STRATEGY_OPTIONS = [
  { id: 'read-carefully', emoji: '👀', text: 'Read more carefully' },
  { id: 'think-feelings', emoji: '❤️', text: 'Think about how others feel' },
  { id: 'take-time', emoji: '🐢', text: 'Take more time before choosing' },
  { id: 'look-consequences', emoji: '🔮', text: 'Think about what might happen' },
];

const ReflectionGate = ({
  recentChoices,
  onContinue,
  playerName = 'Friend',
  currentSkill,
}: ReflectionGateProps) => {
  const { t } = useLanguage();
  const { playClick } = useSoundEffects();

  const [step, setStep] = useState<'notice' | 'strategy' | 'ready'>('notice');
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [startTime] = useState(Date.now());

  const handleNoticeSelect = (optionId: string) => {
    playClick();
    setSelectedNotice(optionId);
  };

  const handleStrategySelect = (optionId: string) => {
    playClick();
    setSelectedStrategy(optionId);
  };

  const handleContinueToStrategy = () => {
    playClick();
    setStep('strategy');
  };

  const handleComplete = () => {
    playClick();

    const reflectionTimeMs = Date.now() - startTime;
    const meaningfulEngagement =
      reflectionTimeMs > 5000 && // Spent at least 5 seconds
      selectedNotice !== null;   // Selected at least one option

    onContinue({
      noticeOption: selectedNotice || 'skipped',
      changeStrategy: selectedStrategy || undefined,
      reflectionTimeMs,
      meaningfulEngagement,
    });
  };

  const handleSkip = () => {
    playClick();
    onContinue({
      noticeOption: 'skipped',
      reflectionTimeMs: Date.now() - startTime,
      meaningfulEngagement: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-b from-sky-100/95 to-blue-100/95 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="w-full max-w-lg mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-sky-200"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-100 to-blue-100 p-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring" }}
            className="text-6xl mb-3"
          >
            🔍
          </motion.div>
          <h2 className="text-2xl font-black text-sky-800 mb-1">
            {t('game.reflection.title') || "Let's Look at What Happened"}
          </h2>
          <p className="text-sky-600 font-medium">
            {t('game.reflection.subtitle') || `Hey ${playerName}, let's think together!`}
          </p>
        </div>

        {/* Content based on step */}
        <div className="p-6">

          {/* Step 1: What did you notice? */}
          {step === 'notice' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 mb-4">
                <Eye className="h-5 w-5 text-sky-600" />
                <h3 className="text-lg font-bold text-gray-800">
                  {t('game.reflection.whatDidYouNotice') || 'What did you notice?'}
                </h3>
              </div>

              <div className="space-y-2">
                {NOTICE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleNoticeSelect(option.id)}
                    className={`
                      w-full p-4 rounded-2xl border-2 text-left transition-all
                      flex items-center gap-3
                      ${selectedNotice === option.id 
                        ? 'border-sky-500 bg-sky-50 shadow-md' 
                        : 'border-gray-200 hover:border-sky-300 hover:bg-sky-50/50'
                      }
                    `}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="font-medium text-gray-700">
                      {t(`game.reflection.notice.${option.id}`) || option.text}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="flex-1 text-gray-500"
                >
                  {t('game.reflection.skip') || 'Skip for now'}
                </Button>
                <Button
                  onClick={handleContinueToStrategy}
                  disabled={!selectedNotice}
                  className="flex-1 bg-sky-500 hover:bg-sky-600"
                >
                  {t('game.reflection.next') || 'Next'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: What could you try? */}
          {step === 'strategy' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <h3 className="text-lg font-bold text-gray-800">
                  {t('game.reflection.whatCouldYouTry') || 'What could you try differently?'}
                </h3>
              </div>

              <div className="space-y-2">
                {STRATEGY_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleStrategySelect(option.id)}
                    className={`
                      w-full p-4 rounded-2xl border-2 text-left transition-all
                      flex items-center gap-3
                      ${selectedStrategy === option.id 
                        ? 'border-amber-500 bg-amber-50 shadow-md' 
                        : 'border-gray-200 hover:border-amber-300 hover:bg-amber-50/50'
                      }
                    `}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="font-medium text-gray-700">
                      {t(`game.reflection.strategy.${option.id}`) || option.text}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-4">
                <Button
                  onClick={handleComplete}
                  className="w-full h-14 text-lg bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 rounded-2xl"
                >
                  <span className="flex items-center gap-2">
                    {t('game.reflection.letsGo') || "Let's Try My New Idea!"}
                    <span className="text-xl">🚀</span>
                  </span>
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer - encouraging message */}
        <div className="bg-gray-50 px-6 py-4 text-center border-t border-gray-100">
          <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
            <MessageCircle className="h-4 w-4" />
            {t('game.reflection.encouragement') || 'Taking time to think is a superpower! 🦸'}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ReflectionGate;
