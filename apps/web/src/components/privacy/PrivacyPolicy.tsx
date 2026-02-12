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

interface PrivacyPolicyProps {
  onAccept: () => void;
  onBack?: () => void;
}

const LAST_UPDATED = 'January 2026';
const CONTACT_EMAIL = 'privacy@pequemente.com';

export function PrivacyPolicy({ onAccept, onBack }: PrivacyPolicyProps) {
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
        <h1 className="text-2xl font-black text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: {LAST_UPDATED}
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
          {/* Introduction */}
          <section>
            <p className="text-foreground">
              <strong>pequeMente</strong> ("Little Mind") is committed to protecting your child's privacy.
              This policy explains what information we collect, why, and how you can control it.
            </p>
          </section>

          {/* What We Collect */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              📋 What We Collect
            </h2>
            <div className="bg-green-50 rounded-lg p-4 mb-3">
              <p className="font-bold text-green-800 mb-2">✅ We DO collect:</p>
              <ul className="space-y-1 text-green-700">
                <li>• Your child's <strong>first name only</strong> (to personalize the experience)</li>
                <li>• <strong>Age range</strong> (to show age-appropriate content)</li>
                <li>• <strong>Game progress</strong> (to save their place)</li>
                <li>• <strong>Learning patterns</strong> (to show you their growth)</li>
                <li>• <strong>Parent email</strong> (for account verification and reports)</li>
              </ul>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="font-bold text-purple-800 mb-2">🛡️ We DO NOT collect:</p>
              <ul className="space-y-1 text-purple-700">
                <li>• Full name, address, or phone number</li>
                <li>• Photos, videos, or voice recordings</li>
                <li>• Location data (GPS is never used)</li>
                <li>• Data from other apps on your device</li>
                <li>• Child's email address</li>
              </ul>
            </div>
          </section>

          {/* Why We Collect */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              🎯 Why We Collect It
            </h2>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>To show you how your child's thinking develops over time</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>To adapt game difficulty to their skill level</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>To save progress between sessions</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>To send you weekly progress reports (if you opt in)</span>
              </li>
            </ul>
          </section>

          {/* Who Can See It */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              👁️ Who Can See It
            </h2>
            <div className="bg-blue-50 rounded-lg p-4">
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>You (the parent)</strong> - full access to all data</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Your child's teacher</strong> - only if you give explicit permission</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>No one else. Ever.</strong></span>
                </li>
              </ul>
            </div>
            <p className="mt-3 text-muted-foreground text-xs">
              We never sell data. We never share with advertisers. We never use data for marketing.
            </p>
          </section>

          {/* Data Storage */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              🔒 How We Protect It
            </h2>
            <ul className="space-y-2 text-muted-foreground">
              <li>• <strong>Encryption:</strong> All data is encrypted in transit and at rest</li>
              <li>• <strong>Local-first:</strong> Most data stays on your device</li>
              <li>• <strong>Secure sync:</strong> Only essential data is synced to secure cloud servers</li>
              <li>• <strong>Access control:</strong> Only you can access your family's data</li>
            </ul>
          </section>

          {/* How Long We Keep It */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              ⏱️ How Long We Keep It
            </h2>
            <ul className="space-y-2 text-muted-foreground">
              <li>• <strong>Active accounts:</strong> As long as your account is active</li>
              <li>• <strong>Deletion request:</strong> Deleted within 30 days</li>
              <li>• <strong>Inactive accounts:</strong> Auto-deleted after 3 years (we'll notify you first)</li>
            </ul>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              ✨ Your Rights
            </h2>
            <p className="text-muted-foreground mb-3">As a parent, you can:</p>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">1</span>
                <span><strong>View</strong> all data we've collected</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">2</span>
                <span><strong>Download</strong> all data in a portable format</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">3</span>
                <span><strong>Delete</strong> all data permanently</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">4</span>
                <span><strong>Correct</strong> any inaccurate information</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">5</span>
                <span><strong>Revoke</strong> consent at any time</span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Access these options in: Settings → My Child's Data
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              📧 Contact Us
            </h2>
            <p className="text-muted-foreground">
              Questions about privacy? Contact us at:
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary font-bold hover:underline flex items-center gap-1 mt-1"
            >
              {CONTACT_EMAIL}
              <ExternalLink className="w-3 h-3" />
            </a>
          </section>

          {/* Compliance */}
          <section className="bg-muted rounded-lg p-4">
            <h2 className="text-sm font-bold text-foreground mb-2">
              🌍 Legal Compliance
            </h2>
            <p className="text-xs text-muted-foreground">
              pequeMente complies with: COPPA (US), GDPR (EU), UK Age Appropriate Design Code,
              India DPDP Act 2023, and UAE Federal Law No. 45/2021.
            </p>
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
            Scroll to read the full policy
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
              I have read and understand this privacy policy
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
          {canAccept ? 'I Agree & Continue' : 'Please read the policy first'}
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
          ← Back
        </button>
      )}
    </div>
  );
}

export default PrivacyPolicy;
