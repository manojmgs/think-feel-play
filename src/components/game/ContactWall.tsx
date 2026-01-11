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
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Invalid format";
      toast({
        title: "Error",
        description: errorMessage,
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

          <div className="space-y-2">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {t('welcome')}
            </h2>
            <p className="text-muted-foreground">
              {t('missionStatement')}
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
    </div>
  );
};


export default ContactWall;
