/**
 * ChildHowToPlayCard — Age-adapted "how to play" for the child.
 * Never shows scores, bands, or internal algorithm language.
 */
import { motion } from "framer-motion";
import type { ChildHowToPlay } from "./types";
import type { SupportedLanguage } from "@/contexts/i18n";
import { tLS } from "./types";
interface Props {
  moduleEmoji: string;
  moduleTitle: string;
  content: ChildHowToPlay;
  lang: SupportedLanguage;
  age?: number;
}
export function ChildHowToPlayCard({ moduleEmoji, moduleTitle, content, lang, age = 8 }: Props) {
  const isYoung = age <= 7;
  const headingCls = isYoung ? "text-xl" : "text-base";
  const textCls = isYoung ? "text-base" : "text-sm";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className={isYoung ? "text-4xl" : "text-2xl"}>{moduleEmoji}</span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-violet-500">
            {lang === "hi" ? "कैसे खेलें" : lang === "es" ? "Cómo jugar" : "How to play"}
          </p>
          <h3 className={`font-bold text-slate-800 ${headingCls}`}>{moduleTitle}</h3>
        </div>
      </div>
      <p className={`mb-4 font-semibold text-violet-700 ${isYoung ? "text-lg" : "text-sm"}`}>
        {tLS(content.tagline, lang)}
      </p>
      <ol className="space-y-2">
        {content.steps.map((step, i) => {
          const text = tLS(step, lang);
          const words = text.split(" ");
          const emoji = words[0];
          const rest = words.slice(1).join(" ");
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`flex items-start gap-2 rounded-xl bg-white/70 px-3 py-2 text-slate-700 ${textCls}`}
            >
              <span className="mt-0.5 shrink-0">{emoji}</span>
              <span>{rest}</span>
            </motion.li>
          );
        })}
      </ol>
      <div className="mt-4 rounded-xl bg-violet-100 px-4 py-3 text-center">
        <p className={`font-semibold text-violet-800 ${textCls}`}>{tLS(content.cheer, lang)}</p>
      </div>
    </motion.div>
  );
}