import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { ArrowRight, Eye, Lightbulb, MessageCircle } from 'lucide-react';
import type { SkillType } from '@pequemente/shared/types/skillType';
import type { SkillPillarId } from '@/config/skillTaxonomyRuntime';
import { speakText, stopSpeaking } from '@/lib/tts';
import VoiceButton from './VoiceButton';
import { AnalyticsService } from '@/services/AnalyticsService';
import RealWorldActivityBridge, { type RealWorldActivityBridgeSuggestion } from './RealWorldActivityBridge';
import { RealWorldActivityService } from '@/services/reflection/realWorldActivityService';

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

  /** Current pillar being practiced (V1.1) */
  currentPillar?: SkillPillarId;
  /** Current sub-skill being practiced (V1.1) */
  currentSubSkillId?: string;
  /** Player age for TTS decisions (V1.1) */
  playerAge?: number;
  /** Subscription tier (V1.1) */
  subscriptionTier?: 'free' | 'premium' | 'school';

  /** Profile id used for analytics + Real-World suggestions (V1.1) */
  profileId?: string;

  /** Legacy: currentSkill (kept for backwards compatibility) */
  currentSkill?: SkillType;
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

  /** Pillar context (V1.1) */
  pillar?: SkillPillarId;
  /** Sub-skill context (V1.1) */
  subSkillId?: string;
  /** TTS was used (V1.1) */
  ttsPlayed?: boolean;
  realWorldSuggested?: boolean;
  tier?: 'free' | 'premium' | 'school';
  sessionId?: string;
}

// Reflection options - informational, not judgmental
type ReflectionOption = { id: string; emoji: string; text: string };

const BASE_NOTICE_OPTIONS: ReflectionOption[] = [
  { id: 'situation-harder', emoji: '🔄', text: 'The situation got more difficult' },
  { id: 'chose-fast', emoji: '⚡', text: 'I chose quickly without thinking' },
  { id: 'didnt-read', emoji: '📖', text: "I didn't read all the options" },
];

const PILLAR_NOTICE_OPTIONS: Partial<Record<SkillPillarId, ReflectionOption[]>> = {
  EQ: [
    { id: 'eq-feelings-ignored', emoji: '😟', text: "I didn't think about their feelings" },
    { id: 'eq-emotions-escalated', emoji: '🔥', text: 'The emotions got stronger' },
  ],
  LOGIC: [
    { id: 'logic-pattern-missed', emoji: '🧩', text: 'I missed the pattern' },
    { id: 'logic-steps-wrong', emoji: '🔢', text: "I didn't follow the steps" },
  ],
  FIN: [
    { id: 'fin-cost-forgot', emoji: '💰', text: "I didn't think about the cost" },
    { id: 'fin-savings-ignored', emoji: '🏦', text: 'I forgot about saving' },
  ],
  LIFE: [
    { id: 'life-plan-skipped', emoji: '📅', text: "I didn't plan ahead" },
    { id: 'life-safety-forgot', emoji: '⚠️', text: 'I forgot about safety' },
  ],
  TECH: [
    { id: 'tech-safety-ignored', emoji: '🔒', text: "I didn't check if it was safe" },
    { id: 'tech-privacy-forgot', emoji: '🕵️', text: 'I forgot about privacy' },
  ],
  CIVIC: [
    { id: 'civic-fairness-ignored', emoji: '⚖️', text: "I didn't think about fairness" },
    { id: 'civic-others-forgot', emoji: '🤝', text: 'I forgot about helping others' },
  ],
};

const OTHER_NOTICE_OPTION: ReflectionOption = { id: 'something-else', emoji: '💭', text: 'Something else...' };

function getNoticeOptions(pillar?: SkillPillarId): ReflectionOption[] {
  const specific = (pillar && PILLAR_NOTICE_OPTIONS[pillar]) ? PILLAR_NOTICE_OPTIONS[pillar] : [];
  return [...BASE_NOTICE_OPTIONS, ...(specific || []), OTHER_NOTICE_OPTION];
}

const UNIVERSAL_STRATEGIES: ReflectionOption[] = [
  { id: 'read-carefully', emoji: '👀', text: 'Read more carefully' },
  { id: 'take-time', emoji: '🐢', text: 'Take more time before choosing' },
];

const PILLAR_STRATEGIES: Partial<Record<SkillPillarId, ReflectionOption[]>> = {
  EQ: [
    { id: 'think-feelings', emoji: '❤️', text: 'Think about how others feel' },
    { id: 'calm-down', emoji: '🧘', text: 'Take a breath and calm down' },
  ],
  LOGIC: [
    { id: 'find-pattern', emoji: '🔍', text: 'Look for the pattern' },
    { id: 'think-steps', emoji: '📝', text: 'Think through the steps' },
  ],
  FIN: [
    { id: 'count-cost', emoji: '💵', text: 'Count the cost first' },
    { id: 'think-later', emoji: '⏰', text: 'Think about what happens later' },
  ],
  LIFE: [
    { id: 'plan-ahead', emoji: '📋', text: 'Make a plan first' },
    { id: 'check-safe', emoji: '✅', text: "Check if it's safe" },
  ],
  TECH: [
    { id: 'check-safe-online', emoji: '🛡️', text: "Check if it's safe online" },
    { id: 'ask-adult', emoji: '👨‍👩‍👧', text: 'Ask an adult first' },
  ],
  CIVIC: [
    { id: 'think-fair', emoji: '⚖️', text: 'Think: Is this fair?' },
    { id: 'help-others', emoji: '🤝', text: 'Think about helping others' },
  ],
};

