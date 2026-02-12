import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RealWorldActivityService, type RealWorldActivitySuggestion } from '@/services/reflection/realWorldActivityService';

export interface AtHomeActivitiesWidgetProps {
  profileId: string;
  animationDelay?: number;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return '';
  }
}

export function AtHomeActivitiesWidget({ profileId, animationDelay = 0 }: AtHomeActivitiesWidgetProps) {
  const suggestions = useMemo(() => {
    try {
      return RealWorldActivityService.getSuggestions(profileId);
    } catch {
      return [] as RealWorldActivitySuggestion[];
    }
  }, [profileId]);

  if (!suggestions.length) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay, duration: 0.4 }}
      className="max-w-6xl mx-auto px-4 mt-6"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-b border-amber-100">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-amber-900">🏠 At‑Home Activities</h2>
              <p className="text-sm text-amber-800 font-medium">Quick practice ideas sent from Reflection Gate.</p>
            </div>
            <Badge variant="outline" className="bg-white/60 border-amber-200 text-amber-800">
              {suggestions.length}
            </Badge>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {suggestions.slice(0, 5).map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 p-4 bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-bold text-slate-900">{s.title}</div>
                    <Badge variant="outline" className="bg-white">
                      {s.pillar}
                    </Badge>
                    <span className="text-xs text-slate-500">{formatDate(s.createdAtIso)}</span>
                  </div>
                  <p className="mt-2 text-slate-700 leading-relaxed">{s.description}</p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  {s.sharedWithParent ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">✓ We tried this</Badge>
                  ) : (
                    <Button
                      size="sm"
                      className="rounded-full"
                      onClick={() => {
                        try {
                          RealWorldActivityService.markTried(profileId, s.id);
                        } catch {
                          // non-blocking
                        }
                        // minimal brute-force refresh: browsers will re-render if parent changes profile; otherwise keep it simple
                        window.dispatchEvent(new CustomEvent('pequemente_realworld_updated'));
                      }}
                    >
                      ✓ Mark as tried
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <p className="text-xs text-slate-500">
            Tip: When you mark an activity as tried, we’ll show more like it over time.
          </p>
        </div>
      </div>
    </motion.section>
  );
}

export default AtHomeActivitiesWidget;
