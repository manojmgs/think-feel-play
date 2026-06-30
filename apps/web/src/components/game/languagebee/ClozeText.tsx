// @languagebee-mode
/**
 * ClozeText — renders a fill-the-blank sentence with a clean blank line (or the
 * revealed answer), shared by the Fill-the-Blank and Word Challenge worlds so
 * the gap never appears as raw underscores. UI-only; the gap pattern is owned by
 * the pure `engine/cloze` module.
 */
import { motion } from 'framer-motion';
import { BLANK_PATTERN } from './engine/cloze';

interface ClozeTextProps {
  /** The prompt text containing the cloze gap. */
  readonly prompt: string;
  /** When true, reveal the answer in place of the gap. */
  readonly reveal: boolean;
  /** The answer to show once revealed. */
  readonly answer: string;
  /** Tailwind background class for the unfilled blank line (theme per world). */
  readonly blankColor?: string;
}

export function ClozeText({ prompt, reveal, answer, blankColor = 'bg-blue-300' }: ClozeTextProps) {
  return (
    <>
      {prompt.split(BLANK_PATTERN).flatMap((part, i) => {
        if (i === 0) return [part];
        const gap = reveal ? (
          <motion.span
            key={`fill-${i}`}
            initial={{ opacity: 0, y: -24, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="text-green-600 underline decoration-green-400 underline-offset-4"
          >
            {answer}
          </motion.span>
        ) : (
          <span
            key={`blank-${i}`}
            aria-hidden="true"
            className={`inline-block align-middle mx-1.5 h-1.5 w-16 md:w-24 rounded-full ${blankColor}`}
          />
        );
        return [gap, part];
      })}
    </>
  );
}
