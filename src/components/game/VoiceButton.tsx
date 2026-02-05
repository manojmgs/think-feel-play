import { useState, useCallback } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { speakText } from '@/lib/tts';

interface VoiceButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
  onSpoken?: () => void;
}

// Simple browser-based TTS for now (no Cloud required)
// Can be upgraded to ElevenLabs later with Cloud
const VoiceButton = ({ text, size = 'md', className = '', label, onSpoken }: VoiceButtonProps) => {
  const { language, t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = useCallback(() => {
    speakText(
      text,
      language,
      () => {
        setIsPlaying(true);
        onSpoken?.();
      },
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  }, [text, language, onSpoken]);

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


export default VoiceButton;
