import { motion } from 'framer-motion';
import { SupportedLanguage, useLanguage } from '@/contexts/LanguageContext';
import { supportedLanguages } from '@/contexts/i18n';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  onClose?: () => void;
}

const LanguageSelector = ({ onClose }: LanguageSelectorProps) => {
  const { setLanguage, t } = useLanguage();

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    onClose?.();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-muted to-background safe-area-inset">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="game-card max-w-md w-full text-center"
      >
        {/* Welcome icon */}
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="text-6xl mb-4"
        >
          🌍
        </motion.div>

        {onClose && (
          <div className="mb-4 flex justify-end">
            <Button variant="ghost" onClick={onClose} className="rounded-full px-4 py-2">
              {t('common.back')}
            </Button>
          </div>
        )}

        {/* Title - localized by the app shell */}
        <h1 className="text-kid-xl font-bold text-foreground mb-2">
          {t('common.welcome')}
        </h1>
        <p className="text-kid-base text-muted-foreground mb-8">
          {t('common.selectLanguage')}
        </p>

        {/* Language options */}
        <div className="space-y-4">
          {supportedLanguages.map((lang, index) => (
            <motion.div
              key={lang.code}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <Button
                onClick={() => handleSelectLanguage(lang.code)}
                className={cn(
                  'w-full h-16 text-kid-lg font-bold rounded-2xl bg-card hover:bg-muted border-4 border-border hover:border-primary transition-all duration-200 text-foreground flex items-center gap-4 px-4',
                  lang.direction === 'rtl' ? 'flex-row-reverse text-right' : 'flex-row text-left',
                )}
                dir={lang.direction}
              >
                <span className="text-3xl shrink-0" aria-hidden="true">{lang.flag}</span>
                <span className={cn('flex-1', lang.direction === 'rtl' ? 'text-right' : 'text-left')}>
                  <span className="block leading-tight">{lang.nativeName}</span>
                  <span className="block text-muted-foreground text-kid-sm leading-tight">
                    {lang.name}
                  </span>
                </span>
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Fun decorative elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 flex justify-center gap-4 text-3xl"
        >
          <span className="animate-bounce" style={{ animationDelay: '0s' }}>🎮</span>
          <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>📚</span>
          <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🧩</span>
          <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>🎨</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LanguageSelector;
