/**
 * Game Controls
 * 
 * Uniform controls available throughout the app:
 * - Back/Quit button
 * - Language switcher
 * - Voice pause/resume
 * - Full-screen toggle
 * - Parent access button (context-aware)
 */

import { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  X, 
  Volume2, 
  VolumeX, 
  Languages, 
  Maximize, 
  Minimize,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import { supportedLanguages } from '@/contexts/i18n';
import { toast } from 'sonner';

interface GameControlsProps {
  onBack?: () => void;
  onQuit?: () => void;
  onParentAccess?: () => void;
  showBack?: boolean;
  showQuit?: boolean;
  showLanguage?: boolean;
  showVoice?: boolean;
  showFullscreen?: boolean;
  showParent?: boolean;
  position?: 'top-left' | 'top-right' | 'floating';
  variant?: 'default' | 'game' | 'minimal';
}

export function GameControls({
  onBack,
  onQuit,
  onParentAccess,
  showBack = true,
  showQuit = false,
  showLanguage = true,
  showVoice = true,
  showFullscreen = true,
  showParent = false,
  position = 'top-right',
  variant = 'default',
}: GameControlsProps) {
  const { language, setLanguage, t } = useLanguage();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect mobile
    const checkMobile = () => {
      setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Listen for fullscreen changes
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        toast.success(t('game.controls.enteredFullscreen'));
      } else {
        await document.exitFullscreen();
        toast.success(t('game.controls.exitedFullscreen'));
      }
    } catch (err) {
      console.error('Fullscreen error:', err);
      toast.error(t('game.controls.fullscreenNotSupported'));
    }
  };

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    const langConfig = supportedLanguages.find(l => l.code === newLang);
    toast.success(t('game.controls.languageChanged', { name: langConfig?.name || newLang }));
  };

  const handleVoiceToggle = () => {
    setVoiceEnabled(!voiceEnabled);
    toast.success(voiceEnabled ? t('game.controls.voicePaused') : t('game.controls.voiceEnabled'));
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'floating': 'top-1/2 right-4 -translate-y-1/2',
  };

  const variantClasses = {
    default: 'gap-2',
    game: 'gap-1',
    minimal: 'gap-1',
  };

  const buttonSize = variant === 'minimal' ? 'sm' : 'default';

  return (
    <div 
      className={`fixed ${positionClasses[position]} z-50 flex ${variantClasses[variant]} safe-area-inset`}
      style={{ 
        flexDirection: position === 'floating' ? 'column' : 'row',
      }}
    >
      {/* Back Button */}
      {showBack && onBack && (
        <Button
          onClick={onBack}
          size={buttonSize}
          variant={variant === 'game' ? 'secondary' : 'ghost'}
          className={variant === 'game' ? 'bg-card/80 backdrop-blur hover:bg-card' : ''}
        >
          <ArrowLeft className="w-4 h-4" />
          {variant !== 'minimal' && <span className="ml-1">{t('common.back')}</span>}
        </Button>
      )}

      {/* Quit Button */}
      {showQuit && onQuit && (
        <Button
          onClick={onQuit}
          size={buttonSize}
          variant={variant === 'game' ? 'destructive' : 'ghost'}
          className={variant === 'game' ? 'bg-red-500/80 backdrop-blur hover:bg-red-500' : ''}
        >
          <X className="w-4 h-4" />
          {variant !== 'minimal' && <span className="ml-1">{t('game.controls.quit')}</span>}
        </Button>
      )}

      {/* Language Switcher */}
      {showLanguage && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size={buttonSize}
              variant={variant === 'game' ? 'secondary' : 'ghost'}
              className={variant === 'game' ? 'bg-card/80 backdrop-blur hover:bg-card' : ''}
            >
              <Languages className="w-4 h-4" />
              {variant !== 'minimal' && (
                <span className="ml-1 uppercase">{language}</span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {supportedLanguages.map((lang) => (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={language === lang.code ? 'bg-primary/10' : ''}
              >
                {lang.flag} {lang.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Voice Control */}
      {showVoice && (
        <Button
          onClick={handleVoiceToggle}
          size={buttonSize}
          variant={variant === 'game' ? 'secondary' : 'ghost'}
          className={variant === 'game' ? 'bg-card/80 backdrop-blur hover:bg-card' : ''}
        >
          {voiceEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
          {variant !== 'minimal' && (
            <span className="ml-1">{voiceEnabled ? t('game.controls.on') : t('game.controls.off')}</span>
          )}
        </Button>
      )}

      {/* Fullscreen Toggle (Desktop/Mobile) */}
      {showFullscreen && (isMobile || document.fullscreenEnabled) && (
        <Button
          onClick={handleToggleFullscreen}
          size={buttonSize}
          variant={variant === 'game' ? 'secondary' : 'ghost'}
          className={variant === 'game' ? 'bg-card/80 backdrop-blur hover:bg-card' : ''}
        >
          {isFullscreen ? (
            <Minimize className="w-4 h-4" />
          ) : (
            <Maximize className="w-4 h-4" />
          )}
        </Button>
      )}

      {/* Parent Access Button */}
      {showParent && onParentAccess && (
        <Button
          onClick={onParentAccess}
          size={buttonSize}
          variant="secondary"
          className="bg-orange-500/80 backdrop-blur hover:bg-orange-500"
        >
          <Lock className="w-4 h-4" />
          {variant !== 'minimal' && <span className="ml-1">{t('game.controls.parent')}</span>}
        </Button>
      )}
    </div>
  );
}

export default GameControls;
