import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import FloatingElements from './FloatingElements';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcherFloat } from './LanguageSwitcherFloat';

interface PlayerProfileProps {
  profiles: PlayerProfileType[];
  avatars: string[];
  onCreateProfile: (name: string, avatar: string) => void;
  onSelectProfile: (profile: PlayerProfileType) => void;
  onContinueAsGuest: () => void;
  onBack?: () => void;
}

const PlayerProfile = ({
  profiles,
  avatars,
  onCreateProfile,
  onSelectProfile,
  onContinueAsGuest,
  onBack,
}: PlayerProfileProps) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'select' | 'create'>(profiles.length > 0 ? 'select' : 'create');
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  // Update mode when profiles change (important for when profiles load asynchronously)
  useEffect(() => {
    if (profiles.length > 0 && mode === 'create') {
      setMode('select');
    }
  }, [profiles.length, mode]);

  const handleCreate = () => {
    if (name.trim()) {
      onCreateProfile(name, selectedAvatar);
    }
  };

  const handleLoginAsGuest = () => {
    // Strict mode: demo is disabled, so guest flow always continues locally.
    onContinueAsGuest();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <FloatingElements 
        elements={['🌟', '⭐', '✨', '🎮', '🎯']}
        count={8}
      />
      
      {/* Language Switcher */}
      <LanguageSwitcherFloat open={showLanguageMenu} onOpenChange={setShowLanguageMenu} />

      <div className="game-card max-w-lg w-full text-center slide-up card-glow relative z-10">
        {/* Animated header */}
        <div className="mb-6 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-3xl -z-10" />
          <span className="text-6xl emoji-bounce inline-block">👋</span>
        </div>

        <h2 className="text-kid-xl md:text-kid-2xl font-black text-gradient-fun mb-2">
          {mode === 'select' ? t('common.welcomeBack') : t('common.createProfile')}
        </h2>
        <p className="text-kid-sm text-muted-foreground mb-6">
          {mode === 'select' 
            ? t('common.chooseProfile')
            : t('common.pickNameAvatar')}
        </p>

        {mode === 'select' ? (
          <div className="space-y-4">
            {/* Existing profiles */}
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {profiles.map((profile, index) => (
                <button
                  key={profile.id}
                  onClick={() => onSelectProfile(profile)}
                  className="w-full p-4 rounded-2xl border-4 border-border bg-card hover:border-primary hover:bg-primary/5 transition-all flex items-center gap-4 text-left btn-bounce stagger-item card-glow"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <span className="text-4xl">{profile.avatar}</span>
                  <div className="flex-1">
                    <p className="text-kid-base font-bold">{profile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('common.since')} {new Date(profile.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-2xl animate-bounce-soft">▶️</span>
                </button>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <Button
                onClick={() => setMode('create')}
                variant="outline"
                className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce rainbow-border"
              >
                ➕ {t('common.createNewProfile')}
              </Button>
              <Button
                onClick={handleLoginAsGuest}
                variant="ghost"
                className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                🎮 {t('common.guestPlayer')}
              </Button>
              {onBack && (
                <Button
                  onClick={() => setShowLanguageMenu(true)}
                  variant="ghost"
                  className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  🌐 {t('common.changeLanguage')}
                </Button>
              )}

              {/* Parent/Teacher Login Section */}
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs text-muted-foreground mb-2">Are you a parent or teacher?</p>
                <div className="flex gap-2">
                  <Button
                    onClick={() => navigate('/parent')}
                    variant="outline"
                    className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-orange-50 hover:border-orange-300"
                  >
                    👨‍👩‍👧 Parent
                  </Button>
                  <Button
                    onClick={() => navigate('/teacher')}
                    variant="outline"
                    className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-blue-50 hover:border-blue-300"
                  >
                    👩‍🏫 Teacher
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Avatar selection */}
            <div>
              <p className="text-kid-sm font-bold mb-3">{t('common.chooseAvatar')}</p>

              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {avatars.map((avatar, index) => (
                  <button
                    key={avatar}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`
                      text-3xl sm:text-4xl p-2 sm:p-3 rounded-xl transition-all duration-300 btn-bounce stagger-item
                      ${selectedAvatar === avatar 
                        ? 'bg-primary/20 ring-4 ring-primary scale-110 pulse-glow' 
                        : 'bg-muted hover:bg-muted/80 hover:scale-105'}
                    `}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {avatar}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected avatar preview */}
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-fun flex items-center justify-center text-5xl shadow-kid-lg pulse-glow">
                {selectedAvatar}
              </div>
            </div>

            {/* Name input */}
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('common.enterName')}
                className="w-full p-4 text-center text-kid-lg font-bold rounded-2xl border-4 border-border focus:border-primary outline-none bg-background transition-all"
                maxLength={15}
              />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                {profiles.length > 0 && (
                  <Button
                    onClick={() => setMode('select')}
                    variant="outline"
                    className="flex-1 py-6 rounded-2xl border-4 text-kid-base"
                  >
                    {t('common.back')}
                  </Button>
                )}
                <Button
                  onClick={handleCreate}
                  disabled={!name.trim()}
                  className="flex-1 py-6 rounded-2xl text-kid-base bg-success hover:bg-success/90 btn-bounce"
                >
                  {t('common.create')}
                </Button>
              </div>

              {/* Ensure Change Language is available here too if this is the initial screen */}
              {profiles.length === 0 && onBack && (
                 <Button
                    onClick={onBack}
                    variant="ghost"
                    className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    🌐 {t('common.changeLanguage')}
                 </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerProfile;
