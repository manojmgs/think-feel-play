import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { HoraUiLanguage, ReflectionGateContext } from '../../types/core';
import { getReflectionPrompts } from '../../engine/reflectionGate';
import { localizeText } from '../../i18n/uiStrings';

interface HoraReflectionPanelProps {
  context: ReflectionGateContext;
  language: HoraUiLanguage;
  onObserve: () => void;
  onAcknowledge: () => void;
  onClose: () => void;
}

export function HoraReflectionPanel({
  context,
  language,
  onObserve,
  onAcknowledge,
  onClose,
}: HoraReflectionPanelProps) {
  const prompts = getReflectionPrompts(context.currentErrorSubType);
  const showModal = context.state === 'notice' || context.state === 'explain';

  return (
    <AnimatePresence>
      {showModal ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/45 p-4 sm:items-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md"
          >
            <Card className="rounded-[28px] border-2 border-indigo-100 bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl">
                  🧠
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{context.state === 'notice' ? 'Let’s think together' : 'A quick clue'}</h3>
                  <p className="text-sm text-slate-600">{context.retryCount > 0 ? `Retry ${context.retryCount + 1} of 3` : 'You are still learning. That is a good thing.'}</p>
                </div>
              </div>

              {context.state === 'notice' ? (
                <>
                  <p className="mb-4 text-sm font-medium leading-6 text-slate-700">{localizeText(language, prompts.notice)}</p>
                  <div className="grid gap-2">
                    <Button className="min-h-11 rounded-2xl text-left" onClick={onObserve}>
                      👀 {localizeText(language, prompts.fix)}
                    </Button>
                    <Button variant="outline" className="min-h-11 rounded-2xl" onClick={onClose}>
                      I’m ready to look again
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mb-4 text-sm font-medium leading-6 text-slate-700">{localizeText(language, prompts.explain)}</p>
                  <Button className="min-h-11 w-full rounded-2xl" onClick={onAcknowledge}>
                    Let’s try another way
                  </Button>
                </>
              )}
            </Card>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

