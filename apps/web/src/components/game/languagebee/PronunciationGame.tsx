// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Pronunciation Game - LanguageBee Module
 *
 * HIGHEST PRIORITY Feature (Expert Recommendation ⭐⭐⭐⭐⭐)
 *
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: LOGIC_CLASSIFICATION + Auditory Learning
 * Learning Stage: Production (speaking)
 * Modality: Auditory (listen & speak)
 *
 * Expert Validation:
 * "This is how children naturally learn language - by hearing and repeating.
 * Recording pronunciation in a private, safe space builds confidence."
 * - Child Psychologist + Language Teacher
 *
 * Features:
 * - Text-to-Speech: Child hears word
 * - Speech Recognition: Child records pronunciation
 * - Accuracy Analysis: Compare against target
 * - Phonetic Feedback: Encouraging correction
 *
 * @see LANGUAGEBEE_EXPERT_ENHANCEMENT_PLAN.md
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Volume2, Star, ArrowRight, Home, StopCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import { bloomForGameType } from './engine/bloom';
import { getWordsByTarget, getWordsByIds } from './data/words';
import { tField } from '@pequemente/shared/types/localizedString';
import { TARGET_LANGUAGES } from './types/languageBeeLanguage';
import type {
  LanguageGameQuestion,
  QuestionResult,
  LanguageGameResults,
  AgeBand
} from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey } from './types/languageBeeLanguage';

interface PronunciationGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  /** Mistake Garden repair: when set, the session targets exactly these concepts. */
  focusWordIds?: readonly string[];
  uiLang?: string;
}

type RecordingState = 'idle' | 'listening' | 'recording' | 'analyzing';

