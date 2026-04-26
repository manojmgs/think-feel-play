/**
 * Creative Lab — UI strings (i18n).
 *
 * MANDATORY: NEVER inline `lang === 'hi' ? '...' : '...'` (MODULE_BIBLE §13.4).
 * Always use `tUI(key, lang)` in components.
 *
 * @module creative-lab/i18n
 */

import { tField, type LocalizedString } from '@pequemente/shared/types/localizedString';

const UI_STRINGS = {
  title:           { en: 'Creative Lab',                                     hi: 'Creative Lab',               es: 'Laboratorio Creativo' },
  tagline:         { en: 'No right or wrong — just YOUR ideas!',             hi: 'Koi sahi ya galat nahi — sirf TUMHARE ideas!', es: 'No hay correcto ni incorrecto — solo TUS ideas!' },
  startButton:     { en: "Let's think!",                                     hi: 'Sochte hain!',                es: 'A pensar!' },
  promptHelper:    { en: 'Think of as many ideas as you can.',               hi: 'Jitne ideas aa sakein socho.', es: 'Piensa en todas las ideas que puedas.' },
  noJudgement:     { en: 'No right or wrong here.',                          hi: 'Yahan sahi ya galat kuch nahi.', es: 'Aqui no hay correcto o incorrecto.' },
  pickOrOwn:       { en: 'Pick an idea OR think of your own!',              hi: 'Koi idea chuno YA apna socho!', es: 'Elige una idea O piensa la tuya!' },
  myOwnIdea:       { en: 'I thought of my OWN idea!',                       hi: 'Mera APNA idea hai!',         es: 'Pense mi PROPIA idea!' },
  tellGrwnUp:      { en: 'Tell a grown-up your idea out loud!',             hi: 'Apna idea kisi bade ko bolke batao!', es: 'Dile tu idea en voz alta a un mayor!' },
  tellWhy:         { en: 'Why did you pick this one? Tell someone!',        hi: 'Ye kyun chuna? Kisi ko batao!', es: 'Por que elegiste esta? Dile a alguien!' },
  typeIdea:        { en: 'Type your idea here...',                           hi: 'Apna idea yahan likho...',    es: 'Escribe tu idea aqui...' },
  iExplained:      { en: 'I explained it!',                                  hi: 'Maine bata diya!',            es: 'Ya lo explique!' },
  thinkTimer:      { en: 'Think and explain...',                             hi: 'Socho aur batao...',          es: 'Piensa y explica...' },
  ideasSoFar:      { en: 'ideas shared',                                     hi: 'ideas batayin',              es: 'ideas compartidas' },
  keepGoing:       { en: 'Can you think of more?',                           hi: 'Aur soch sakte ho?',          es: 'Puedes pensar en mas?' },
  skipBtn:         { en: 'Skip this one',                                    hi: 'Ye chodo',                   es: 'Saltar este' },
  feedbackSkip:    { en: 'No worries! Every thinker needs time. You chose to move on — that takes courage.', hi: 'Koi baat nahi! Aage badhne ka faisla lena bhi himmat hai.', es: 'No te preocupes! Decidiste avanzar, eso requiere valor.' },
  doneBtn:         { en: 'All done!',                                        hi: 'Ho gaya!',                   es: 'Listo!' },
  challengeOf:     { en: 'of',                                               hi: 'mein se',                    es: 'de' },
  challenge:       { en: 'Prompt',                                           hi: 'Sawal',                      es: 'Pregunta' },
  feedbackFluent:  { en: 'You explained so many ideas! You ARE a creative thinker!', hi: 'Tumne itne ideas bataye! Tum ek creative thinker ho!', es: 'Explicaste tantas ideas! ERES un pensador creativo!' },
  feedbackGood:    { en: 'You thought deeply and shared your ideas. That is what innovators do!', hi: 'Tumne gehra socha aur ideas share kiye. Yahi innovators karte hain!', es: 'Pensaste profundamente y compartiste tus ideas. Eso es lo que hacen los innovadores!' },
  feedbackStarted: { en: 'You started thinking and explaining. Every big idea begins like this!', hi: 'Tumne sochna aur batana shuru kiya. Har bada idea aise shuru hota hai!', es: 'Empezaste a pensar y explicar. Toda gran idea comienza asi!' },
  allDoneTitle:    { en: 'You ARE a creative thinker!',                      hi: 'Tum ek creative thinker ho!', es: 'ERES un pensador creativo!' },
  allDoneBody:     { en: 'You thought of ideas AND explained them. That is real creativity — not just picking, but THINKING.', hi: 'Tumne ideas sooche AUR unhe samjhaya. Yahi asli creativity hai — sirf chunna nahi, SOCHNA.', es: 'Pensaste ideas Y las explicaste. Esa es la verdadera creatividad — no solo elegir, sino PENSAR.' },
  backBtn:         { en: 'Back',                                             hi: 'Wapas',                      es: 'Volver' },
  identityPraise:  { en: 'You ARE a curious thinker.',                       hi: 'Tum ek jigyasu thinker ho.',  es: 'ERES un pensador curioso.' },
  next:            { en: 'Next',                                             hi: 'Agla',                       es: 'Siguiente' },
  parentNote:      { en: 'For parents: Your child shared these ideas. Ask them to tell you more!', hi: 'Parents ke liye: Aapke bachche ne ye ideas share kiye. Unse aur poochiye!', es: 'Para padres: Tu hijo compartio estas ideas. Pidele que te cuente mas!' },
} as const satisfies Record<string, LocalizedString>;

export type UIKey = keyof typeof UI_STRINGS;

export function tUI(key: UIKey, lang: string): string {
  return tField(UI_STRINGS[key], lang);
}

