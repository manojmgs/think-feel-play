import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/auth';
import { Globe, Volume2, VolumeX } from 'lucide-react';

export function SoundToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      className="fixed top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm shadow-md min-h-[48px] min-w-[48px]"
      title={enabled ? 'Mute sounds' : 'Enable sounds'}
    >
      {enabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </Button>
  );
}

export function LanguageToggle({
  visible,
  onPickLanguage,
}: {
  visible: boolean;
  onPickLanguage: () => void;
}) {
  if (!visible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex gap-2 items-center">
      <UserMenu />
      <Button
        variant="outline"
        size="icon"
        className="rounded-full bg-background/80 backdrop-blur-sm shadow-sm border-2 border-primary/20 hover:border-primary"
        onClick={onPickLanguage}
      >
        <Globe className="h-5 w-5 text-primary" />
      </Button>
    </div>
  );
}
