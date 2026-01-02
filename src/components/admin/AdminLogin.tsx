import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AdminLoginProps {
  onLogin: () => void;
  onBack: () => void;
}

const AdminLogin = ({ onLogin, onBack }: AdminLoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded credentials for demo purposes
    // Admin credentials: admin / admin123
    if ((username === 'admin' && password === 'admin123') || 
        (username === 'manoj' && password === 'manoj')) {
      onLogin();
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-muted to-background">
      <div className="game-card max-w-md w-full slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="text-kid-xl font-bold text-foreground">Admin Portal</h1>
          <p className="text-kid-base text-muted-foreground mt-2">
            Enter your credentials to access the admin panel
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-kid-base font-bold">
              Username
            </Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-14 text-kid-base rounded-2xl"
              placeholder="Enter username"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-kid-base font-bold">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-14 text-kid-base rounded-2xl"
              placeholder="Enter password"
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
              ← Back
            </Button>
            <Button
              type="submit"
              className="flex-1 h-14 text-kid-base rounded-2xl bg-primary hover:bg-primary/90"
            >
              Login 🚀
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
