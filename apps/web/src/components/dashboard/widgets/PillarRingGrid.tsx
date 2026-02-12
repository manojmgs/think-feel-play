import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface PillarData {
  id: string;
  title: string;
  icon: string;
  progress: number;
  status: 'unlocked' | 'locked' | 'premium';
  color: string;
  trend?: string;
}

interface PillarRingGridProps {
  pillars: PillarData[];
  onPillarClick?: (id: string) => void;
  animationDelay?: number;
}

export function PillarRingGrid({ pillars, onPillarClick, animationDelay = 0 }: PillarRingGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {pillars.map((pillar, index) => {
        const isLocked = pillar.status === 'locked' || pillar.status === 'premium';

        return (
          <motion.div
            key={pillar.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: animationDelay + index * 0.05 }}
          >
            <button
              onClick={() => onPillarClick?.(pillar.id)}
              className={cn(
                "w-full h-full text-left relative overflow-hidden rounded-xl border p-3 flex flex-col items-center gap-2 transition-all duration-200",
                isLocked
                  ? "bg-slate-50 border-slate-100 opacity-80 hover:opacity-100"
                  : "bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20"
              )}
            >
              {isLocked ? (
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-1">
                  <Lock className="w-6 h-6" />
                </div>
              ) : (
                <ProgressRing
                  progress={pillar.progress}
                  color={pillar.color}
                  icon={pillar.icon}
                  size="md"
                  className="mb-1"
                />
              )}

              <div className="text-center">
                <h3 className="text-xs font-bold text-slate-700 leading-tight">{pillar.title}</h3>
                {pillar.trend && !isLocked && (
                  <span className="text-[10px] text-green-600 font-medium">{pillar.trend}</span>
                )}
                {isLocked && (
                     <span className="text-[10px] text-slate-400 font-medium">Locked</span>
                )}
              </div>
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}
