// @languagebee-mode
/**
 * LanguageBee — A1 Word Helper: concept4()
 *
 * Creates 4 LangWord entries from a single concept definition:
 *   one entry per target language (en, es, fr, hi).
 *
 * COMPLIANCE (MODULE_BIBLE §13.2):
 * - definition MUST include en + hi + es + fr
 * - qualityRank-based feedback — never isCorrect
 * - No banned words in any text
 *
 * BACKWARD COMPATIBILITY:
 * - Each LangWord still has `english` field (deprecated but kept for tests/games)
 * - Each LangWord has `target` + `definition` + new `translations` map
 *
 * @see .github/MODULE_BIBLE.md §13.4
 * @see doc/languagebee/LANGUAGE_AGE_RULES.md
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { LangWord, WordTopic } from '../../../types/languageBeeLanguage';
import type { TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';
// ── Internal types ─────────────────────────────────────────────────────────────
type GenderType = 'M' | 'F' | 'N';
interface GenericLangEntry {
    /** The word in this language */
    word: string;
    /** Grammatical gender — for es/fr (gendered nouns) */
    gender?: GenderType;
    /** Article to show as hint (e.g. "el", "la", "le", "la") */
    article?: string;
    /**
     * Override audio key suffix if word has special characters.
     * Defaults to ASCII-safe version of `word`.
     */
    audioSuffix?: string;
}
interface Concept4Langs {
    en: Omit<GenericLangEntry, 'gender' | 'article'>;
    es: GenericLangEntry;
    fr: GenericLangEntry;
    /** Hindi: no article system; gender optional */
    hi: Omit<GenericLangEntry, 'article'>;
}
/**
 * LocalizedString with all 4 languages required.
 * Used in concept4() to enforce FR + HI presence.
 */
export type Concept4Definition = LocalizedString & {
    hi: string;
    es: string;
    fr: string;
};
// ── Audio key builder ─────────────────────────────────────────────────────────
function audioKey(langCode: string, word: string, suffix?: string): string {
    const base = suffix ?? word;
    const safe = base
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // strip diacritics for Latin scripts
        .replace(/[^a-z0-9\u0900-\u097f]/g, '_') // allow Devanagari range
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
    return `${langCode}_${safe}`;
}
/**
 * Optional extra config for concept4().
 */
export interface Concept4Options {
    /**
     * Set identifier — enables multi-set expansion.
     * e.g. 'a2-set1', 'a2-set2'
     * Omit for default/first set.
     */
    setId?: string;
}
// ── concept4() helper ─────────────────────────────────────────────────────────
/**
 * Create 4 LangWord entries from one concept — one per target language.
 *
 * Each returned LangWord has:
 * - `language`    = the target language being learned
 * - `target`      = the word form in that language
 * - `translations`= all 4 language words (for compare/support display)
 * - `definition`  = shared LocalizedString (use tField(word.definition, supportLang))
 * - `english`     = @deprecated EN anchor kept for backward compat
 *
 * @param baseId   Unique kebab-case base ID (e.g. 'a1-colour-red')
 * @param topic    Topic cluster
 * @param ageBands Age bands that should see this word
 * @param emoji    Illustrative emoji (REQUIRED for ages 3-7)
 * @param cefrLevel CEFR level for these entries
 * @param langs    Word forms per language (en/es/fr/hi)
 * @param definition Shared concept definition — en + hi + es + fr ALL required
 * @param options  Optional: setId for multi-set expansion
 */
export function concept4(baseId: string, topic: WordTopic, ageBands: string[], emoji: string, cefrLevel: CEFRLevel, langs: Concept4Langs, definition: Concept4Definition, options?: Concept4Options): LangWord[] {
    // Pre-compute audio keys
    const enAudio = audioKey('en', langs.en.word, langs.en.audioSuffix);
    const esAudio = audioKey('es', langs.es.word, langs.es.audioSuffix);
    const frAudio = audioKey('fr', langs.fr.word, langs.fr.audioSuffix);
    const hiAudio = audioKey('hi', langs.hi.word, langs.hi.audioSuffix);
    // Translations map — shared across all 4 entries
    const translations: Partial<Record<TargetLanguage, {
        word: string;
        audioKey: string;
        article?: string;
    }>> = {
        en: { word: langs.en.word, audioKey: enAudio },
        es: {
            word: langs.es.word,
            audioKey: esAudio,
            ...(langs.es.article ? { article: langs.es.article } : {}),
        },
        fr: { word: langs.fr.word, audioKey: frAudio },
        hi: { word: langs.hi.word, audioKey: hiAudio }
    };
    // Shared english anchor (backward compat)
    const englishAnchor = {
        word: langs.en.word,
        definition,
        audioKey: enAudio,
    };
    const base = {
        topic, ageBands, emoji, cefrLevel, definition, translations, english: englishAnchor,
        // Include setId only when explicitly provided (keeps JSON clean for default set)
        ...(options?.setId ? { setId: options.setId } : {}),
    };
    const enEntry: LangWord = {
        ...base,
        id: `${baseId}-en`,
        language: 'en',
        target: {
            word: langs.en.word,
            definition,
            audioKey: enAudio,
        },
    };
    const esEntry: LangWord = {
        ...base,
        id: `${baseId}-es`,
        language: 'es',
        target: {
            word: langs.es.word,
            definition,
            audioKey: esAudio,
            ...(langs.es.gender !== undefined ? { gender: langs.es.gender } : {}),
            ...(langs.es.article ? { article: langs.es.article } : {}),
        },
    };
    const frEntry: LangWord = {
        ...base,
        id: `${baseId}-fr`,
        language: 'fr',
        target: {
            word: langs.fr.word,
            definition,
            audioKey: frAudio,
            ...(langs.fr.gender !== undefined ? { gender: langs.fr.gender } : {}),
            ...(langs.fr.article ? { article: langs.fr.article } : {}),
        },
    };
    const hiEntry: LangWord = {
        ...base,
        id: `${baseId}-hi`,
        language: 'hi',
        target: {
            word: langs.hi.word,
            definition,
            audioKey: hiAudio,
            ...(langs.hi.gender !== undefined ? { gender: langs.hi.gender } : {}),
        },
    };
    return [enEntry, esEntry, frEntry, hiEntry];
}