export function PronunciationGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  focusWordIds,
  uiLang = 'en',
}: PronunciationGameProps) {
  const targetLanguage = sessionKey?.language ?? 'en';
  const targetLocale = TARGET_LANGUAGES[targetLanguage].ttsLocale;
  const instructionLang = sessionKey?.supportLanguage ?? uiLang;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<LanguageGameQuestion[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const resultsRef = useRef<QuestionResult[]>([]);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [transcription, setTranscription] = useState<string>('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  // Minimal SpeechRecognition-like interface to avoid `any`
  type WebSpeechRecognition = {
    start: () => void;
    stop: () => void;
    continuous?: boolean;
    interimResults?: boolean;
    lang?: string;
    onresult?: (e: unknown) => void;
    onerror?: (e: unknown) => void;
    onend?: () => void;
    onnomatch?: () => void;
  };

  const recognitionRef = useRef<WebSpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceTimeoutRef = useRef<number | null>(null);
  const autoAdvanceTimeoutRef = useRef<number | null>(null);

  // Refs to avoid stale closures inside recognition handlers
  const questionsRef = useRef<LanguageGameQuestion[]>([]);
  const currentIndexRef = useRef<number>(0);

  const QUESTION_COUNT = 5;

  // Initialize Speech APIs (hardened handlers)
  useEffect(() => {
    // Check Speech Synthesis support
    if (!('speechSynthesis' in window)) {
      toast.error('Speech not supported in this browser', {
        description: 'Please try Chrome, Edge, or Safari',
      });
      return;
    }

    synthRef.current = window.speechSynthesis;

    // Initialize Speech Recognition (if available)
    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    const SpeechRecognitionCtor = (win.SpeechRecognition ?? win.webkitSpeechRecognition) as unknown as { new(): WebSpeechRecognition } | undefined;

    if (!SpeechRecognitionCtor) {
      toast.error('Speech recognition not supported', {
        description: 'Please try Chrome or Edge browser',
      });
      return;
    }

    try {
      recognitionRef.current = new SpeechRecognitionCtor();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = targetLocale;

      recognitionRef.current.onresult = (event: unknown) => {
        try {
          const ev = event as { results?: { [k: number]: { [k2: number]: { transcript?: string } } } };
          const transcript = ev?.results?.[0]?.[0]?.transcript;
          if (!transcript) {
            console.warn('onresult received but no transcript available', event);
            setRecordingState('idle');
            toast.error('Could not hear you clearly. Try again.', { description: 'Speak clearly into the microphone.' });
            return;
          }
          setTranscription(transcript);
          setRecordingState('analyzing');
          // use ref-based caller set later to avoid effect deps
          if (analyzeRef.current) analyzeRef.current(transcript);
        } catch (err) {
          console.error('Error handling onresult:', err);
          setRecordingState('idle');
        }
      };

      recognitionRef.current.onnomatch = () => {
        setRecordingState('idle');
        toast.error('Could not recognize speech', { description: 'Try again and speak clearly.' });
      };

      recognitionRef.current.onerror = (event: unknown) => {
        const ev = event as { error?: string } | undefined;
        const err = ev?.error ?? 'unknown';
        console.error('Speech recognition error:', err, event);
        setRecordingState('idle');

        if (err === 'no-speech') {
          toast.error('No speech detected', {
            description: 'Try speaking louder and closer to the microphone',
          });
        } else if (err === 'not-allowed' || err === 'permission-denied') {
          toast.error('Microphone access denied', {
            description: 'Please allow microphone access to play this game',
          });
        } else if (err === 'audio-capture') {
          toast.error('Audio capture failed', { description: 'Check your microphone and try again.' });
        } else {
          toast.error('Speech recognition failed', { description: String(err) });
        }
      };

      recognitionRef.current.onend = () => {
        // Always ensure we reset state safely
        setRecordingState(prev => (prev === 'recording' ? 'idle' : prev));
      };
    } catch (e) {
      console.error('Failed to initialize SpeechRecognition', e);
      toast.error('Unable to initialize speech recognition');
    }

    return () => {
      // Cleanup recognition and synthesis
      try {
        if (recognitionRef.current && typeof recognitionRef.current.stop === 'function') {
          recognitionRef.current.stop();
        }
      } catch {
        console.warn('Error stopping recognition on unmount');
      }

      try {
        if (synthRef.current) synthRef.current.cancel();
      } catch {
        console.warn('Error cancelling synthesis on unmount');
      }

      // Clear any pending timeouts
      if (utteranceTimeoutRef.current) {
        window.clearTimeout(utteranceTimeoutRef.current);
        utteranceTimeoutRef.current = null;
      }
      if (autoAdvanceTimeoutRef.current) {
        window.clearTimeout(autoAdvanceTimeoutRef.current);
        autoAdvanceTimeoutRef.current = null;
      }
    };
  }, [targetLocale]);

  // Reference to latest analyze function to avoid re-binding recognition handlers
  const analyzeRef = useRef<(t: string) => void | null>(null);

  const initializeGame = useCallback(() => {
    const langWords = focusWordIds?.length
      ? getWordsByIds(focusWordIds)
      : sessionKey
        ? getWordsByTarget(sessionKey.language, sessionKey.cefrLevel, sessionKey.ageBand, undefined, QUESTION_COUNT)
        : getWordsByTarget('en', 'A1', ageBand, undefined, QUESTION_COUNT);

    const generatedQuestions: LanguageGameQuestion[] = langWords.map((word, idx) => ({
      id: `pronunciation-${Date.now()}-${idx}`,
      type: 'pronunciation',
      word: {
        id: word.id,
        term: word.target.word,
        definition: tField(word.target.definition, instructionLang),
        primarySkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
      },
      prompt: `Listen and say: "${word.target.word}"`,
      choices: undefined,
      correctAnswer: word.target.word,
      primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
      ageBand,
      difficulty: 'easy',
      learningStage: 'production',
      source: 'built-in',
      languageCode: word.language,
      bloomLevel: bloomForGameType('pronunciation'),
    }));

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey, focusWordIds]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  // keep refs in sync with state so analyzePronunciation reads latest values
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);

  const speakWord = (word: string) => {
    if (!synthRef.current) return;

    // Cancel any ongoing speech and timeouts
    try {
      synthRef.current.cancel();
    } catch { /* no-op */ }
    if (utteranceTimeoutRef.current) {
      window.clearTimeout(utteranceTimeoutRef.current);
      utteranceTimeoutRef.current = null;
    }

    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = targetLocale;
    utterance.rate = 0.8; // Slower for clarity
    utterance.pitch = 1;
    utterance.volume = 1;

    setRecordingState('listening');

    utterance.onend = () => {
      // small delay before allowing recording
      utteranceTimeoutRef.current = window.setTimeout(() => {
        setRecordingState('idle');
        utteranceTimeoutRef.current = null;
      }, 500) as unknown as number;
    };

    try {
      synthRef.current.speak(utterance);
    } catch { /* no-op */ }
  };

  const startRecording = async () => {
    // Ensure we are ready: recognition initialized, questions loaded, and not already recording
    if (!recognitionRef.current || questions.length === 0) {
      toast.error('Not ready to record', { description: 'Please wait while words load or check your browser support.' });
      return;
    }
    if (recordingState !== 'idle') {
      console.warn('startRecording called while not idle', recordingState);
      return;
    }

    // Try a soft permission probe (best-effort) before starting recognition
    try {
      if (navigator?.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Immediately stop tracks - we only used this to ensure permission
        stream.getTracks().forEach(t => t.stop());
      }
    } catch {
      console.warn('Microphone permission request failed');
      toast.error('Microphone access required', { description: 'Please allow microphone access and try again.' });
      return;
    }

    setTranscription('');
    setRecordingState('recording');

    try {
      if (recognitionRef.current && typeof recognitionRef.current.start === 'function') {
        recognitionRef.current.start();
        toast.info('Listening...', {
          description: 'Say the word clearly!',
          duration: 2000,
        });
      } else {
        console.error('recognition.start not available');
        setRecordingState('idle');
        toast.error('Failed to start microphone');
      }
    } catch (error) {
      console.error('Error starting recognition:', error);
      setRecordingState('idle');
      toast.error('Failed to start microphone');
    }
  };

  const stopRecording = () => {
    try {
      if (recognitionRef.current && typeof recognitionRef.current.stop === 'function') {
        recognitionRef.current.stop();
      }
    } catch (e) {
      console.warn('Error stopping recognition', e);
    }
    setRecordingState('idle');
  };

  const analyzePronunciation = (transcript: string) => {
    // Read latest values from refs (recognition handlers may run with stale closures)
    const qList = questionsRef.current;
    const idx = currentIndexRef.current;
    const currentQuestion = qList?.[idx];
    if (!currentQuestion) {
      console.warn('analyzePronunciation called but currentQuestion is undefined');
      setRecordingState('idle');
      return;
    }

    const targetRaw = currentQuestion?.correctAnswer ?? '';
    if (!targetRaw) {
      console.warn('No correctAnswer for currentQuestion', currentQuestion);
      setRecordingState('idle');
      return;
    }

    const targetWord = String(targetRaw).toLowerCase();
    const spokenWord = String(transcript ?? '').toLowerCase().trim();

    // Simple comparison (Phase 1) + phonetic boost
    const exactMatch = spokenWord === targetWord || spokenWord.includes(targetWord) || targetWord.includes(spokenWord);
    const textAccuracy = exactMatch ? 100 : calculateSimilarity(spokenWord, targetWord);
    const phoneticScore = phoneticSimilarity(spokenWord, targetWord);
    // Use the stronger signal (text or phonetic) to decide accuracy
    const accuracy = Math.max(textAccuracy, phoneticScore);
    const timeSpent = Math.floor((Date.now() - (questionStartTime || Date.now())) / 1000);

    // If there's no usable speech, don't record an attempt — let the child retry.
    if (!spokenWord || spokenWord.length < 2) {
      const msg = 'No speech detected — please try again.';
      setFeedbackMessage(msg);
      setShowFeedback(true);
      setRecordingState('idle');
      toast.error('No speech detected', { description: 'Try speaking louder and closer to the microphone' });
      // Do not record a result or auto-advance; user should re-record.
      return;
    }

    const isCorrect = accuracy >= 70;

    const result: QuestionResult = {
      questionId: currentQuestion.id,
      wordId: currentQuestion.word?.id ?? currentQuestion.id,
      isCorrect,
      qualityRank: isCorrect ? 0 : 3, // MODULE_BIBLE §7: 0 = best, 3 = needs practice
      timeSpent,
      learningStage: 'production',
      primarySubSkill: currentQuestion.primarySubSkill,
      secondarySubSkill: currentQuestion.secondarySubSkill,
    };

    // Prevent duplicate processing if recognition fires multiple times
    if (resultsRef.current.some(r => r.questionId === result.questionId)) {
      console.warn('Result for question already recorded, ignoring duplicate');
      // Ensure we exit the analyzing state so UI doesn't remain stuck
      setRecordingState('idle');
      setShowFeedback(false);
      setFeedbackMessage('Already processed. Moving on.');
      // stop any recognition just in case
      try { if (recognitionRef.current && typeof recognitionRef.current.stop === 'function') recognitionRef.current.stop(); } catch { /* ignore */ }
      return;
    }

    // Use functional update to avoid stale closure and keep ref in sync
    setResults(prev => {
      const next = [...prev, result];
      resultsRef.current = next;
      return next;
    });
    setShowFeedback(true);

    // Provide feedback messages and toasts
    let msg: string;
    if (accuracy >= 95) {
      msg = 'Perfect pronunciation! 🌟';
      toast.success(msg, { description: 'You said it perfectly!', duration: 2500 });
    } else if (accuracy >= 80) {
      msg = 'Good try! 💪 Almost there.';
      toast.success(msg, { description: `Almost there! Try: ${targetWord.toUpperCase()}`, duration: 2500 });
    } else {
      msg = `Let's try again! 🎯 Listen carefully: ${targetWord.toUpperCase()}`;
      toast.info('Try again', { description: `Listen carefully: ${targetWord.toUpperCase()}`, duration: 2500 });
    }
    setFeedbackMessage(msg);

    // Ensure recognition is stopped before scheduling next round
    try { if (recognitionRef.current && typeof recognitionRef.current.stop === 'function') recognitionRef.current.stop(); } catch { /* ignore */ }

    // Auto-advance after feedback (track timeout so we can clear it)
    if (autoAdvanceTimeoutRef.current) {
      window.clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }

    autoAdvanceTimeoutRef.current = window.setTimeout(() => {
      const qLen = qList?.length || 0;
      if (idx < qLen - 1) {
        const next = idx + 1;
        // update state and ref immediately to keep handlers consistent
        setCurrentIndex(() => next);
        currentIndexRef.current = next;
        setShowFeedback(false);
        // Ensure recording state is reset when showing next question
        setRecordingState('idle');
        setFeedbackMessage(null);
        setTranscription('');
        setQuestionStartTime(Date.now());
      } else {
        finishGame();
      }
      autoAdvanceTimeoutRef.current = null;
    }, 3000) as unknown as number;
  };

  // keep analyzeRef up to date to avoid re-binding recognition handlers
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { analyzeRef.current = analyzePronunciation; }, []);

  const calculateSimilarity = (str1: string, str2: string): number => {
    // Levenshtein distance for similarity
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix: number[][] = [];

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    const distance = matrix[len1][len2];
    const maxLen = Math.max(len1, len2);
    return Math.round(((maxLen - distance) / maxLen) * 100);
  };

  // Lightweight phonetic key (normalization + simple Soundex-like mapping)
  const phoneticKey = (word: string): string => {
    if (!word) return '';
    // Normalize: letters only, lower-case
    let w = word.toLowerCase().replace(/[^a-z]/g, '');

    // Simple normalization rules to capture common phonetic patterns
    w = w.replace(/^kn/, 'n');
    w = w.replace(/^gn/, 'n');
    w = w.replace(/^pn/, 'n');
    w = w.replace(/^ae/, 'e');
    w = w.replace(/^wr/, 'r');
    w = w.replace(/^wh/, 'w');
    w = w.replace(/ph/g, 'f');
    w = w.replace(/gh/g, 'g');
    w = w.replace(/qu/g, 'kw');
    w = w.replace(/sch/g, 'sk');

    if (w.length === 0) return '';

    // Simple Soundex-like encoding
    const first = w[0];
    const mappings: Record<string,string> = {
      a: '0', e: '0', i: '0', o: '0', u: '0', y: '0', h: '0', w: '0',
      b: '1', f: '1', p: '1', v: '1',
      c: '2', g: '2', j: '2', k: '2', q: '2', s: '2', x: '2', z: '2',
      d: '3', t: '3',
      l: '4',
      m: '5', n: '5',
      r: '6'
    };

    let prev = mappings[first] || '0';
    let code = '';
    for (let i = 1; i < w.length; i++) {
      const ch = w[i];
      const m = mappings[ch] || '0';
      if (m === '0') {
        prev = m;
        continue;
      }
      if (m !== prev) {
        code += m;
        prev = m;
      }
      if (code.length >= 3) break;
    }

    // Pad/truncate to 3 digits
    code = (code + '000').slice(0, 3);

    return (first + code).toUpperCase();
  };

  const phoneticSimilarity = (spoken: string, target: string): number => {
    const k1 = phoneticKey(spoken);
    const k2 = phoneticKey(target);
    if (!k1 || !k2) return 0;
    if (k1 === k2) return 100;
    // Fallback: compute a small similarity between the keys (Levenshtein-based)
    const s = calculateSimilarity(k1, k2);
    return s;
  };

  const finishGame = () => {
    // Use resultsRef.current to get the most up-to-date results
    // This avoids stale closure issues with the state
    const finalResults = resultsRef.current;
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    const correctCount = finalResults.filter(r => r.isCorrect).length;

    // Ensure totalQuestions is never zero. Prefer questions.length, but fall back
    // to QUESTION_COUNT (the intended number of questions) so we never produce NaN.
    const totalQuestions = Math.max(questions.length, QUESTION_COUNT, finalResults.length);

    // Avoid division by zero and clamp to 0-100
    const accuracyPercent = totalQuestions > 0 ? Math.max(0, Math.min(100, Math.round((correctCount / totalQuestions) * 100))) : 0;

    const skillProgress: Record<string, { correct: number; total: number }> = {};
    finalResults.forEach(r => {
      if (!skillProgress[r.primarySubSkill]) {
        skillProgress[r.primarySubSkill] = { correct: 0, total: 0 };
      }
      skillProgress[r.primarySubSkill].total++;
      if (r.isCorrect) {
        skillProgress[r.primarySubSkill].correct++;
      }
    });

    const wordsLearned = finalResults
      .filter(r => r.isCorrect)
      .map(r => r.wordId);

    const gameResults: LanguageGameResults = {
      sessionId: `pronunciation-${Date.now()}`,
      profileId,
      gameType: 'pronunciation',
      totalQuestions,
      correctAnswers: correctCount,
      accuracyPercent,
      totalTimeSpent,
      wordsLearned,
      skillProgress,
      questionResults: finalResults,
      completedAt: new Date(),
    };

    toast.success('Amazing work! 🎉', {
      description: `You practiced ${finalResults.length} words!`,
      duration: 3000,
    });

    setTimeout(() => {
      onComplete(gameResults);
    }, 1000);
  };

  const currentQuestion = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const correctSoFar = results.filter(r => r.isCorrect).length;

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <Mic className="w-16 h-16 text-green-600 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">Loading words...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-4 pb-8">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Mic className="w-7 h-7 text-green-600" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Speak & Learn</h1>
          </div>
          <Button
            variant="ghost"
            onClick={onExit}
            className="flex items-center gap-2"
          >
            <Home className="w-5 h-5" />
            <span className="hidden md:inline">Exit</span>
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600 font-medium">
            <span>Word {currentIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>
      </div>

      {/* Question Card */}
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-green-100">
              {/* Instructions */}
              <div className="mb-6 text-center">
                <p className="text-sm md:text-base text-gray-500 font-medium mb-2">
                  Step 1: Listen to the word
                </p>
                <Button
                  size="lg"
                  onClick={() => speakWord(currentQuestion.word.term)}
                  disabled={recordingState !== 'idle'}
                  className="bg-blue-500 hover:bg-blue-600 text-white mb-4"
                >
                  <Volume2 className="w-5 h-5 mr-2" />
                  {recordingState === 'listening' ? 'Playing...' : 'Hear Word'}
                </Button>

                <p className="text-sm md:text-base text-gray-500 font-medium">
                  Step 2: Say the word clearly
                </p>
              </div>

              {/* Word Display */}
              <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border-2 border-green-200">
                <p className="text-4xl md:text-6xl font-bold text-center text-gray-900">
                  {currentQuestion.word.term}
                </p>
                <p className="text-lg md:text-xl text-center text-gray-600 mt-3 italic">
                  "{currentQuestion.word.definition}"
                </p>
              </div>

              {/* Recording Controls */}
              <div className="space-y-4">
                {recordingState === 'idle' && !showFeedback && (
                  <Button
                    size="lg"
                    onClick={startRecording}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-8 text-xl"
                  >
                    <Mic className="w-6 h-6 mr-2" />
                    Start Recording
                  </Button>
                )}

                {recordingState === 'recording' && (
                  <div className="text-center">
                    <Button
                      size="lg"
                      onClick={stopRecording}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-8 text-xl animate-pulse"
                    >
                      <StopCircle className="w-6 h-6 mr-2" />
                      Recording... (Tap to Stop)
                    </Button>
                    <p className="text-sm text-gray-600 mt-2">🎤 Listening...</p>
                  </div>
                )}

                {recordingState === 'analyzing' && (
                  <div className="text-center py-8">
                    <div className="animate-spin w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-lg text-gray-600">Checking your pronunciation...</p>
                  </div>
                )}

                {showFeedback && transcription && (
                  <div className="text-center p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
                    <p className="text-sm text-gray-600 mb-2">You said:</p>
                    <p className="text-2xl font-bold text-blue-700">{transcription}</p>
                  </div>
                )}
              </div>

              {/* Encouragement */}
              <div className="mt-6 text-center">
                <p className="text-base md:text-lg text-gray-600 italic font-medium">
                  {recordingState === 'idle' && !showFeedback && "Speak clearly and loudly! 🎤"}
                  {recordingState === 'listening' && "Listen carefully! 👂"}
                  {recordingState === 'recording' && "You're doing great! 💪"}
                  {showFeedback && feedbackMessage}
                </p>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Score Display */}
        <div className="flex justify-center gap-6 text-lg md:text-xl font-bold">
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full">
            <Star className="w-5 h-5 fill-current" />
            <span>{correctSoFar} Correct</span>
          </div>
          <div className="text-gray-400 flex items-center">•</div>
          <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
            <ArrowRight className="w-5 h-5" />
            <span>{results.length} Tried</span>
          </div>
        </div>
      </div>
    </div>
  );
}
