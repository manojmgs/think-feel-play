import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import FloatingElements from './FloatingElements';

interface PlayerProfileProps {
  profiles: PlayerProfileType[];
  avatars: string[];
  onCreateProfile: (name: string, avatar: string) => void;
  onSelectProfile: (profile: PlayerProfileType) => void;
  onContinueAsGuest: () => void;
}

const PlayerProfile = ({
  profiles,
  avatars,
  onCreateProfile,
  onSelectProfile,
  onContinueAsGuest,
}: PlayerProfileProps) => {
  const [mode, setMode] = useState<'select' | 'create'>(profiles.length > 0 ? 'select' : 'create');
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);

  const handleCreate = () => {
    if (name.trim()) {
      onCreateProfile(name, selectedAvatar);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <FloatingElements 
        elements={['🌟', '⭐', '✨', '🎮', '🎯', '🏆', '💎', '🌈']}
        count={15}
      />
      
      <div className="game-card max-w-lg w-full text-center slide-up card-glow relative z-10">
        {/* Animated header */}
        <div className="mb-6 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-3xl -z-10" />
          <span className="text-6xl emoji-bounce inline-block">👋</span>
        </div>

        <h2 className="text-kid-xl md:text-kid-2xl font-black text-gradient-fun mb-2">
          {mode === 'select' ? 'Welcome Back!' : 'Create Your Profile'}
        </h2>
        <p className="text-kid-sm text-muted-foreground mb-6">
          {mode === 'select' 
            ? 'Choose your profile to track your progress' 
            : 'Pick a name and avatar to get started'}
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
                      Since {new Date(profile.createdAt).toLocaleDateString()}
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
                ➕ Create New Profile
              </Button>
              <Button
                onClick={onContinueAsGuest}
                variant="ghost"
                className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                🎮 Play as Guest
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Avatar selection */}
            <div>
              <p className="text-kid-sm font-bold mb-3">Choose your avatar:</p>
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
              <p className="text-kid-sm font-bold mb-2">Your name:</p>
              <input
                type="text"
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 text-kid-base rounded-2xl border-4 border-border focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all bg-background"
                maxLength={15}
              />
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button
                onClick={handleCreate}
                disabled={!name.trim()}
                className="w-full py-6 rounded-2xl bg-gradient-fun text-kid-base hover:opacity-90 btn-bounce shadow-kid-lg disabled:opacity-50"
              >
                <span className="mr-2 text-2xl">🚀</span>
                Start Playing!
              </Button>
              {profiles.length > 0 && (
                <Button
                  onClick={() => setMode('select')}
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                >
                  ← Back to profiles
                </Button>
              )}
              <Button
                onClick={onContinueAsGuest}
                variant="ghost"
                className="w-full text-muted-foreground hover:text-foreground"
              >
                🎮 Play as Guest
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerProfile;
