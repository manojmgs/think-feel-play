import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import FloatingElements from './FloatingElements';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { GuestDemoFlow, type UserRole as DemoUserRole } from '@/components/ftue/GuestDemoFlow';
import { ParentPinPromptDialog } from '@/components/parent/ParentPinPromptDialog';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { startKidFtueFromDemo } from '@/components/ftue/ftueState';

interface PlayerProfileProps {
  profiles: PlayerProfileType[];
  avatars: string[];
  // age is optional for backward compatibility, but we'll pass it when available
  onCreateProfile: (name: string, avatar: string, age?: number) => void | Promise<void>;
  onSelectProfile: (profile: PlayerProfileType) => void;
  onContinueAsGuest: () => void;
  onBack?: () => void;
  onPickLanguage?: () => void;
}

const PlayerProfile = ({
  profiles,
  avatars,
  onCreateProfile,
  onSelectProfile,
  onContinueAsGuest,
  onBack,
  onPickLanguage,
}: PlayerProfileProps) => {
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'select' | 'create'>(profiles.length > 0 ? 'select' : 'create');
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);
  const [selectedAge, setSelectedAge] = useState<number>(() => {
    // default to FTUE age if present, otherwise 6
    try {
      const raw = localStorage.getItem('pequemente_ftue_state');
      if (!raw) return 6;
      const parsed = JSON.parse(raw) as { age?: number };
      return typeof parsed.age === 'number' ? parsed.age : 6;
    } catch {
      return 6;
    }
  });
  const ageOptions = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17];
  const [creating, setCreating] = useState(false);
  const [showGuestDemoFlow, setShowGuestDemoFlow] = useState(false);
  const [showParentPinPrompt, setShowParentPinPrompt] = useState(false);
  const [pendingAction, setPendingAction] = useState<'parent-portal' | 'create-profile' | null>(null);
  const [pinVerifiedForCreate, setPinVerifiedForCreate] = useState(false);

  // Only auto-switch to select mode when profiles load for the first time (not when user manually switches to create)
  const [hasInitialized, setHasInitialized] = useState(false);
  useEffect(() => {
    if (!hasInitialized && profiles.length > 0) {
      setMode('select');
      setHasInitialized(true);
    }
  }, [profiles.length, hasInitialized]);

  const handleCreate = async () => {
    console.log('[PlayerProfile] handleCreate called', { name, creating, mode, pinVerifiedForCreate });
    if (!name.trim() || creating) return;

    // In create mode, we're already past PIN verification (or user doesn't need it)
    // So proceed directly to create the profile
    // PIN check only happens when transitioning FROM select mode TO create mode

    try {
      setCreating(true);
      // Pass selectedAge explicitly so parent can set age during creation
      await Promise.resolve((onCreateProfile as unknown as (n: string, a: string, age?: number) => void | Promise<void>)(name, selectedAvatar, selectedAge));
      // Reset PIN verification state after successful creation
      setPinVerifiedForCreate(false);
    } catch (err) {
      console.error('[PlayerProfile] onCreateProfile failed:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleLoginAsGuest = () => {
    // Anonymous or logged-in user clicking Guest starts demo flow
    setShowGuestDemoFlow(true);
  };

  const handleGuestDemoComplete = (role: DemoUserRole) => {
    setShowGuestDemoFlow(false);

    // Route to appropriate demo view
    if (role === 'kid') {
      // Kid demo: continue to game
      onContinueAsGuest();
    } else if (role === 'parent') {
      // Parent demo: navigate to parent portal
      navigate('/parent', { replace: true });
    } else if (role === 'teacher') {
      // Teacher demo: navigate to teacher portal
      navigate('/teacher', { replace: true });
    }
  };

  const handleGuestDemoCancel = () => {
    setShowGuestDemoFlow(false);
  };

  const handleCompleteFtue = async () => {
    try {
      // Get current demo role to determine which FTUE flow to start.
      // Always read originalRole (immutable identity) — never the mutable role field.
      const demoMetaRaw = localStorage.getItem('pequemente_demo_metadata');
      const demoMeta = demoMetaRaw ? JSON.parse(demoMetaRaw) as { role?: string; originalRole?: string; age?: number } : null;
      // originalRole captures starting identity even if UI mutated role for view switching
      const demoRole = demoMeta?.originalRole ?? demoMeta?.role;
      const demoAge = demoMeta?.age ?? 6;

      if (demoRole === 'kid') {
        // Reset demo kid session and start real FTUE for kids
        await startKidFtueFromDemo({ age: demoAge });
        navigate('/ftue', { replace: true });
      } else {
        // Fallback: navigate to FTUE
        navigate('/ftue', { replace: true });
      }
    } catch (err) {
      console.error('[PlayerProfile] handleCompleteFtue failed:', err);
      toast({
        title: 'Error',
        description: 'Failed to start setup. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handlePickLanguage = () => {
    if (onPickLanguage) {
      onPickLanguage();
      return;
    }

    toast({ title: '🌐', description: t('common.changeLanguage') + ' → Use the globe button at bottom-right' });
  };

  const isTeacher = user.role === 'teacherAdmin' || user.role === 'teacher' || user.userType === 'teacher-admin';
  const isParent = user.role === 'parentAdmin' || user.role === 'parent' || user.userType === 'parent-admin';

  // Local-first parent portal enablement: set during parent FTUE when PIN is created.
  // Safety: only counts when PIN is set AND user is anonymous (prevents granting parent portal to arbitrary authenticated users).
  const isLocalParentPortalEnabled = (() => {
    if (!isParentPinSet()) return false;

    // For authenticated users, allow local-first parent portal only when we have explicit parent/guardian consent.
    const hasParentGuardianConsent = (() => {
      try {
        const raw = localStorage.getItem('pequemente_parent_consent');
        if (!raw) return false;
        const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
        return parsed?.consent?.isParentGuardian === true;
      } catch {
        return false;
      }
    })();

    if (isAuthenticated && user.role !== 'anonymous' && !hasParentGuardianConsent) return false;

    try {
      return localStorage.getItem('pequemente_parent_portal_enabled') === 'true';
    } catch {
      return false;
    }
  })();

  // Back-compat: older FTUE-based check (kept), but prefer the durable marker above.
  const isFtueParentWithPin = (() => {
    if (!isParentPinSet()) return false;
    try {
      const ftueState = localStorage.getItem('pequemente_ftue_state');
      if (!ftueState) return false;
      const parsed = JSON.parse(ftueState) as { role?: string };
      return parsed.role === 'parent';
    } catch {
      return false;
    }
  })();

  const hasLocalFirstParentAccess = isLocalParentPortalEnabled || isFtueParentWithPin;

  console.info('[PlayerProfile] Access check', {
    isAuthenticated,
    role: user.role,
    userType: user.userType,
    isParent,
    isTeacher,
    isParentPinSet: isParentPinSet(),
    isLocalParentPortalEnabled,
    isFtueParentWithPin,
    hasLocalFirstParentAccess,
    parentPortalEnabledFlag: (() => { try { return localStorage.getItem('pequemente_parent_portal_enabled'); } catch { return 'err'; } })(),
    ftueState: (() => { try { return localStorage.getItem('pequemente_ftue_state'); } catch { return 'err'; } })(),
  });

  // Allow profile creation if:
  // 1) User is a parent/teacher admin, OR
  // 2) User is authenticated AND has existing profiles (they're the parent who made them), OR
  // 3) User is authenticated AND has a parent PIN set (completed FTUE as parent), OR
  // 4) User completed FTUE as parent with PIN set (even if anonymous - local-first mode)
  const canCreateChildProfiles = isParent || isTeacher || (isAuthenticated && profiles.length > 0) || (isAuthenticated && isParentPinSet()) || hasLocalFirstParentAccess;
  const showCreateProfileButton =false;

  // Check if we're in demo mode (demo kid logged in)
  const isInDemoMode = (() => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return false;
      const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
      return !!meta?.isDemo;
    } catch {
      return false;
    }
  })();

  const handleParentAccess = () => {
    console.info('[PlayerProfile] parent access check', {
      role: user.role,
      userType: user.userType,
      isAuthenticated,
      isParentPinSet: isParentPinSet(),
      isParent,
      isTeacher,
      hasLocalFirstParentAccess,
      isInDemoMode,
      parentPortalEnabledFlag: (() => { try { return localStorage.getItem('pequemente_parent_portal_enabled'); } catch { return 'err'; } })(),
    });

    // Demo users can access demo parent view
    if (isInDemoMode) {
      console.info('[PlayerProfile] Demo mode detected, navigating to parent');
      // FIX P0: Do NOT mutate demo metadata role. Use sessionStorage for transient portal mode.
      try {
        localStorage.setItem('pequemente_parent_portal_enabled', 'true');
        // Transient session flag - does not corrupt original role
        sessionStorage.setItem('pequemente_demo_portal_mode', 'parent');
      } catch (err) {
        console.warn('[PlayerProfile] Failed to set demo portal mode:', err);
      }
      navigate('/parent', { replace: true });
      return;
    }

    // Allow access if: isParent OR isTeacher OR local-first parent enablement
    const hasParentAccess = isParent || isTeacher || hasLocalFirstParentAccess;
    console.info('[PlayerProfile] hasParentAccess:', hasParentAccess);

    if (isAuthenticated && !hasParentAccess) {
      console.warn('[PlayerProfile] parent access denied - no parent role or FTUE-based parent');
      toast({
        title: 'Parent access required',
        description: 'Please upgrade to Parent Admin to use the parent portal.',
        variant: 'destructive',
      });
      return;
    }

    // Require PIN before entering parent portal
    if (!isParentPinSet()) {
      toast({
        title: 'Set Parent PIN first',
        description: 'Complete onboarding to set a Parent PIN, then try again.',
        variant: 'destructive',
      });
      return;
    }

    setPendingAction('parent-portal');
    setShowParentPinPrompt(true);
  };

  const handleTeacherAccess = () => {
    // Demo users can access demo teacher view
    if (isInDemoMode) {
      // FIX P0: Do NOT mutate demo metadata role. Use sessionStorage for transient portal mode.
      try {
        sessionStorage.setItem('pequemente_demo_portal_mode', 'teacher');
      } catch (err) {
        console.warn('[PlayerProfile] Failed to set demo portal mode:', err);
      }
      navigate('/teacher', { replace: true });
      return;
    }

    if (isAuthenticated && !isTeacher) {
      toast({
        title: 'Teacher access required',
        description: 'Please subscribe as Teacher Admin to use the teacher portal.',
        variant: 'destructive',
      });
      return;
    }
    navigate('/teacher');
  };

  // Show guest demo flow modal
  if (showGuestDemoFlow) {
    return (
      <GuestDemoFlow
        onDemoComplete={handleGuestDemoComplete}
        onCancel={handleGuestDemoCancel}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Parent PIN prompt */}
      <ParentPinPromptDialog
        open={showParentPinPrompt}
        onOpenChange={setShowParentPinPrompt}
        title={pendingAction === 'create-profile' ? 'Create Profile' : 'Parent Access'}
        description={pendingAction === 'create-profile'
          ? 'Enter your PIN to create a new child profile'
          : 'Enter your PIN to open the parent portal'}
        onVerified={async () => {
          const action = pendingAction;
          setPendingAction(null);

          if (action === 'parent-portal') {
            navigate('/parent');
            return;
          }

          if (action === 'create-profile') {
            // From the select screen, PIN unlock should allow entering create mode.
            // Actual profile creation happens when parent hits the Create button.
            setMode('create');
            return;
          }
        }}
      />

      <FloatingElements
        elements={['🌟', '⭐', '✨', '🎮', '🎯']}
        count={8}
      />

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
              {showCreateProfileButton ? (
                <>
                  <Button
                    onClick={() => {
                      if (!isParentPinSet()) {
                        toast({
                          title: 'Set Parent PIN first',
                          description: 'Complete onboarding to set a Parent PIN, then try again.',
                          variant: 'destructive',
                        });
                        return;
                      }
                      setPendingAction('create-profile');
                      setShowParentPinPrompt(true);
                    }}
                    variant="outline"
                    className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce rainbow-border"
                  >
                    ➕ {t('common.createNewProfile')}
                  </Button>

                  <div className="rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-muted-foreground">
                    {canCreateChildProfiles
                      ? 'Parent tip: creating a profile is protected by your PIN.'
                      : 'Profiles are managed by parents. Continue to play or use Guest/Demo.'}
                  </div>
                </>
              ) : (
                <>
                  {/* Show Create Profile button for authenticated users who need to set PIN */}
                  {isAuthenticated && !isInDemoMode && (
                    <Button
                      onClick={() => {
                        if (!isParentPinSet()) {
                          toast({
                            title: 'Set Parent PIN first',
                            description: 'Go to Parent portal to set up your PIN, then create profiles.',
                            variant: 'destructive',
                          });
                          // Navigate to parent setup
                          navigate('/parent');
                          return;
                        }
                        setPendingAction('create-profile');
                        setShowParentPinPrompt(true);
                      }}
                      variant="outline"
                      className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce rainbow-border"
                    >
                      ➕ {t('common.createNewProfile')}
                    </Button>
                  )}
                  <div className="rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-muted-foreground">
                    {isInDemoMode
                      ? 'You are in demo mode. Select your profile above to continue playing!'
                      : isParentPinSet()
                        ? 'Parent tip: creating a profile is protected by your PIN.'
                        : isAuthenticated
                          ? 'Set up your Parent PIN to create child profiles.'
                          : 'A parent can add profiles. Continue to play or use Guest/Demo.'}
                  </div>

                  {isInDemoMode && (
                    <Button
                      onClick={handleCompleteFtue}
                      variant="outline"
                      className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce"
                    >
                      ✨ Complete FTUE Setup
                    </Button>
                  )}
                </>
              )}
              {/* Hide "Login as Guest" in demo mode - user is already in demo */}
              {!isInDemoMode && (
                <Button
                  onClick={handleLoginAsGuest}
                  variant="ghost"
                  className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  🎮 {t('common.guestPlayer')}
                </Button>
              )}
              <Button
                onClick={handlePickLanguage}
                variant="ghost"
                className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                🌐 {t('common.changeLanguage')}
              </Button>

              {/* Parent/Teacher Login Section */}
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs text-muted-foreground mb-2">
                  {isInDemoMode ? 'Try other demo modes:' : 'Are you a parent or teacher?'}
                </p>
                <div className="flex gap-2">
                  <Button
                    onClick={handleParentAccess}
                    variant="outline"
                    className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-orange-50 hover:border-orange-300"
                  >
                    👨‍👩‍👧 {isInDemoMode ? 'Demo Parent' : 'Parent'}
                  </Button>
                  <Button
                    onClick={handleTeacherAccess}
                    variant="outline"
                    className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-blue-50 hover:border-blue-300"
                  >
                    👩‍🏫 {isInDemoMode ? 'Demo Teacher' : 'Teacher'}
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

            {/* Age selection */}
            <div>
              <p className="text-kid-sm font-bold mb-3">How old is your child?</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {ageOptions.map((age) => (
                  <button
                    key={age}
                    onClick={() => setSelectedAge(age)}
                    className={`w-10 h-10 rounded-full font-bold transition-all ${selectedAge === age ? 'bg-primary text-primary-foreground scale-110' : 'bg-muted hover:bg-muted/80'}`}>
                    {age}
                  </button>
                ))}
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
                  disabled={!name.trim() || creating}
                  className="flex-1 py-6 rounded-2xl text-kid-base bg-success hover:bg-success/90 btn-bounce"
                >
                  {creating ? t('common.creating') : t('common.create')}
                </Button>
              </div>

              <Button
                onClick={handlePickLanguage}
                variant="ghost"
                className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                🌐 {t('common.changeLanguage')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerProfile;
