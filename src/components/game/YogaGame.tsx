import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Award, Volume2, ArrowRight, Heart, Brain, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { speakText, stopSpeaking } from '@/lib/tts';
import { yogaPoses, YogaPose, logicQuizQuestions } from '@/data/games/yogaContent';
import { getLocalizedQuestion } from '@/data/multiLangQuestions';
import Confetti from './Confetti';
import { Input } from '@/components/ui/input';

interface YogaGameProps {
  onComplete: () => void;
  onQuit: () => void;
}

const YogaGame = ({ onComplete, onQuit }: YogaGameProps) => {
  const { language, t } = useLanguage();
  const { playCorrect, playVictory, playMagic, playWrong } = useSoundEffects();

  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const [customPoseName, setCustomPoseName] = useState('');
  const [showCustomPose, setShowCustomPose] = useState(false);

  // Menu & Quiz State
  const [mode, setMode] = useState<'menu' | 'poses' | 'quiz'>('menu');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<boolean>(false);
  const quizQuestions = logicQuizQuestions.map(q => getLocalizedQuestion(q, language));

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Group poses by difficulty for progressive flow
  const sortedPoses = [...yogaPoses].sort((a, b) => {
      const diffOrder = { easy: 1, medium: 2, hard: 3 };
      return diffOrder[a.difficulty] - diffOrder[b.difficulty];
  });

  const currentPose = sortedPoses[currentPoseIndex];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopSpeaking();
    };
  }, []);

  const handleStartPose = () => {
    setIsPlaying(true);
    setTimeLeft(currentPose.duration);
    playMagic();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handlePoseComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handlePoseComplete = () => {
    setIsPlaying(false);
    playCorrect();
    // Vibrate for success
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  };

  const handleNext = () => {
    if (currentPoseIndex < sortedPoses.length - 1) {
      setCurrentPoseIndex(prev => prev + 1);
      setTimeLeft(0);
    } else {
      setIsFinished(true);
      playVictory();
    }
  };

  const handleQuizAnswer = (index: number) => {
    if (quizFeedback) return;
    setSelectedAnswer(index);
    setQuizFeedback(true);

    const correct = quizQuestions[quizIndex].options[index].isCorrect;
    if (correct) {
        playCorrect();
        if (navigator.vibrate) navigator.vibrate(50);
    } else {
        playWrong();
        if (navigator.vibrate) navigator.vibrate([50, 100, 50]);
    }

    setTimeout(() => {
         if (quizIndex < quizQuestions.length - 1) {
             setQuizIndex(prev => prev + 1);
             setSelectedAnswer(null);
             setQuizFeedback(false);
         } else {
             setIsFinished(true);
             playVictory();
         }
    }, 2000); // 2s delay to read feedback
  };

  const handleSpeakInstruction = () => {
    if (mode === 'quiz') {
        const q = quizQuestions[quizIndex];
        const text = `${q.story}. ${q.question}`;
        // Map simplified language codes to standard locales
        const langMap: Record<string, string> = {
            en: 'en-US',
            es: 'es-ES',
            hi: 'hi-IN',
        };
        speakText(text, langMap[language] || 'en-US');
    } else {
        const text = `${currentPose.name[language]}. ${currentPose.instruction[language]}`;
        // Map simplified language codes to standard locales
        const langMap: Record<string, string> = {
            en: 'en-US',
            es: 'es-ES',
            hi: 'hi-IN',
        };
        speakText(text, langMap[language] || 'en-US');
    }
  };

  const toggleFavorite = () => {
    if (favorites.includes(currentPose.id)) {
        setFavorites(prev => prev.filter(id => id !== currentPose.id));
    } else {
        setFavorites(prev => [...prev, currentPose.id]);
        playMagic();
    }
  };

  if (mode === 'menu') {
    return (
        <div className="fixed inset-0 min-h-[100dvh] bg-blue-50 flex flex-col items-center justify-center p-6 text-center z-50">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full mx-auto space-y-6">
                <div className="text-6xl mb-2">🧘‍♀️</div>
                <h1 className="text-3xl font-bold text-purple-600 mb-6">
                    {language === 'es' ? 'Campeón de Yoga' : language === 'hi' ? 'योग चैंपियन' : 'Yoga Champ'}
                </h1>

                <div className="space-y-4">
                    <Button
                        className="w-full h-16 text-xl bg-orange-400 hover:bg-orange-500 rounded-2xl shadow-md transition-transform active:scale-95"
                        onClick={() => {
                            setMode('poses');
                            setShowDisclaimer(true);
                        }}
                    >
                       <span className="mr-2">🧘</span>
                       {language === 'es' ? 'Practicar' : language === 'hi' ? 'अभ्यास' : 'Practice'}
                    </Button>

                    <Button
                        className="w-full h-16 text-xl bg-indigo-500 hover:bg-indigo-600 rounded-2xl shadow-md transition-transform active:scale-95"
                        onClick={() => setMode('quiz')}
                    >
                       <span className="mr-2">🧠</span>
                       {language === 'es' ? 'Detective' : language === 'hi' ? 'जासूस' : 'Detective'}
                    </Button>

                     <Button
                        variant="ghost"
                        className="w-full"
                        onClick={onQuit}
                    >
                       {t('back')}
                    </Button>
                </div>
            </div>
        </div>
    );
  }

  // Quiz View
  if (mode === 'quiz' && !isFinished) {
      const q = quizQuestions[quizIndex];
      if (!q) return null;

      return (
        <div className="fixed inset-0 min-h-[100dvh] bg-indigo-50 z-50 flex flex-col items-center p-4 pt-10 overflow-y-auto">
            {/* Header */}
            <div className="w-full max-w-sm flex justify-between items-center mb-6 z-10">
                <Button variant="ghost" onClick={() => setMode('menu')} className="bg-white/50 rounded-2xl"><RotateCcw /></Button>
                <div className="bg-white px-4 py-1 rounded-full text-indigo-600 font-bold shadow-sm">
                    {quizIndex + 1} / {quizQuestions.length}
                </div>
                <Button variant="ghost" onClick={handleSpeakInstruction} className="bg-white/50 rounded-2xl"><Volume2 /></Button>
            </div>

            {/* Question Card */}
            <div className="w-full max-w-sm bg-white rounded-[2rem] p-6 shadow-xl flex-1 flex flex-col mb-4 ring-4 ring-white/50">
                    <div className="bg-indigo-100 p-4 rounded-2xl text-indigo-700 font-medium mb-4 text-sm flex gap-2 items-start">
                        <span className="text-xl">🕵️‍♀️</span>
                        <span>{q.story}</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 leading-tight">
                        {q.question}
                    </h3>

                    <div className="space-y-3 flex-1">
                        {q.options.map((opt, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleQuizAnswer(idx)}
                                disabled={quizFeedback}
                                className={`w-full p-4 rounded-2xl text-left transition-all border-[3px] flex items-center gap-4 group relative overflow-hidden
                                    ${selectedAnswer === idx 
                                        ? (opt.isCorrect 
                                            ? 'bg-green-100 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]' 
                                            : 'bg-red-100 border-red-500')
                                        : 'bg-white border-indigo-50 hover:border-indigo-200 hover:bg-indigo-50/50 hover:scale-[1.02]'
                                    }
                                    ${quizFeedback && opt.isCorrect ? 'bg-green-100 border-green-500 ring-4 ring-green-200 shadow-xl scale-[1.03] z-10' : ''}
                                `}
                            >
                                <div className="text-3xl bg-white w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">{opt.emoji}</div>
                                <span className="font-bold text-lg text-gray-700 group-hover:text-indigo-700">{opt.text}</span>
                                {selectedAnswer === idx && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="ml-auto text-2xl"
                                    >
                                        {opt.isCorrect ? '✅' : '❌'}
                                    </motion.div>
                                )}
                            </button>
                        ))}
                    </div>

                {/* Feedback Area */}
                <div className="min-h-[4rem] mt-6 flex items-center justify-center">
                    <AnimatePresence>
                        {quizFeedback && selectedAnswer !== null && (
                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className={`p-4 rounded-2xl w-full text-center font-bold text-lg shadow-lg border-2
                                    ${quizQuestions[quizIndex].options[selectedAnswer].isCorrect 
                                        ? 'bg-green-100 text-green-700 border-green-200' 
                                        : 'bg-orange-100 text-orange-700 border-orange-200'
                                    }
                                `}
                            >
                                {quizQuestions[quizIndex].options[selectedAnswer].feedback}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
      );
  }

  if (showDisclaimer) {
      return (
          <div className="fixed inset-0 min-h-[100dvh] bg-orange-50 z-50 flex flex-col items-center justify-center p-6 text-center">
              <div className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full mx-auto">
                  <span className="text-4xl mb-4 block">🧘‍♂️✨</span>
                  <h2 className="text-xl font-bold text-orange-600 mb-2">
                      {language === 'es' ? 'Espacio Seguro' : language === 'hi' ? 'सुरक्षित स्थान' : 'Safe Space'}
                  </h2>
                  <p className="text-gray-600 mb-6 text-sm">
                      {language === 'es'
                        ? 'Padres: asegúrense de que su hijo tenga suficiente espacio para moverse de forma segura. ¡Diviértanse!'
                        : language === 'hi'
                        ? 'माता-पिता: सुनिश्चित करें कि आपके बच्चे के पास सुरक्षित रूप से घूमने के लिए पर्याप्त जगह है। मजे करो!'
                        : 'Parents: Please make sure your child has enough space to move safely. Have fun!'}
                  </p>
                  <Button
                    className="w-full h-12 text-lg rounded-xl bg-gradient-to-r from-orange-400 to-pink-500 hover:opacity-90 transition-opacity"
                    onClick={() => setShowDisclaimer(false)}
                  >
                      {language === 'es' ? '¡Empezar!' : language === 'hi' ? 'शुरू करें!' : 'Start!'}
                  </Button>
                  <Button
                    variant="ghost"
                    className="mt-2 text-gray-400"
                    onClick={onQuit}
                  >
                      {t('back')}
                  </Button>
              </div>
          </div>
      );
  }

  if (isFinished) {
    return (
      <div className="fixed inset-0 min-h-[100dvh] bg-green-50 z-50 flex flex-col items-center justify-center p-6 text-center overflow-auto">
        <Confetti />
        <div className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full mx-auto">
            {!showCustomPose ? (
                <>
                    <span className="text-6xl mb-4 block">🏆</span>
                    <h2 className="text-2xl font-bold text-green-600 mb-2">
                        {language === 'es' ? '¡Increíble!' : language === 'hi' ? 'अद्भुत!' : 'Amazing!'}
                    </h2>
                    <p className="text-gray-600 mb-6">
                        {mode === 'quiz'
                            ? (language === 'es' ? '¡Eres un experto en yoga!' : language === 'hi' ? 'आप योग विशेषज्ञ हैं!' : 'You are a Yoga Expert!')
                            : (language === 'es' ? '¡Completaste tu sesión!' : language === 'hi' ? 'सत्र पूरा हुआ!' : 'You finished your session!')
                        }
                    </p>

                    {mode === 'poses' && (
                        <Button
                            className="w-full h-14 text-lg rounded-xl bg-gradient-to-r from-purple-400 to-indigo-500 mb-3 shadow-lg hover:translate-y-[-2px] transition-all"
                            onClick={() => setShowCustomPose(true)}
                        >
                            ✨ {language === 'es' ? 'Crear mi Postura' : language === 'hi' ? 'मेरा आसन बनाएं' : 'Create My Pose'}
                        </Button>
                    )}

                    <Button
                        variant="outline"
                        className="w-full h-12"
                        onClick={() => {
                            setIsFinished(false);
                            setMode('menu');
                            setQuizIndex(0);
                            setCurrentPoseIndex(0);
                        }}
                    >
                        {t('home')}
                    </Button>
                </>
            ) : (
                <>
                     <span className="text-6xl mb-4 block">✨🧘‍♀️</span>
                     <h3 className="text-xl font-bold text-purple-600 mb-4">
                        {language === 'es' ? 'Inventa una postura' : language === 'hi' ? 'एक आसन का आविष्कार करें' : 'Invent a Pose'}
                     </h3>
                     <Input
                        placeholder={language === 'es' ? 'Nombre de tu postura...' : language === 'hi' ? 'आपके आसन का नाम...' : 'Name your pose...'}
                        className="mb-4 text-center text-lg h-12 border-2 border-purple-200 focus-visible:ring-purple-400"
                        value={customPoseName}
                        onChange={(e) => setCustomPoseName(e.target.value)}
                     />
                     <Button
                        className="w-full h-12 bg-purple-500 hover:bg-purple-600"
                        onClick={onComplete}
                        disabled={!customPoseName.trim()}
                    >
                        {t('save')} & {t('exit')}
                    </Button>
                </>
            )}
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 min-h-[100dvh] flex flex-col ${currentPose.color} transition-colors duration-700`}>
      {/* Header */}
      <div className="p-4 flex justify-between items-center safe-area-top bg-white/30 backdrop-blur-sm">
        <Button variant="ghost" size="icon" onClick={onQuit} className="bg-white/50 hover:bg-white/80 rounded-full h-10 w-10">
            <RotateCcw className="h-5 w-5 text-gray-700" />
        </Button>
        <div className="flex gap-1">
             <span className="bg-white/50 px-3 py-1 rounded-full text-sm font-bold text-gray-700">
                {currentPoseIndex + 1} / {sortedPoses.length}
             </span>
        </div>
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleFavorite}
            className={`bg-white/50 hover:bg-white/80 rounded-full h-10 w-10 ${favorites.includes(currentPose.id) ? 'text-red-500' : 'text-gray-400'}`}
        >
            <Heart className={`h-5 w-5 ${favorites.includes(currentPose.id) ? 'fill-current' : ''}`} />
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-y-auto">
         <AnimatePresence mode="wait">
            <motion.div
                key={currentPose.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                className="w-full max-w-sm bg-white/90 backdrop-blur-md rounded-[2.5rem] p-6 shadow-2xl flex flex-col items-center text-center border-4 border-white"
            >
                {/* Animal Badge */}
                <div className="bg-white px-4 py-1 rounded-full shadow-sm text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">
                    {currentPose.animal}
                </div>

                {/* Main Emoji */}
                <motion.div
                    className="text-[8rem] sm:text-[10rem] mb-4 drop-shadow-lg cursor-pointer transform hover:scale-105 transition-transform"
                    animate={isPlaying ? {
                        scale: [1, 1.05, 1],
                        rotate: [0, 2, -2, 0]
                    } : {}}
                    transition={{ repeat: isPlaying ? Infinity : 0, duration: 4 }}
                    onClick={handleSpeakInstruction}
                >
                    {currentPose.emoji}
                </motion.div>

                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 leading-tight">
                    {currentPose.name[language]}
                </h2>

                <p className="text-gray-600 text-base sm:text-lg mb-6 leading-relaxed">
                    {currentPose.instruction[language]}
                </p>

                {/* Timer / Action Area */}
                <div className="w-full pt-2 pb-2">
                    {isPlaying && timeLeft > 0 ? (
                        <div className="flex flex-col items-center">
                            <motion.div
                                key={timeLeft}
                                initial={{ scale: 1.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="text-6xl font-black text-primary mb-2"
                            >
                                {timeLeft}
                            </motion.div>
                            <span className="text-sm text-gray-500 uppercase font-bold tracking-widest animate-pulse">
                                {language === 'es' ? 'Mantén...' : language === 'hi' ? 'रुको...' : 'Hold...'}
                            </span>
                        </div>
                    ) : timeLeft === 0 && !isPlaying ? (
                        <div className="space-y-3 w-full">
                            <Button
                                className="w-full h-14 text-xl rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:opacity-90 shadow-lg group relative overflow-hidden"
                                onClick={handleNext}
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                   {currentPoseIndex < sortedPoses.length - 1 ? (
                                       <>
                                         {language === 'es' ? 'Siguiente' : language === 'hi' ? 'अगला' : 'Next'}
                                         <ArrowRight className="h-6 w-6" />
                                       </>
                                   ) : (
                                       <>
                                         {language === 'es' ? 'Terminar' : language === 'hi' ? 'समाप्त' : 'Finish'}
                                         <Award className="h-6 w-6" />
                                       </>
                                   )}
                                </span>
                            </Button>
                        </div>
                    ) : (
                        <div className="flex gap-3 w-full">
                             <Button
                                variant="outline"
                                size="icon"
                                className="h-14 w-14 rounded-2xl border-2 flex-shrink-0"
                                onClick={handleSpeakInstruction}
                            >
                                <Volume2 className="h-6 w-6 text-gray-600" />
                            </Button>
                            <Button
                                className="flex-1 h-14 text-xl rounded-2xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                                onClick={handleStartPose}
                            >
                                {language === 'es' ? '¡Empezar!' : language === 'hi' ? 'शुरू करें!' : 'Start!'}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Benefit Tag */}
                {timeLeft === 0 && !isPlaying && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-medium border border-green-100"
                    >
                        ✨ {currentPose.benefit[language]}
                    </motion.div>
                )}
            </motion.div>
         </AnimatePresence>
      </div>

    </div>
  );
};

export default YogaGame;

