interface Pronunciation {
    word: string;
    syllables: string[];
    ipa: string;
    respell: string;
    /** Index of the stressed syllable (penultimate), or -1 for a monosyllable. */
    stress: number;
}
/** Public: pronounce a word or phrase. Phrases are pronounced word-by-word. */
declare function phonemize(input: string): Pronunciation;
/** SMOOTH spoken form for a fallback TTS voice — no syllable hyphens, no stress
 *  capitals (both make synthetic voices choppy / shout). One space between words.
 *  Used ONLY when the device has no real Swahili voice. */
declare function ttsText(input: string): string;

interface ExceptionEntry {
    syllables: string[];
    ipa: string;
    respell: string;
}
declare const PRONUNCIATION_EXCEPTIONS: Record<string, ExceptionEntry>;

type Person = '1sg' | '2sg' | '3sg' | '1pl' | '2pl' | '3pl';
type Tense = 'present' | 'past' | 'future' | 'perfect' | 'habitual';
interface ConjOpts {
    person: Person;
    tense: Tense;
    negative?: boolean;
}
/**
 * Conjugate a Swahili verb root for person + tense.
 * `root` is the bare stem WITHOUT the infinitive "ku-" (e.g. "soma", "enda").
 * Handles the main regular pattern; negation follows the standard concord
 * (present → final -a becomes -i; past "li"→"ku"; perfect "me"→"ja").
 */
declare function conjugate(root: string, opts: ConjOpts): string;
interface ConjRow {
    person: Person;
    sw: string;
    form: string;
    pronoun: string;
}
/** Full person paradigm for a verb in one tense — used to render teaching tables. */
declare function paradigm(root: string, tense: Tense, negative?: boolean): ConjRow[];
declare function tenseLabel(tense: Tense, en: boolean): string;
declare function personLabel(person: Person, en: boolean): string;
interface NounClass {
    cls: number;
    sg: string;
    pl?: number;
    example: string;
    meaning: [string, string];
}
/** The everyday noun classes a beginner meets first. */
declare const NOUN_CLASSES: NounClass[];

type WordStatus = 'good' | 'close' | 'miss';
interface WordScore {
    word: string;
    status: WordStatus;
    sim: number;
    syllables: string[];
}
interface ReadingScore {
    overall: number;
    words: WordScore[];
    heard: string;
}
/**
 * Score a read-aloud attempt word by word.
 *   good  ≥ 0.82   close ≥ 0.55   miss otherwise
 * Heard words are matched greedily to target words (order-independent, each
 * heard word consumed at most once) so word-order slips don't double-count.
 */
declare function scoreReading(target: string, heard: string): ReadingScore;

declare const LUGHA_VERSION = "1.0.0";
/** One convenience facade over the primitives (parity with window.KasukuLugha). */
declare const Lugha: {
    version: string;
    /** Syllables + IPA + ASCII respelling for a Swahili word or phrase. */
    phonemize: (text: string) => Pronunciation;
    /** Smooth respelling a generic TTS voice reads close to native Swahili. */
    transliterate: (text: string) => string;
    /** Conjugate a Swahili verb root across persons for a tense. */
    conjugate: (verb: string, tense?: Tense, negative?: boolean) => ConjRow[];
    /** Score a read-aloud attempt against a target, per word (phoneme-aware). */
    scoreReading: (target: string, heard: string) => ReadingScore;
};

export { type ConjOpts, type ConjRow, type ExceptionEntry, LUGHA_VERSION, Lugha, NOUN_CLASSES, type NounClass, PRONUNCIATION_EXCEPTIONS, type Person, type Pronunciation, type ReadingScore, type Tense, type WordScore, type WordStatus, conjugate, Lugha as default, paradigm, personLabel, phonemize, scoreReading, tenseLabel, ttsText };
