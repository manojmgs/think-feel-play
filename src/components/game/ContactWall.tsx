import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';

const ContactWall = () => {
  const { t } = useLanguage();
  const { loginWithEmailOrPhone } = useAuth();
  const [inputStr, setInputStr] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputStr.trim()) {
      toast({
        title: "Required",
        description: "Please enter your email or WhatsApp number",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      await loginWithEmailOrPhone(inputStr, name || undefined);
      toast({
        title: "Success",
        description: "Contact info saved!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Invalid format",
        variant: "destructive"
      });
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
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-4xl animate-bounce-slow">
            👋
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold font-comic tracking-tight">
              {t('almostThere') || "Almost There!"}
            </h2>
            <p className="text-muted-foreground">
              {t('enterContact') || "Please enter your Email or WhatsApp number to save your progress and unlock the game."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2 text-left">
               <label className="text-sm font-medium ml-1">
                 Email or WhatsApp
               </label>
               <input
                autoFocus
                type="text"
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                placeholder="name@example.com or mobile"
                className="w-full px-4 py-3 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
               />
               <p className="text-xs text-muted-foreground ml-1">
                 We'll use this to save your progress!
               </p>
            </div>

            <div className="space-y-2 text-left">
               <label className="text-sm font-medium ml-1">
                 Your Name (optional)
               </label>
               <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="How should we call you?"
                className="w-full px-4 py-3 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
               />
            </div>

            <Button 
              type="submit" 
              className="w-full py-6 text-lg rounded-xl font-bold bg-gradient-fun hover:opacity-90 shadow-kid transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="animate-pulse">Saving...</span>
              ) : (
                <>
                  Start Playing <span className="ml-2">🚀</span>
                </>
              )}
            </Button>
          </form>
          
          <div className="text-xs text-muted-foreground pt-4 border-t">
            Safe & Secure • No Spam Guarantee
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactWall;
