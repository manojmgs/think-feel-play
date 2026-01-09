import { useState, useCallback } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { speakText, stopSpeaking } from '@/lib/tts';

interface VoiceButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

// Simple browser-based TTS for now (no Cloud required)
// Can be upgraded to ElevenLabs later with Cloud
const VoiceButton = ({ text, size = 'md', className = '', label }: VoiceButtonProps) => {
  const { language, t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = useCallback(() => {
    // Map internal language codes (en, es, hi) to standard locales
    const langMap: Record<string, string> = {
      en: 'en-US',
      es: 'es-ES',
      hi: 'hi-IN',
    };
    const targetLang = langMap[language] || 'en-US';

    speakText(
      text,
      targetLang,
      () => setIsPlaying(true),  // onStart
      () => setIsPlaying(false), // onEnd
      () => setIsPlaying(false)  // onError
    );
  }, [text, language]);

  const sizeClasses = {
    sm: 'h-10 w-10 text-lg',
    md: 'h-12 w-12 text-xl',
    lg: 'h-14 min-w-14 text-2xl px-4',
  };

  return (
    <Button
      onClick={speak}
      variant="outline"
      className={`rounded-full ${sizeClasses[size]} ${isPlaying ? 'bg-primary text-primary-foreground animate-pulse' : ''} ${className}`}
      title={t('tapToHear')}
    >
      <Volume2 className={size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6'} />
      {label && <span className="ml-2 text-kid-sm">{label}</span>}
    </Button>
  );
};

interface ReadAloudSectionProps {
  questionText: string;
  storyText?: string;
  answerOptions?: string[];
}

// Combined component for reading question + answers
export const ReadAloudSection = ({ questionText, storyText, answerOptions }: ReadAloudSectionProps) => {
  const { t, language } = useLanguage();
  const [isReadingAll, setIsReadingAll] = useState(false);

  // Map internal language codes (en, es, hi) to standard locales
  const langMap: Record<string, string> = {
    en: 'en-US',
    es: 'es-ES',
    hi: 'hi-IN',
  };
  const targetLang = langMap[language] || 'en-US';

  const readAll = useCallback(() => {
    stopSpeaking();

    const fullText = [
      storyText,
      questionText,
      answerOptions?.length ? (
          language === 'es' ? 'Las respuestas son: ' :
          language === 'hi' ? 'उत्तर हैं: ' :
          'The answers are: '
      ) + answerOptions.join('. ') : '',
    ].filter(Boolean).join('. ');

    speakText(
      fullText,
      targetLang,
      () => setIsReadingAll(true),
      () => setIsReadingAll(false),
      () => setIsReadingAll(false)
    );
  }, [questionText, storyText, answerOptions, language]);

  return (
    <div className="flex items-center gap-2 justify-center mb-4">
      <Button
        onClick={readAll}
        variant="outline"
        className={`h-12 px-4 rounded-full ${isReadingAll ? 'bg-primary text-primary-foreground animate-pulse' : ''}`}
      >
        <Volume2 className="h-5 w-5 mr-2" />
        {t('tapToHear')} 🔊
      </Button>
    </div>
  );
};

export default VoiceButton;
