/**
 * PrivacyPolicy - Plain Language Privacy Policy Display
 *
 * COPPA/GDPR Compliance: Clear, understandable privacy policy
 *
 * Features:
 * - Plain language (not legalese)
 * - Scrollable content
 * - "I have read" checkbox requirement
 * - Age-appropriate language option
 *
 * Based on guidelines Section 7: Privacy Policy (Plain Language)
 */

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, ChevronDown, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import { getPrivacyPolicyCopy } from '@/components/ftue/ftueComplianceCopy';

interface PrivacyPolicyProps {
  onAccept: () => void;
  onBack?: () => void;
}

const CONTACT_EMAIL = 'privacy@pequemente.com';

export function PrivacyPolicy({ onAccept, onBack }: PrivacyPolicyProps) {
  const { language } = useLanguage();
  const copy = getPrivacyPolicyCopy(language);
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [hasReadPolicy, setHasReadPolicy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Track scroll to bottom
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const checkBottom = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight <= clientHeight + 8) {
        // Content fits without scrolling; treat as fully read.
        setHasScrolledToBottom(true);
        return;
      }
      if (scrollTop + clientHeight >= scrollHeight - 50) {
        setHasScrolledToBottom(true);
      }
    };

    const handleScroll = () => {
      checkBottom();
    };

    container.addEventListener('scroll', handleScroll);
    // Run once in case we're already at bottom (or content fits) on initial render.
    checkBottom();

    // Also re-check when viewport changes (mobile address bar / orientation / keyboard).
    window.addEventListener('resize', checkBottom);
    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkBottom);
    };
  }, []);

  const handleAccept = () => {
    feedbackSuccess();
    onAccept();
  };

  const canAccept = hasScrolledToBottom && hasReadPolicy;

  return (
    <div className="min-h-[100dvh] flex flex-col p-4 safe-area-inset">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-4"
      >
        <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-black text-foreground">{copy.title}</h1>
        <p className="text-sm text-muted-foreground">
          {copy.lastUpdated}
        </p>
      </motion.div>

      {/* Scrollable Policy Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        ref={scrollRef}
        className="flex-1 min-h-0 bg-card rounded-2xl border border-border overflow-y-auto mb-4"
      >
        <div className="p-5 space-y-6 text-sm">
          <section>
            <p className="text-foreground">
              <strong>pequeMente</strong> ("Little Mind") {copy.intro}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.collectTitle}</h2>
            <div className="bg-green-50 rounded-lg p-4 mb-3">
              <p className="font-bold text-green-800 mb-2">{copy.collectDoLabel}</p>
              <ul className="space-y-1 text-green-700">
                {copy.collectDoItems.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="font-bold text-purple-800 mb-2">{copy.collectDontLabel}</p>
              <ul className="space-y-1 text-purple-700">
                {copy.collectDontItems.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.whyTitle}</h2>
            <ul className="space-y-2 text-muted-foreground">
              {copy.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.whoTitle}</h2>
            <div className="bg-blue-50 rounded-lg p-4">
              <ul className="space-y-2 text-blue-800">
                {copy.whoItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-muted-foreground text-xs">{copy.whoNoSale}</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.protectTitle}</h2>
            <ul className="space-y-2 text-muted-foreground">
              {copy.protectItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.keepTitle}</h2>
            <ul className="space-y-2 text-muted-foreground">
              {copy.keepItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.rightsTitle}</h2>
            <p className="text-muted-foreground mb-3">{copy.rightsIntro}</p>
            <ul className="space-y-2 text-muted-foreground">
              {copy.rightsItems.map((item, index) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{copy.accessPath}</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">{copy.contactTitle}</h2>
            <p className="text-muted-foreground">{copy.contactPrompt}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary font-bold hover:underline flex items-center gap-1 mt-1"
            >
              {CONTACT_EMAIL}
              <ExternalLink className="w-3 h-3" />
            </a>
          </section>

          <section className="bg-muted rounded-lg p-4">
            <h2 className="text-sm font-bold text-foreground mb-2">{copy.complianceTitle}</h2>
            <p className="text-xs text-muted-foreground">{copy.complianceText}</p>
          </section>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      {!hasScrolledToBottom && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mb-4"
        >
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
            <ChevronDown className="w-4 h-4 animate-bounce" />
            {copy.scrollToRead}
          </p>
        </motion.div>
      )}

      {/* Bottom actions (sticky-ish, safe-area friendly) */}
      <div className="mt-auto pb-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-muted rounded-xl p-4 mb-3"
        >
          <div className="flex items-start space-x-3">
            <Checkbox
              id="read-policy"
              checked={hasReadPolicy}
              onCheckedChange={(checked) => {
                feedbackClick();
                setHasReadPolicy(checked as boolean);
              }}
            />
            <label
              htmlFor="read-policy"
              className="text-sm text-foreground leading-relaxed cursor-pointer"
            >
              {copy.readCheckbox}
            </label>
          </div>
        </motion.div>

        <Button
          onClick={handleAccept}
          disabled={!canAccept}
          size="lg"
          className={`w-full h-14 text-lg font-bold rounded-xl transition-all ${
            canAccept
              ? 'bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white shadow-lg'
              : 'bg-gradient-to-r from-orange-300 to-amber-300 text-white/90 opacity-90 cursor-not-allowed'
          }`}
        >
          {canAccept ? copy.agreeButton : copy.pleaseReadFirst}
        </Button>
      </div>

      {/* Back button */}
      {onBack && (
        <button
          onClick={() => {
            feedbackClick();
            onBack();
          }}
          className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground"
        >
          ← {copy.back}
        </button>
      )}
    </div>
  );
}

export default PrivacyPolicy;