function getStrategyOptions(pillar?: SkillPillarId): ReflectionOption[] {
  const specific = (pillar && PILLAR_STRATEGIES[pillar]) ? PILLAR_STRATEGIES[pillar] : [];
  return [...UNIVERSAL_STRATEGIES, ...(specific || [])];
}

const ReflectionGate = ({
  recentChoices: _recentChoices,
  onContinue,
  playerName = 'Friend',
  currentSkill: _currentSkill,
  currentPillar,
  currentSubSkillId,
  playerAge: _playerAge,
  subscriptionTier: _subscriptionTier,
  profileId: _profileId,
}: ReflectionGateProps) => {
  const { t, language } = useLanguage();
  const { playClick } = useSoundEffects();

  const [step, setStep] = useState<'notice' | 'strategy' | 'realworld' | 'ready'>('notice');
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [startTime] = useState(Date.now());
  const [ttsPlayed, setTtsPlayed] = useState(false);
  const [noticeSelectedAt] = useState<number>(Date.now());
  const [strategySelectedAt] = useState<number>(Date.now());
  const [realWorldSuggested, setRealWorldSuggested] = useState(false);

  const shouldAutoPlayTts = typeof _playerAge === 'number' && _playerAge <= 7;
  const isTtsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const tier = _subscriptionTier || 'free';
  const isPremiumPillar = currentPillar === 'FIN' || currentPillar === 'LIFE' || currentPillar === 'TECH' || currentPillar === 'CIVIC';

  // Option B: basic at-home suggestions for all pillars, premium pillars get the gated Real-World Bridge UI.
  const canShowRealWorldBridge =
    !!currentPillar &&
    isPremiumPillar &&
    (tier === 'premium' || tier === 'school');

  const profileIdForBridge = (_profileId && String(_profileId).trim().length > 0) ? String(_profileId) : 'local';
  const sessionId = `reflection-${Date.now()}`;

  useEffect(() => {
    // V1.1 analytics: reflection_gate_triggered
    if (!currentPillar) return;
    AnalyticsService.trackEvent('reflection_gate_triggered', {
      details: {
        playerId: profileIdForBridge,
        pillar: currentPillar,
        subSkillId: currentSubSkillId,
        tier,
        sessionId,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStepPromptText = () => {
    if (step === 'notice') return t('game.reflection.whatDidYouNotice') || 'What did you notice?';
    if (step === 'strategy') return t('game.reflection.whatCouldYouTry') || 'What could you try differently?';
    return t('game.reflection.title') || "Let's Look at What Happened";
  };

  const getPromptTtsText = () => {
    const title = t('game.reflection.title') || "Let's Look at What Happened";
    const prompt = getStepPromptText();
    return `${title}. ${prompt}`;
  };

  const playPromptTts = () => {
    if (!isTtsSupported) return;
    speakText(
      getPromptTtsText(),
      language,
      () => setTtsPlayed(true),
      () => undefined,
      () => undefined
    );
  };

  useEffect(() => {
    // Stop any previous voice when step changes/unmount.
    return () => {
      stopSpeaking();
    };
  }, [step]);

  useEffect(() => {
    if (!shouldAutoPlayTts) return;
    if (!isTtsSupported) return;

    const timer = window.setTimeout(() => {
      playPromptTts();
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldAutoPlayTts, isTtsSupported, step, language]);

  const handleNoticeSelect = (optionId: string) => {
    playClick();
    setSelectedNotice(optionId);

    const isPillarSpecific = !!currentPillar && (PILLAR_NOTICE_OPTIONS[currentPillar]?.some(o => o.id === optionId) ?? false);
    AnalyticsService.trackEvent('reflection_notice_selected', {
      details: {
        playerId: profileIdForBridge,
        pillar: currentPillar,
        noticeOption: optionId,
        isPillarSpecific,
        timeToSelect: Date.now() - noticeSelectedAt,
        ttsUsed: ttsPlayed,
        sessionId,
      }
    });
  };

  const handleStrategySelect = (optionId: string) => {
    playClick();
    setSelectedStrategy(optionId);

    const isPillarSpecific = !!currentPillar && (PILLAR_STRATEGIES[currentPillar]?.some(o => o.id === optionId) ?? false);
    AnalyticsService.trackEvent('reflection_strategy_selected', {
      details: {
        playerId: profileIdForBridge,
        pillar: currentPillar,
        strategyOption: optionId,
        isPillarSpecific,
        timeToSelect: Date.now() - strategySelectedAt,
        sessionId,
      }
    });
  };

  const handleContinueToStrategy = () => {
    playClick();
    setStep('strategy');
  };

  const finishAndContinue = (opts?: { skipped?: boolean }) => {
    const reflectionTimeMs = Date.now() - startTime;
    const meaningfulEngagement = reflectionTimeMs > 5000 && selectedNotice !== null;

    // Option B: For non-premium pillars, save a basic at-home suggestion silently (no extra step UI)
    // so parents still see something actionable.
    if (currentPillar && !isPremiumPillar && !opts?.skipped) {
      try {
        RealWorldActivityService.saveSuggestion(profileIdForBridge, {
          id: `rwa-${Date.now()}`,
          pillar: currentPillar,
          subSkillId: currentSubSkillId,
          title: '🏡 Try this at home (quick idea)',
          description:
            currentPillar === 'LOGIC'
              ? 'Ask your child to explain their plan before the next attempt: “What’s your first move, and why?”'
              : currentPillar === 'EQ'
                ? 'After the game, ask: “What feeling did you notice? What could help next time?”'
                : 'Ask your child to tell you one thing they noticed and one thing they want to try next.',
          createdAtIso: new Date().toISOString(),
          sharedWithParent: false,
        });
      } catch {
        // non-blocking
      }
    }

    AnalyticsService.trackEvent('reflection_gate_completed', {
      details: {
        playerId: profileIdForBridge,
        pillar: currentPillar,
        subSkillId: currentSubSkillId,
        noticeOption: selectedNotice || 'skipped',
        changeStrategy: selectedStrategy || null,
        reflectionTimeMs,
        meaningfulEngagement,
        skipped: !!opts?.skipped,
        ttsPlayed,
        realWorldSuggested,
        tier,
        sessionId,
      },
    });

    onContinue({
      noticeOption: selectedNotice || 'skipped',
      changeStrategy: selectedStrategy || undefined,
      reflectionTimeMs,
      meaningfulEngagement,
      pillar: currentPillar,
      subSkillId: currentSubSkillId,
      ttsPlayed,
      realWorldSuggested,
      tier,
      sessionId,
    });
  };

  const handleComplete = () => {
    // After strategy stage, optionally show Real-World Bridge.
    if (canShowRealWorldBridge && currentPillar) {
      try {
        // Once per day per profile/pillar.
        const shouldShow = RealWorldActivityService.shouldShowToday(profileIdForBridge, currentPillar);
        if (shouldShow) {
          RealWorldActivityService.markShown(profileIdForBridge, currentPillar);
          setRealWorldSuggested(true);
          setStep('realworld');
          return;
        }
      } catch {
        // Never block.
      }
    }

    finishAndContinue({ skipped: false });
  };

  const handleSkip = () => {
    finishAndContinue({ skipped: true });
  };

  const handleBridgeDismiss = () => {
    finishAndContinue({ skipped: false });
  };

  const handleBridgeShare = (suggestion: RealWorldActivityBridgeSuggestion) => {
    if (!currentPillar) {
      finishAndContinue({ skipped: false });
      return;
    }

    AnalyticsService.trackEvent('reflection_realworld_suggested', {
      details: {
        playerId: profileIdForBridge,
        pillar: currentPillar,
        subSkillId: currentSubSkillId,
        activityDescription: suggestion.description,
        sharedWithParent: true,
        tier,
        sessionId,
      },
    });

    try {
      RealWorldActivityService.saveSuggestion(profileIdForBridge, {
        id: `rwa-${Date.now()}`,
        pillar: currentPillar,
        subSkillId: currentSubSkillId,
        title: suggestion.title,
        description: suggestion.description,
        createdAtIso: new Date().toISOString(),
        sharedWithParent: true,
      });
    } catch {
      // Non-blocking
    }

    finishAndContinue({ skipped: false });
  };

  const noticeOptions = getNoticeOptions(currentPillar);
  const strategyOptions = getStrategyOptions(currentPillar);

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

          {/* TTS: optional for ages 8+, mandatory auto-play for ages 3-7 */}
          {!shouldAutoPlayTts && (
            <div className="mt-4 flex justify-center">
              <VoiceButton
                text={getPromptTtsText()}
                size="sm"
                label={t('tapToHear') || 'Tap to hear'}
                className="bg-white"
                onSpoken={() => setTtsPlayed(true)}
              />
            </div>
          )}

          {shouldAutoPlayTts && !isTtsSupported && (
            <p className="mt-3 text-sm text-rose-600 font-medium">
              {t('game.reflection.audioRequired') || 'Audio is required for younger children. Please enable audio.'}
            </p>
          )}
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
                {noticeOptions.map((option) => (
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
                {strategyOptions.map((option) => (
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

          {step === 'realworld' && currentPillar && (
            <RealWorldActivityBridge
              pillar={currentPillar}
              subSkillId={currentSubSkillId}
              playerName={playerName}
              onDismiss={handleBridgeDismiss}
              onShareWithParent={handleBridgeShare}
            />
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
