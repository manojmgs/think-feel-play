import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { Clock, Star, ArrowLeft, ArrowRight, Play, Award, BookOpen, Lightbulb, Trophy } from 'lucide-react';
import Confetti from '../Confetti';
import FeedbackOverlay from '../FeedbackOverlay';

interface ClockQuestProps {
  playerName: string;
  onQuit: () => void;
  onComplete: (score: number) => void;
}

type GameMode = 'menu' | 'lesson' | 'quiz-select' | 'quiz' | 'celebration';
type LessonType = 'numeric' | 'digital' | 'roman';
type Difficulty = 'beginner' | 'medium' | 'expert';

interface Question {
  question: string;
  options: string[];
  answer: string;
  time: { hour: number; minute: number };
  type: 'analog' | 'digital' | 'roman';
  explanation: string;
}

const ClockQuest = ({ playerName, onQuit, onComplete }: ClockQuestProps) => {
  const { playCorrect, playWrong, playVictory, playClick, playMagic } = useSoundEffects();

  const [gameState, setGameState] = useState<GameMode>('menu');
  const [lessonType, setLessonType] = useState<LessonType>('numeric');
  const [lessonStep, setLessonStep] = useState(0);
  const [quizDifficulty, setQuizDifficulty] = useState<Difficulty>('beginner');
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // --- LESSON DATA ---
  const lessons: Record<LessonType, { title: string; steps: any[] }> = {
    numeric: {
      title: "The Number Clock",
      steps: [
        { text: `Hi ${playerName}! Let's meet the Number Clock!`, time: { hour: 12, minute: 0 }, tips: "The numbers go from 1 to 12 in a big circle!" },
        { text: "The SHORT hand is the HOUR BOSS. It tells us what hour it is!", time: { hour: 3, minute: 0 }, tips: "Here it is pointing at 3!" },
        { text: "The LONG hand is the MINUTE hand. When it points to 12, it's 'o'clock'!", time: { hour: 3, minute: 0 }, tips: "Long hand at 12 means exactly 3:00!" },
        { text: "Watch it move to 6:00! The hour boss points to 6.", time: { hour: 6, minute: 0 }, tips: "Can you see the short hand at 6?" }
      ]
    },
    digital: {
      title: "Digital Match-Up",
      steps: [
        { text: "Digital clocks use numbers! 12:00 means 12 o'clock.", time: { hour: 12, minute: 0 }, digital: "12:00" },
        { text: "The first number is the HOUR. The next is the MINUTES.", time: { hour: 5, minute: 0 }, digital: "05:00" },
        { text: "Let's see 5:00 on BOTH! They look different but show the same time.", time: { hour: 5, minute: 0 }, digital: "05:00", tips: "Matching hands to numbers is fun!" }
      ]
    },
    roman: {
      title: "The Roman Mystery",
      steps: [
        { text: "Some clocks use Roman Letters! They are very old and cool.", time: { hour: 12, minute: 0 }, type: 'roman' },
        { text: "I is 1, II is 2, and III is 3!", time: { hour: 3, minute: 0 }, type: 'roman', tips: "Three lines means 3 o'clock!" },
        { text: "V is 5, and X is 10. Let's look at VI (6)!", time: { hour: 6, minute: 0 }, type: 'roman', tips: "V + I = 6!" }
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

  const renderClock = (time: { hour: number; minute: number }, type: 'numeric' | 'roman' = 'numeric', showDigital?: string) => {
    const hourRotation = (time.hour % 12) * 30 + (time.minute * 0.5);
    const minuteRotation = time.minute * 6;

    return (
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-[10px] border-indigo-600 bg-white shadow-2xl flex items-center justify-center">
          {/* Numbers */}
          {[...Array(12)].map((_, i) => (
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

          {/* Hands */}
          <motion.div
            className="absolute w-2.5 h-16 sm:h-20 bg-orange-500 rounded-full origin-bottom z-20 shadow-sm"
            animate={{ rotate: hourRotation }}
            style={{ bottom: '50%' }}
          />
          <motion.div
            className="absolute w-2 h-24 sm:h-28 bg-indigo-900 rounded-full origin-bottom z-10 shadow-sm"
            animate={{ rotate: minuteRotation }}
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
        <div className="flex gap-2">
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-indigo-100 font-bold text-indigo-700 flex items-center">
             <Star className="mr-2 h-5 w-5 fill-yellow-400 text-yellow-500" /> {score}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full max-w-md space-y-6 text-center">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-4 border-white ring-4 ring-indigo-100">
               <h1 className="text-3xl font-black text-indigo-900 mb-2 uppercase italic tracking-tighter">Clock Quest! ⏰</h1>
               <p className="text-indigo-600 font-medium mb-8">What do you want to do today, {playerName}?</p>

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
                   lessons[lessonType].steps[lessonStep].digital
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
                   questions[quizDifficulty][quizIndex].type === 'digital' ? questions[quizDifficulty][quizIndex].answer : undefined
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
    </div>
  );
};

export default ClockQuest;
