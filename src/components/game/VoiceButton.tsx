import { useState, useCallback } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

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
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set language based on app language
      const langMap: Record<string, string> = {
        en: 'en-US',
        es: 'es-ES',
        hi: 'hi-IN',
      };
      utterance.lang = langMap[language] || 'en-US';
      utterance.rate = 0.9; // Slightly slower for kids
      utterance.pitch = 1.1; // Slightly higher pitch for friendliness

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    }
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
  const { t } = useLanguage();
  const [isReadingAll, setIsReadingAll] = useState(false);

  const readAll = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const fullText = [
        storyText,
        questionText,
        answerOptions?.length ? 'The answers are: ' + answerOptions.join('. ') : '',
      ].filter(Boolean).join('. ');

      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.rate = 0.85;
      utterance.pitch = 1.1;

      utterance.onstart = () => setIsReadingAll(true);
      utterance.onend = () => setIsReadingAll(false);
      utterance.onerror = () => setIsReadingAll(false);

      window.speechSynthesis.speak(utterance);
    }
  }, [questionText, storyText, answerOptions]);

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
