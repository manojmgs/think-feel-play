import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, CalendarDays, ChevronRight, Mail, School, UserRound } from 'lucide-react';

interface TeacherSetupProps {
  onComplete: (data: { name: string; email: string; institutionName?: string; className?: string; age?: number }) => void;
  onBack?: () => void;
}

export function TeacherSetup({ onComplete, onBack }: TeacherSetupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [className, setClassName] = useState('');
  const [age, setAge] = useState<number | undefined>(undefined);

  const isReady = name.trim().length > 0 && email.trim().length > 0;

  const handleComplete = () => {
    if (!isReady) return;

    onComplete({
      name: name.trim(),
      email: email.trim(),
      institutionName: institutionName.trim() || undefined,
      className: className.trim() || undefined,
      age,
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col flex-1 min-h-0"
      >
        <div className="text-center mb-6">
          <motion.span className="text-5xl inline-block mb-2">👩‍🏫</motion.span>
          <h1 className="text-2xl font-black text-foreground">Teacher Setup</h1>
          <p className="text-sm text-muted-foreground mt-1">Let’s prepare your class space with a few calm setup details.</p>
        </div>

        <div className="game-card p-5 space-y-6 flex-1 min-h-0 overflow-y-auto">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">1</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <UserRound className="w-4 h-4" />
                Your Name
              </Label>
            </div>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ms. Rivera"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">This helps us greet you warmly inside the teacher dashboard.</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">2</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email (required)
              </Label>
            </div>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">Used for class invites and reports</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">3</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                School or Organization (optional)
              </Label>
            </div>
            <Input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="e.g. Sunrise Learning Center"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">Useful for demo class context and future reports.</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">4</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <School className="w-4 h-4" />
                Class Name (optional)
              </Label>
            </div>
            <Input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. Grade 5 Blue"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">You can keep this broad if you teach more than one group.</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">5</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <CalendarDays className="w-4 h-4" />
                Your Age (optional)
              </Label>
            </div>
            <Input
              type="number"
              value={age ?? ''}
              onChange={(e) => setAge(e.target.value ? Number(e.target.value) : undefined)}
              placeholder="e.g. 30"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">Helps with content recommendations (optional)</p>
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <Button variant="outline" onClick={onBack} className="flex-1 h-12 rounded-xl">Back</Button>
          <Button onClick={handleComplete} disabled={!isReady} className="flex-1 h-12 rounded-xl">Save & Continue <ChevronRight className="w-4 h-4 ml-2"/></Button>
        </div>
      </motion.div>
    </div>
  );
}

export default TeacherSetup;
