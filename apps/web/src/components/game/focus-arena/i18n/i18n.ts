/**
 * Focus Arena — UI strings (i18n).
 */
import { tField, type LocalizedString } from '@pequemente/shared/types/localizedString';

const UI_STRINGS = {
  title:          { en: 'Focus Arena',                                                             hi: 'Focus Arena',                                         es: 'Arena de Foco' },
  tagline:        { en: 'Pick the smallest first step.',                                           hi: 'Pehla chota qadam chuno.',                            es: 'El primer paso mas pequeno.' },
  startButton:    { en: "Let's begin!",                                                            hi: 'Shuru karte hain!',                                   es: 'Empecemos!' },
  smallFirstStep: { en: 'Pick the smallest first step.',                                           hi: 'Sabse pehla chota qadam chuno.',                      es: 'El primer paso mas pequeno.' },
  iStartedBtn:    { en: 'I decided!',                                                               hi: 'Maine faisla kiya!',                                  es: 'Decidi!' },
  skipBtn:        { en: 'Skip this one',                                                            hi: 'Ye chodo',                                            es: 'Saltar este' },
  feedbackQuick:  { en: "You decided RIGHT away. That is the brain of a finisher!",                hi: 'Tumne turant faisla kiya. Yahi finisher ka dimaag hai!', es: 'Decidiste de inmediato. Esa es la mente de alguien que termina!' },
  feedbackGood:   { en: 'You took the first step. That is what starters do!',                     hi: 'Tumne pehla qadam uthaya. Yahi shuruat karne wale karte hain!', es: 'Diste el primer paso. Eso es lo que hacen quienes empiezan!' },
  feedbackTried:  { en: 'You thought about it and decided. Great thinking!',                      hi: 'Tumne socha aur faisla kiya. Bahut achhha!',            es: 'Lo pensaste y decidiste. Buen razonamiento!' },
  feedbackSkip:   { en: 'No worries! Even thinking about what to do first is a great start.',     hi: 'Koi baat nahi! Sochna bhi ek shuruat hai.',             es: 'No te preocupes! Pensar que hacer primero ya es un gran comienzo.' },
  tapFirstStep:   { en: 'Tap what you would do FIRST!',                                           hi: 'Pehle kya karoge? Tap karo!',                          es: 'Toca lo que harias PRIMERO!' },
  whyGoodChoice:  { en: 'Why is that a good first step? Tell someone!',                            hi: 'Ye pehla qadam acchha kyun hai? Kisi ko batao!',        es: 'Por que es un buen primer paso? Dile a alguien!' },
  iExplainedWhy:  { en: 'I explained why!',                                                        hi: 'Maine bataya kyun!',                                    es: 'Explique por que!' },
  thinkTimer:     { en: 'Think and explain...',                                                    hi: 'Socho aur batao...',                                    es: 'Piensa y explica...' },
  typeWhy:        { en: 'Why is this a good first step?',                                          hi: 'Ye pehla qadam acchha kyun hai?',                       es: 'Por que es un buen primer paso?' },
  parentNote:     { en: 'For parents: Ask your child WHY they chose this step first!',             hi: 'Parents ke liye: Bachhe se poochiye YE pehle kyun chuna!', es: 'Para padres: Preguntale a tu hijo POR QUE eligieron este paso primero!' },
  nextChallenge:  { en: 'Next challenge',                                                          hi: 'Agli chunauti',                                       es: 'Siguiente desafio' },
  allDoneTitle:   { en: 'You ARE a starter!',                                                      hi: 'Tum ek shuruat karne wale ho!',                       es: 'ERES alguien que empieza!' },
  allDoneBody:    { en: "You picked the first step every single time. That is a superpower.",     hi: 'Tumne har baar pehla qadam chuna. Yeh ek superpower hai.', es: 'Elegiste el primer paso en cada oportunidad. Eso es un superpoder.' },
  doneButton:     { en: 'All done',                                                               hi: 'Ho gaya',                                             es: 'Termine' },
  challengeNum:   { en: 'Challenge',                                                               hi: 'Chunauti',                                            es: 'Desafio' },
  of:             { en: 'of',                                                                      hi: 'mein se',                                             es: 'de' },
  finisherBadge:  { en: 'You ARE a finisher.',                                                     hi: 'Tum kaam poora karne wale ho.',                       es: 'ERES alguien que termina.' },
  next:           { en: 'Next',                                                                    hi: 'Agla',                                               es: 'Siguiente' },
} as const satisfies Record<string, LocalizedString>;

export type UIKey = keyof typeof UI_STRINGS;
export function tUI(key: UIKey, lang: string): string {
  return tField(UI_STRINGS[key], lang);
}
