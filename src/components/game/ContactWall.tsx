import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { AuthModal } from '@/components/auth';
import { MetadataDebug } from '@/components/debug/MetadataDebug';
import { APP_CONFIG, FEATURES } from '@/config/appConfig';

// Minimal local ID generator for demo/local profiles
const makeId = (prefix = 'local') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const ContactWall = () => {
  const { t } = useLanguage();
  const { signInWithGoogle } = useAuth();
  const [inputStr, setInputStr] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputStr.trim();
    const trimmedName = name.trim();

    // Basic validation: require either an email-like string or a phone-like string
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const isPhone = /^\+?[0-9\s-]{7,15}$/.test(trimmed);

    if (!isEmail && !isPhone) {
      toast({ title: 'Please enter a valid email or phone number', variant: 'destructive' });
      return;
    }

    // If demo mode or feature enabled, allow local simulation (persist userProfile)
    if (APP_CONFIG.DEMO_MODE || FEATURES.enableDemoMode) {
      const userProfile = {
        id: makeId('user'),
        emailOrPhone: trimmed,
        role: 'freePlayer',
        userType: 'player',
        displayName: trimmedName || 'Guest Parent'
      } as const;

      try {
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        toast({ title: 'Welcome!', description: 'You can now continue to the game.' });
        // Reload so AuthContext picks up the simulated profile
        setTimeout(() => location.reload(), 300);
        return;
      } catch (e) {
        console.error('Failed to save local user profile', e);
        toast({ title: 'Error', description: 'Failed to save profile locally.', variant: 'destructive' });
        return;
      }
    }

    // Production/strict mode: require real Firebase auth via modal/Google.
    toast({
      title: 'Sign-in required',
      description: 'Please sign in (email/phone or Google) to continue.',
      variant: 'destructive'
    });
    setShowAuthModal(true);
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      toast({
        title: "Welcome!",
        description: "Signed in successfully",
      });
    } catch (error: unknown) {
      console.error('Google sign-in error:', error);
      const firebaseError = error as { code?: string };
      if (firebaseError.code !== 'auth/popup-closed-by-user') {
        toast({
          title: "Error",
          description: "Google sign-in failed. Please try again.",
          variant: "destructive"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-card border-4 border-primary/20 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent" />
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-secondary/10 rounded-full blur-3xl" />

        <div className="relative text-center space-y-6">

          <div className="space-y-2">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {t('common.welcome')}
            </h2>
            <p className="text-muted-foreground">
              {t('common.missionStatement')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="space-y-2">
              <label className="text-sm font-medium ml-1">Parent's Name (Optional)</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Parent Name"
                className="w-full px-4 py-3 rounded-xl border border-input bg-background ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-1">Email or WhatsApp</label>
              <input
                type="text"
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                placeholder="parent@email.com or +1234567890"
                className="w-full px-4 py-3 rounded-xl border border-input bg-background ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <Button
              type="submit"
              className="w-full py-6 text-lg font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Connecting...
                </div>
              ) : (
                <>🚀 Start Playing</>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          {/* Google Sign In */}
          <Button
            type="button"
            variant="outline"
            className="w-full py-5 text-base font-medium"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </Button>

          {/* Advanced Sign In Link */}
          <button
            type="button"
            onClick={() => setShowAuthModal(true)}
            className="text-sm text-primary hover:underline"
          >
            More sign-in options →
          </button>

          <AuthModal
            isOpen={showAuthModal}
            onClose={() => setShowAuthModal(false)}
          />

          <div className="pt-2 text-xs text-center text-muted-foreground space-y-1">
             <p className="font-semibold mb-2">Contact Support / Help</p>
             <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
               <a href="tel:+34612132627" className="hover:text-primary transition-colors">📞 +34 612 132 627</a>
               <a href="https://wa.me/48515776911" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">💬 +48 515 776 911</a>
               <a href="mailto:pequementep@gmail.com" className="hover:text-primary transition-colors">📧 pequementep@gmail.com</a>
             </div>
          </div>

        </div>
      </div>

      {/* Debug component - remove in production */}
      {import.meta.env.DEV && <MetadataDebug />}
    </div>
  );
};


export default ContactWall;
