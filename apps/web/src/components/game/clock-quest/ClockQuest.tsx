import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { Star, ArrowLeft, BookOpen, Lightbulb, Trophy, Volume2, VolumeX } from 'lucide-react';
import Confetti from '../Confetti';
import FeedbackOverlay from '../FeedbackOverlay';
import ClockQuestParentHintDialog from './ClockQuestParentHintDialog';
import SoundOnboardingDialog from '../SoundOnboardingDialog';

interface ClockQuestProps {
  playerName: string;
  onQuit: () => void;
  onComplete: (score: number) => void;
}

type GameMode = 'menu' | 'lesson' | 'quiz-select' | 'quiz' | 'celebration';
type LessonType = 'numeric' | 'digital' | 'roman';
type Difficulty = 'beginner' | 'medium' | 'expert';
type AgeTier = 'baby' | 'little' | 'clever' | 'master';

interface Question {
  question: string;
  options: string[];
  answer: string;
  time: { hour: number; minute: number };
  type: 'analog' | 'digital' | 'roman';
  explanation: string;
}

interface LessonStep {
  text: string;
  time: { hour: number; minute: number };
  tips?: string;
  live?: boolean;
  digital?: string;
  type?: 'numeric' | 'roman';
}

const ClockQuest = ({ playerName, onQuit, onComplete }: ClockQuestProps) => {
  const { enabled: soundEnabled, toggleSound, playCorrect, playWrong, playVictory, playClick, playMagic } = useSoundEffects({ preferSynth: true });

  const [gameState, setGameState] = useState<GameMode>('menu');
  const [lessonType, setLessonType] = useState<LessonType>('numeric');
  const [lessonStep, setLessonStep] = useState(0);
  const [quizDifficulty, setQuizDifficulty] = useState<Difficulty>('beginner');
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // Age tier selection (baby: 3-5, little:5-8, clever:9-12, master:12-15)
  const [ageTier, setAgeTier] = useState<AgeTier>('little');
  const [showParentHints, setShowParentHints] = useState(false);
  const [showSoundOnboard, setShowSoundOnboard] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showWorldClock, setShowWorldClock] = useState(false);

  // On mount, check per-game onboarding flag
  useEffect(() => {
    try {
      const seen = localStorage.getItem('thinkfeel_sound_seen_clockquest');
      if (!seen) setShowSoundOnboard(true);
    } catch (e) {
      // ignore
    }
  }, []);

  // Live clock state — updates either discretely (per-second) or continuously (rAF) depending on ageTier
  const [now, setNow] = useState<Date>(new Date());
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    // Clean up any previous rAF
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current as number);
      rafRef.current = null;
    }

    const useContinuous = ageTier === 'clever' || ageTier === 'master';

    if (useContinuous) {
      // continuous smooth updates using rAF
      let mounted = true;
      let id: number = 0;
      const loop = () => {
        if (!mounted) return;
        setNow(new Date());
        id = requestAnimationFrame(loop);
        rafRef.current = id;
      };
      id = requestAnimationFrame(loop);
      rafRef.current = id;
      return () => {
        mounted = false;
        cancelAnimationFrame(id);
        rafRef.current = null;
      };
    } else {
      // discrete per-second updates
      setNow(new Date());
      const id = setInterval(() => setNow(new Date()), 1000);
      return () => clearInterval(id);
    }
  }, [ageTier]);

  // --- LESSON DATA ---
  const lessons: Record<LessonType, { title: string; steps: LessonStep[] }> = {
    numeric: {
      title: "The Number Clock",
      steps: [
        { text: `Hi ${playerName}! Let's meet the Number Clock!`, time: { hour: 12, minute: 0 }, tips: "The numbers go from 1 to 12 in a big circle!", live: true },
        { text: "The SHORT hand is the HOUR BOSS. It tells us what hour it is!", time: { hour: 3, minute: 0 }, tips: "Here it is pointing at 3!", live: true },
        { text: "The LONG hand is the MINUTE hand. When it points to 12, it's 'o'clock'!", time: { hour: 3, minute: 0 }, tips: "Long hand at 12 means exactly 3:00!", live: true },
        { text: "Watch it move to 6:00! The hour boss points to 6.", time: { hour: 6, minute: 0 }, tips: "Can you see the short hand at 6?", live: true }
      ]
    },
    digital: {
      title: "Digital Match-Up",
      steps: [
        { text: "Digital clocks use numbers! 12:00 means 12 o'clock.", time: { hour: 12, minute: 0 }, digital: "12:00", live: true },
        { text: "The first number is the HOUR. The next is the MINUTES.", time: { hour: 5, minute: 0 }, digital: "05:00", live: true },
        { text: "Let's see 5:00 on BOTH! They look different but show the same time.", time: { hour: 5, minute: 0 }, digital: "05:00", tips: "Matching hands to numbers is fun!", live: true }
      ]
    },
    roman: {
      title: "The Roman Mystery",
      steps: [
        { text: "Some clocks use Roman Letters! They are very old and cool.", time: { hour: 12, minute: 0 }, type: 'roman', live: true },
        { text: "I is 1, II is 2, and III is 3!", time: { hour: 3, minute: 0 }, type: 'roman', tips: "Three lines means 3 o'clock!", live: true },
        { text: "V is 5, and X is 10. Let's look at VI (6)!", time: { hour: 6, minute: 0 }, type: 'roman', tips: "V + I = 6!", live: true }
      ]
    }
  };

  // --- QUIZ DATA ---
  const questions: Record<Difficulty, Question[]> = {
    beginner: [
      { question: "Can you find 4:00 o'clock?", options: ["3:00", "4:00", "5:00"], answer: "4:00", time: { hour: 4, minute: 0 }, type: 'analog', explanation: "The hour boss is pointing right at 4!" },
      { question: "Which digital clock says 10:00?", options: ["10:00", "01:00", "12:00"], answer: "10:00", time: { hour: 10, minute: 0 }, type: 'digital', explanation: "The numbers are 1-0 for ten!" }
    ],
    medium: [
      { question: "What time is it in this picture?", options: ["6:00", "12:00", "9:00"], answer: "6:00", time: { hour: 6, minute: 0 }, type: 'analog', explanation: "The short hand is at the bottom for 6!" },
      { question: "Half-past 2:00 means 2:30. Find 2:30!", options: ["2:00", "2:30", "3:00"], answer: "2:30", time: { hour: 2, minute: 30 }, type: 'analog', explanation: "The long hand moved halfway around to 6!" }
    ],
    expert: [
      { question: "Look at the Roman Letters! What time is 'X' o'clock?", options: ["5:00", "10:00", "12:00"], answer: "10:00", time: { hour: 10, minute: 0 }, type: 'roman', explanation: "X stands for the number 10!" },
      { question: "Find 'XII' o'clock on the clock!", options: ["XII", "IX", "V"], answer: "XII", time: { hour: 12, minute: 0 }, type: 'roman', explanation: "XII is the king of the clock! It's 12!" }
    ]
  };

  const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  const handleNextStep = () => {
    if (lessonStep < lessons[lessonType].steps.length - 1) {
      setLessonStep(lessonStep + 1);
      playClick();
    } else {
      setGameState('menu');
      playMagic();
    }
  };

  const handleAnswer = (selected: string) => {
    const q = questions[quizDifficulty][quizIndex];
    if (selected === q.answer) {
      playCorrect();
      setScore(score + 15);
      // Feedback state now persists until dismissed via Overlay
      setFeedback({ isCorrect: true, text: `Correct! ${q.explanation}` });
    } else {
      playWrong();
      setFeedback({ isCorrect: false, text: "Almost! Look where the short hand points." });
    }
  };

  const handleNextQuestion = () => {
       setFeedback(null);
       if (quizIndex < questions[quizDifficulty].length - 1) {
          setQuizIndex(quizIndex + 1);
       } else {
          setGameState('celebration');
          playVictory();
       }
  };

  const handleRetry = () => {
      setFeedback(null);
      // Allow retry without advancing
  };

  // renderClock now supports live mode (uses `now`), and always shows a second hand
  const renderClock = (
    time: { hour: number; minute: number },
    type: 'numeric' | 'roman' = 'numeric',
    showDigital?: string,
    live: boolean = false,
    showNumbersLocal: boolean = true
  ) => {
    // If live is true, use the `now` state for hour/minute/second; otherwise use provided time and 0 seconds
    const source = live ? { hour: now.getHours(), minute: now.getMinutes(), second: now.getSeconds(), ms: now.getMilliseconds() } : { hour: time.hour % 24, minute: time.minute, second: 0, ms: 0 };

    const hourForRotation = source.hour % 12;
    const hourRotation = hourForRotation * 30 + (source.minute * 0.5) + (source.second * (0.5/60));
    const minuteRotation = source.minute * 6 + (source.second * 0.1);
    // Second rotation: discrete if ageTier is baby/little (now updates per-second), continuous if clever/master
    const secondProgress = (source.second * 1000 + source.ms) / 1000; // seconds fraction
    const secondRotation = secondProgress * 6;

    return (
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-[10px] border-indigo-600 bg-white shadow-2xl flex items-center justify-center">
          {/* Numbers */}
          {showNumbersLocal && [...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute font-black text-xl sm:text-2xl text-indigo-800"
              style={{
                transform: `rotate(${(i + 1) * 30}deg) translateY(-105px) rotate(-${(i + 1) * 30}deg)`,
                left: 'calc(50% - 0.5em - 1px)',
                top: 'calc(50% - 0.5em)'
              }}
            >
              {type === 'numeric' ? (i + 1) : romanNumerals[i]}
            </div>
          ))}

          {/* Hour hand */}
          <motion.div
            className="absolute w-2.5 h-16 sm:h-20 bg-orange-500 rounded-full origin-bottom z-20 shadow-sm"
            animate={{ rotate: hourRotation }}
            style={{ bottom: '50%' }}
          />
          {/* Minute hand */}
          <motion.div
            className="absolute w-2 h-24 sm:h-28 bg-indigo-900 rounded-full origin-bottom z-10 shadow-sm"
            animate={{ rotate: minuteRotation }}
            style={{ bottom: '50%' }}
          />

          {/* Second hand */}
          <motion.div
            className="absolute w-0.5 h-28 sm:h-32 bg-red-500 rounded origin-bottom z-5 shadow-sm"
            animate={{ rotate: secondRotation }}
            style={{ bottom: '50%' }}
          />

          <div className="absolute w-5 h-5 bg-indigo-600 rounded-full z-30 ring-4 ring-white shadow-md" />
        </div>

        {showDigital && (
           <motion.div
             initial={{ scale: 0.8 }}
             animate={{ scale: 1 }}
             className="bg-black text-green-400 font-mono text-4xl px-6 py-3 rounded-2xl border-4 border-gray-800 shadow-inner flex gap-2 items-center"
           >
              <span>{showDigital}</span>
              <span className="text-xl text-green-700">o&apos;clock</span>
           </motion.div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-indigo-50 flex flex-col items-center safe-area-inset p-4 sm:p-6 overflow-y-auto">
      {/* HUD / Header */}
      <div className="w-full max-w-lg flex justify-between items-center mb-6">
        <Button variant="ghost" onClick={gameState === 'menu' ? onQuit : () => setGameState('menu')} className="bg-white/80 rounded-2xl shadow-sm">
          <ArrowLeft className="mr-2 h-5 w-5" /> {gameState === 'menu' ? 'Quit' : 'Back'}
        </Button>
        <div className="flex gap-2 items-center">
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-indigo-100 font-bold text-indigo-700 flex items-center">
             <Star className="mr-2 h-5 w-5 fill-yellow-400 text-yellow-500" /> {score}
          </div>
          <button
            onClick={() => toggleSound()}
            className="ml-2 bg-white p-2 rounded-full shadow-sm border border-indigo-50"
            aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5 text-indigo-700" /> : <VolumeX className="h-5 w-5 text-indigo-400" />}
          </button>
          <button className="ml-2 bg-white px-3 py-1 rounded-full text-xs" onClick={() => setShowSoundOnboard(true)}>Sound help</button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full max-w-md space-y-6 text-center">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-4 border-white ring-4 ring-indigo-100">
               <h1 className="text-3xl font-black text-indigo-900 mb-2 uppercase italic tracking-tighter">Clock Quest! ⏰</h1>
               <p className="text-indigo-600 font-medium mb-4">What do you want to do today, {playerName}?</p>

               <div className="mb-4">
                 <div className="text-sm text-muted-foreground mb-2">Choose an age-appropriate tier</div>
                 <div className="flex gap-2 justify-center">
                   <button onClick={() => setAgeTier('baby')} className={`px-3 py-2 rounded-lg ${ageTier==='baby'? 'bg-primary text-white':'bg-gray-100'}`}>Tiny (3-5)</button>
                   <button onClick={() => setAgeTier('little')} className={`px-3 py-2 rounded-lg ${ageTier==='little'? 'bg-primary text-white':'bg-gray-100'}`}>Little (5-8)</button>
                   <button onClick={() => setAgeTier('clever')} className={`px-3 py-2 rounded-lg ${ageTier==='clever'? 'bg-primary text-white':'bg-gray-100'}`}>Clever (9-12)</button>
                   <button onClick={() => setAgeTier('master')} className={`px-3 py-2 rounded-lg ${ageTier==='master'? 'bg-primary text-white':'bg-gray-100'}`}>Master (12-15)</button>
                 </div>
                 <div className="text-xs text-muted-foreground mt-2">Tip: younger tiers use discrete second ticks; older tiers show smooth continuous motion.</div>
                 {(ageTier === 'clever' || ageTier === 'master') && (
                   <div className="mt-2 text-xs text-muted-foreground flex gap-2 justify-center items-center">
                     <label className="text-sm">Advanced:</label>
                     <button className="px-2 py-1 rounded bg-gray-100 text-xs" onClick={() => setShowNumbers(s => !s)}>{showNumbers ? 'Hide numbers' : 'Show numbers'}</button>
                     <button className="px-2 py-1 rounded bg-gray-100 text-xs" onClick={() => setShowWorldClock(true)}>World clock</button>
                   </div>
                 )}
               </div>

               <div className="space-y-4">
                  <Button
                    variant="outline"
                    className="w-full h-20 text-xl font-bold rounded-[1.5rem] border-4 border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 flex gap-4 pr-10"
                    onClick={() => setGameState('lesson')}
                  >
                    <BookOpen className="h-10 w-10 text-orange-400 ml-4" />
                    <div className="text-left">
                       <div className="text-lg">Clock School</div>
                       <div className="text-xs text-muted-foreground font-normal">Learn Hands & Digital</div>
                    </div>
                  </Button>

                  <Button
                    className="w-full h-20 text-xl font-bold rounded-[1.5rem] bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex gap-4 pr-10"
                    onClick={() => setGameState('quiz-select')}
                  >
                    <Trophy className="h-10 w-10 text-yellow-400 ml-4" />
                    <div className="text-left">
                       <div className="text-lg">Clock Challenge</div>
                       <div className="text-xs text-indigo-200 font-normal">Win Stars!</div>
                    </div>
                  </Button>

                  <div className="mt-4 flex gap-2">
                    <Button variant="ghost" onClick={() => setShowParentHints(true)}>Parent tips</Button>
                    <Button variant="ghost" onClick={() => toggleSound()} aria-label="Toggle sounds">{soundEnabled ? 'Mute sounds' : 'Enable sounds'}</Button>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {gameState === 'lesson' && (
           <motion.div key="lesson" className="w-full max-w-lg space-y-6">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-xl text-center space-y-6">
                 <div className="flex justify-center gap-2 mb-2">
                    {['numeric', 'digital', 'roman'].map((t) => (
                       <button
                         key={t}
                         className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${lessonType === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'}`}
                         onClick={() => { setLessonType(t as LessonType); setLessonStep(0); }}
                       >
                          {t}
                       </button>
                    ))}
                 </div>

                 {renderClock(
                   lessons[lessonType].steps[lessonStep].time,
                   lessons[lessonType].steps[lessonStep].type || 'numeric',
                   lessons[lessonType].steps[lessonStep].digital,
                   /* live */ lessons[lessonType].steps[lessonStep].live && true,
                   showNumbers
                 )}

                 <div className="min-h-[6rem] flex flex-col items-center justify-center">
                   <h3 className="text-2xl font-black text-indigo-900 leading-tight mb-2">
                     {lessons[lessonType].steps[lessonStep].text}
                   </h3>
                   {lessons[lessonType].steps[lessonStep].tips && (
                     <div className="bg-orange-50 text-orange-700 p-2 rounded-xl text-sm font-medium border border-orange-100 italic">
                        💡 {lessons[lessonType].steps[lessonStep].tips}
                     </div>
                   )}
                 </div>

                 <Button
                   className="w-full h-16 text-xl rounded-2xl bg-orange-500 hover:bg-orange-600 shadow-lg"
                   onClick={handleNextStep}
                 >
                   {lessonStep < lessons[lessonType].steps.length - 1 ? "Next Tip ➡️" : "Finish Lesson 🏆"}
                 </Button>
              </div>
           </motion.div>
        )}

        {gameState === 'quiz-select' && (
          <motion.div key="quiz-sel" className="w-full max-w-sm text-center bg-white p-8 rounded-[2.5rem] shadow-xl border-4 border-indigo-100">
             <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
             <h2 className="text-2xl font-black text-indigo-900 mb-6">CHOOSE YOUR CHALLENGE!</h2>
             <div className="space-y-4">
                {['beginner', 'medium', 'expert'].map((d) => (
                   <Button
                     key={d}
                     className={`w-full h-16 text-lg font-bold rounded-2xl uppercase shadow-md
                        ${d === 'beginner' ? 'bg-green-500' : d === 'medium' ? 'bg-orange-500' : 'bg-red-500'}
                     `}
                     onClick={() => { setQuizDifficulty(d as Difficulty); setQuizIndex(0); setGameState('quiz'); }}
                   >
                     {d}
                   </Button>
                ))}
             </div>
          </motion.div>
        )}

        {gameState === 'quiz' && (
           <motion.div key="quiz" className="w-full max-w-lg space-y-6">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-xl text-center relative">
                 <div className="absolute top-4 right-6 text-indigo-300 font-black text-sm">
                    {quizIndex + 1} / {questions[quizDifficulty].length}
                 </div>

                 {renderClock(
                   questions[quizDifficulty][quizIndex].time,
                   questions[quizDifficulty][quizIndex].type === 'roman' ? 'roman' : 'numeric',
                   questions[quizDifficulty][quizIndex].type === 'digital' ? questions[quizDifficulty][quizIndex].answer : undefined,
                   /* live */ false,
                   showNumbers
                 )}

                 <div className="mt-8">
                    <h3 className="text-xl font-bold text-indigo-900 mb-6 flex items-center justify-center gap-2 leading-snug">
                       <Lightbulb className="h-6 w-6 text-yellow-500" />
                       {questions[quizDifficulty][quizIndex].question}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                       {questions[quizDifficulty][quizIndex].options.map((opt) => (
                          <Button
                            key={opt}
                            className="h-16 text-xl font-black rounded-2xl border-4 border-indigo-50 bg-white text-indigo-800 hover:bg-indigo-50 hover:border-indigo-300 shadow-sm"
                            onClick={() => handleAnswer(opt)}
                          >
                             {opt}
                          </Button>
                       ))}
                    </div>
                 </div>

                 <AnimatePresence>
                    {feedback && (
                       <FeedbackOverlay
                          type={feedback.isCorrect ? 'success' : 'error'}
                          message={feedback.text}
                          onNext={() => {
                             if (feedback.isCorrect) {
                                handleNextQuestion();
                             } else {
                                handleRetry();
                             }
                          }}
                          onRetry={!feedback.isCorrect ? handleRetry : undefined}
                          nextLabel={feedback.isCorrect ? "Next Question" : "Try Again"}
                          autoSpeak={true}
                       />
                    )}
                 </AnimatePresence>
              </div>
           </motion.div>
        )}

        {gameState === 'celebration' && (
          <motion.div key="win" className="text-center bg-white p-10 rounded-[3rem] shadow-2xl border-8 border-yellow-400 max-w-lg w-full">
            <Confetti />
            <div className="text-8xl mb-6">👑</div>
            <h1 className="text-4xl font-black text-indigo-900 mb-4 tracking-tight uppercase italic">Clock Champion!</h1>
            <p className="text-xl text-indigo-700 mb-8 font-bold">
              You found {score} stars on your Clock Quest!
              <br />
              Namaste, Time Traveler! 🙏
            </p>
            <Button
              onClick={() => onComplete(score)}
              className="w-full py-8 text-2xl font-black rounded-3xl bg-yellow-400 text-yellow-900 hover:bg-yellow-500 shadow-xl ring-4 ring-yellow-200"
            >
              FINISH QUEST!
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <ClockQuestParentHintDialog open={showParentHints} onOpenChange={(v) => setShowParentHints(v)} />
      <SoundOnboardingDialog open={showSoundOnboard} onOpenChange={(v) => setShowSoundOnboard(v)} onEnableSounds={() => { if(!soundEnabled) toggleSound(); }} />
      {showWorldClock && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white p-6 rounded-2xl max-w-lg w-full">
            <h3 className="text-xl font-bold mb-2">World Clock (Simple offsets)</h3>
            <p className="text-sm text-muted-foreground mb-4">This is a simple MVP list of timezones and offsets. For advanced lessons, integrate a map.</p>
            <ul className="space-y-2 text-sm">
              <li><strong>Local:</strong> {new Date().toLocaleString()}</li>
              <li><strong>UTC:</strong> {new Date().toUTCString()}</li>
              <li><strong>New York (ET):</strong> {new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })}</li>
              <li><strong>London (GMT):</strong> {new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' })}</li>
              <li><strong>Delhi (IST):</strong> {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</li>
            </ul>
            <div className="mt-4 flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowWorldClock(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClockQuest;
