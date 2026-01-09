import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext'; // Import context

interface AdminLoginProps {
  onLogin: (role?: string) => void;
  onBack: () => void;
}

const AdminLogin = ({ onLogin, onBack }: AdminLoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { t } = useLanguage();
  const { loginAdmin } = useAuth(); // Use auth hook

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded credentials for demo purposes (Authentication Phase only)
    // Logic: Authenticate -> loginAdmin (sets default role) -> onLogin (UI transition)

    const validCreds = [
      { u: 'admin', p: 'admin123' },
      { u: 'teacher', p: 'teacher' },
      { u: 'college', p: 'college' },
      { u: 'parent', p: 'parent' },
      { u: 'manoj', p: 'manoj' },
    ];

    const confirm = validCreds.find((c) => c.u === username && c.p === password);

    if (confirm) {
      await loginAdmin(username);
      onLogin(); // Tell parent component to switch view
    } else {
      setError(t('invalidCredentials'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-muted to-background">
      <div className="game-card max-w-md w-full slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="text-kid-xl font-bold text-foreground">{t('adminPortal')}</h1>
          <p className="text-kid-base text-muted-foreground mt-2">
            {t('enterCredentials')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-kid-base font-bold">
              {t('usernameLabel')}
            </Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-14 text-kid-base rounded-2xl"
              placeholder={t('usernameLabel')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-kid-base font-bold">
              {t('passwordLabel')}
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-14 text-kid-base rounded-2xl"
              placeholder={t('passwordLabel')}
            />
          </div>

          {error && (
            <div className="p-4 bg-destructive/20 rounded-2xl text-center">
              <p className="text-kid-base text-destructive font-bold">{error}</p>
            </div>
          )}

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="flex-1 h-14 text-kid-base rounded-2xl"
            >
              ← {t('back')}
            </Button>
            <Button
              type="submit"
              className="flex-1 h-14 text-kid-base rounded-2xl bg-primary hover:bg-primary/90"
            >
              {t('login')} 🚀
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
