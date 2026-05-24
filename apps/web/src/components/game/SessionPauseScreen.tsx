import { Button } from '@/components/ui/button';

interface SessionPauseScreenProps {
  childName: string;
  onUpgrade: () => void;
}

export function SessionPauseScreen({ childName, onUpgrade }: SessionPauseScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <p className="mb-4 text-2xl font-semibold text-foreground">
        Great thinking today, {childName}!
      </p>
      <p className="mb-6 max-w-md text-muted-foreground">
        You&apos;ve used your playtime for today. Come back tomorrow for more thinking adventures.
      </p>
      <Button type="button" onClick={onUpgrade} className="px-6 py-3">
        See upgrade options
      </Button>
    </div>
  );
}

