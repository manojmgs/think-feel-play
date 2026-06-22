/**
 * ParentPinSetup — Set parent PIN + choose security questions.
 *
 * UX improvements (Sprint K3):
 *  - Security questions use predefined dropdown options (no free-text typing)
 *  - Existing questions pre-loaded from server on mount (re-entry safe)
 *  - All UI text via i18n (6 locales)
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Lock, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { setSecurityQuestions } from '@/services/parent/parentPinService';
import { setSecurityQuestionsOnServer, getSecurityQuestionsFromServer } from '@/services/parent/parentPinApi';
import { useLanguage } from '@/contexts/LanguageContext';
import { uiStrings } from '@/contexts/i18n';
import { motion } from 'framer-motion';
import { formatFtueComplianceText, getFtueComplianceCopy } from './ftueComplianceCopy';

interface ParentPinSetupProps {
  onComplete: (pin: string) => void | Promise<void>;
  onBack?: () => void;
}

// ─── Predefined security question bank (localized) ─────────────────────────

const SECURITY_QUESTIONS: Record<string, string[]> = {
  en: [
    "What was the name of your first pet?",
    "What city were you born in?",
    "What is your mother's maiden name?",
    "What was the name of your elementary school?",
    "What is your favorite childhood food?",
    "What was your childhood nickname?",
    "What street did you grow up on?",
    "What was the name of your childhood best friend?",
    "What was the make of your first car?",
    "What was your favorite subject in school?",
  ],
  hi: [
    "आपके पहले पालतू जानवर का नाम क्या था?",
    "आप किस शहर में पैदा हुए थे?",
    "आपकी माँ का मायके का नाम क्या है?",
    "आपके प्राथमिक विद्यालय का नाम क्या था?",
    "आपका पसंदीदा बचपन का खाना क्या है?",
    "बचपन में आपका उपनाम क्या था?",
    "आप किस गली में बड़े हुए?",
    "आपके बचपन के सबसे अच्छे दोस्त का नाम क्या था?",
    "आपकी पहली कार किस ब्रांड की थी?",
    "स्कूल में आपका पसंदीदा विषय क्या था?",
  ],
  es: [
    "¿Cómo se llamaba tu primera mascota?",
    "¿En qué ciudad naciste?",
    "¿Cuál es el apellido de soltera de tu madre?",
    "¿Cómo se llamaba tu escuela primaria?",
    "¿Cuál es tu comida favorita de la infancia?",
    "¿Cuál era tu apodo de infancia?",
    "¿En qué calle creciste?",
    "¿Cómo se llamaba tu mejor amigo de la infancia?",
    "¿De qué marca era tu primer coche?",
    "¿Cuál era tu asignatura favorita en el colegio?",
  ],
  de: [
    "Wie hieß Ihr erstes Haustier?",
    "In welcher Stadt wurden Sie geboren?",
    "Wie lautet der Mädchenname Ihrer Mutter?",
    "Wie hieß Ihre Grundschule?",
    "Was ist Ihr Lieblingsgericht aus der Kindheit?",
    "Wie war Ihr Spitzname als Kind?",
    "In welcher Straße sind Sie aufgewachsen?",
    "Wie hieß Ihr bester Freund aus der Kindheit?",
    "Was war die Marke Ihres ersten Autos?",
    "Was war Ihr Lieblingsfach in der Schule?",
  ],
  fr: [
    "Comment s'appelait votre premier animal de compagnie ?",
    "Dans quelle ville êtes-vous né(e) ?",
    "Quel est le nom de jeune fille de votre mère ?",
    "Comment s'appelait votre école primaire ?",
    "Quel est votre plat préféré de l'enfance ?",
    "Quel était votre surnom d'enfance ?",
    "Dans quelle rue avez-vous grandi ?",
    "Comment s'appelait votre meilleur(e) ami(e) d'enfance ?",
    "Quelle était la marque de votre première voiture ?",
    "Quelle était votre matière préférée à l'école ?",
  ],
  ar: [
    "ما اسم حيوانك الأليف الأول؟",
    "في أي مدينة وُلدت؟",
    "ما اسم عائلة والدتك قبل الزواج؟",
    "ما اسم مدرستك الابتدائية؟",
    "ما هو طعامك المفضل في طفولتك؟",
    "ما كان لقبك في طفولتك؟",
    "في أي شارع نشأت؟",
    "ما اسم أفضل صديق لك في طفولتك؟",
    "ما ماركة أول سيارة امتلكتها؟",
    "ما كانت مادتك المفضلة في المدرسة؟",
  ],
};

// ─── Component ─────────────────────────────────────────────────────────────

export function ParentPinSetup({ onComplete, onBack }: ParentPinSetupProps) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingExisting, setIsLoadingExisting] = useState(true);

  const { language } = useLanguage();
  const complianceCopy = getFtueComplianceCopy(language).parentPinSetup;
  const t = (uiStrings[language]?.common?.ftue as { parentPin?: typeof uiStrings['en']['common']['ftue']['parentPin'] })?.parentPin
    ?? uiStrings['en'].common.ftue.parentPin;

  const questionOptions = SECURITY_QUESTIONS[language] ?? SECURITY_QUESTIONS['en'];

  // Options for Q2 must exclude whatever Q1 chose
  const q2Options = useMemo(() => questionOptions.filter(q => q !== q1), [questionOptions, q1]);

  // Load existing security questions if user already has them (re-entry safe)
  useEffect(() => {
    void (async () => {
      try {
        const resp = await getSecurityQuestionsFromServer({ language });
        const data = resp as unknown as { data?: Array<{ question: Record<string, string>; id: number }> };
        if (data?.data && data.data.length >= 2) {
          const getQ = (q: Record<string, string>) => q[language] ?? q['en'] ?? Object.values(q)[0] ?? '';
          const existing1 = getQ(data.data[0].question);
          const existing2 = getQ(data.data[1].question);
          // Pre-select matching predefined option or first option
          setQ1(questionOptions.includes(existing1) ? existing1 : questionOptions[0]);
          setQ2(questionOptions.slice(1).includes(existing2) ? existing2 : questionOptions[1]);
        } else {
          // Default selections
          setQ1(questionOptions[0]);
          setQ2(questionOptions[1]);
        }
      } catch {
        setQ1(questionOptions[0]);
        setQ2(questionOptions[1]);
      } finally {
        setIsLoadingExisting(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasAnswers = a1.trim().length >= 1 && a2.trim().length >= 1;

  const canSubmit = useMemo(() => {
    const pinOk = /^\d{4}$/.test(pin) && confirm === pin;
    // Security question answers are OPTIONAL — PIN is the required field.
    // Questions can be completed later in profile settings.
    return pinOk && !isSaving && !isLoadingExisting;
  }, [pin, confirm, isSaving, isLoadingExisting]);

  const submit = useCallback(async () => {
    if (!/^\d{4}$/.test(pin)) { toast.error(t.errorPinDigits); return; }
    if (confirm !== pin) { toast.error(t.errorPinMatch); return; }

    setIsSaving(true);
    try {
      const toQ = (text: string) => language === 'en' ? { en: text } : { [language]: text, en: text } as Record<string, string>;

      // Best-effort: save security questions if answers provided.
      // Skip silently if answers are empty — user can set them in profile settings later.
      if (hasAnswers) {
        try {
          await setSecurityQuestionsOnServer([
            { question: toQ(q1), answer: a1 },
            { question: toQ(q2), answer: a2 },
          ]);
          await setSecurityQuestions([
            { question: toQ(q1), answer: a1 },
            { question: toQ(q2), answer: a2 },
          ]);
        } catch (qaErr) {
          // Non-fatal: security questions are optional for FTUE completion.
          console.warn('[ParentPinSetup] Security question save failed (non-fatal)', qaErr);
        }
      }

      // PIN setup only advances FTUE after the server confirms the save.
      await Promise.resolve(onComplete(pin));
    } catch (e) {
      console.error('[ParentPinSetup] Failed to save', e);
      toast.error(t.errorSaveFailed);
    } finally {
      setIsSaving(false);
    }
  }, [pin, confirm, q1, a1, q2, a2, hasAnswers, language, t, onComplete]);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-orange-50 via-amber-50 to-white p-4 flex items-start justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="p-6 flex flex-col max-h-[92dvh]">
          {/* Header */}
          <div className="text-center space-y-2 mb-5">
            <div className="flex items-center justify-center gap-2">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 4 }}
              >
                <Lock className="w-7 h-7 text-orange-500" />
              </motion.div>
              <h1 className="text-2xl font-black text-gray-900">{t.title}</h1>
            </div>
            <p className="text-sm text-muted-foreground">{t.subtitle}</p>
          </div>

          <div className="space-y-4 flex-1 min-h-0 overflow-y-auto pb-2">
            {/* PIN inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-semibold mb-1 text-gray-700">{t.choosePin}</p>
                <Input type="password" inputMode="numeric" maxLength={4} value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.pinPlaceholder}
                  onKeyDown={(e) => e.key === 'Enter' && void submit()}
                  className="text-center text-xl tracking-widest font-bold"
                  autoFocus disabled={isSaving} />
              </div>
              <div>
                <p className="text-sm font-semibold mb-1 text-gray-700">{t.confirmPin}</p>
                <Input type="password" inputMode="numeric" maxLength={4} value={confirm}
                  onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.pinPlaceholder}
                  onKeyDown={(e) => e.key === 'Enter' && void submit()}
                  className="text-center text-xl tracking-widest font-bold"
                  disabled={isSaving} />
              </div>
            </div>

            {/* PIN match indicator */}
            {pin.length === 4 && confirm.length > 0 && (
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className={`text-xs font-medium text-center ${pin === confirm ? 'text-green-600' : 'text-red-500'}`}
              >
                {pin === confirm ? complianceCopy.pinMatches : complianceCopy.pinDoesNotMatch}
              </motion.p>
            )}

            {/* Security questions (optional — for PIN recovery only) */}
            <div className="rounded-xl bg-orange-50 border border-orange-100 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-orange-500" />
                <div>
                  <p className="text-sm font-bold text-gray-800">{t.securitySection}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{complianceCopy.optionalRecoveryNote}</p>
                </div>
              </div>

              {isLoadingExisting ? (
                <div className="text-xs text-gray-400 text-center py-2">{complianceCopy.loading}</div>
              ) : (
                <>
                  {/* Question 1 */}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-600">{t.question1}</p>
                    <select
                      value={q1}
                      onChange={(e) => { setQ1(e.target.value); if (e.target.value === q2) setQ2(''); }}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-orange-400 focus:outline-none"
                    >
                      {questionOptions.map(q => (
                        <option key={q} value={q}>{q}</option>
                      ))}
                    </select>
                    <Input
                      type="text" value={a1}
                      onChange={(e) => setA1(e.target.value)}
                      placeholder={`${t.answerPlaceholder} ${complianceCopy.optionalSuffix}`}
                      disabled={isSaving}
                      className="text-sm" />
                  </div>

                  {/* Question 2 */}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-600">{t.question2}</p>
                    <select
                      value={q2}
                      onChange={(e) => setQ2(e.target.value)}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-orange-400 focus:outline-none"
                    >
                      {q2Options.map(q => (
                        <option key={q} value={q}>{q}</option>
                      ))}
                    </select>
                    <Input
                      type="text" value={a2}
                      onChange={(e) => setA2(e.target.value)}
                      placeholder={`${t.answerPlaceholder} ${complianceCopy.optionalSuffix}`}
                      disabled={isSaving}
                      className="text-sm" />
                  </div>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              {onBack && (
                <Button variant="outline" className="flex-1" onClick={onBack} disabled={isSaving}>
                  {t.backBtn}
                </Button>
              )}
              <Button
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold"
                onClick={() => void submit()}
                disabled={!canSubmit}
              >
                {isSaving ? t.savingBtn : t.savePinBtn}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">{t.tip}</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
