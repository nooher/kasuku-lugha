// Kasuku Lugha — sovereign Swahili language primitives.
//
// Zero-dependency, offline, deterministic building blocks extracted from the
// Kasuku platform so any product (the rest of the Laetoli portfolio, government
// systems, third parties) can embed Tanzania's language layer instead of a
// foreign cloud LLM:
//
//   • phonemize / transliterate — pronunciation: syllables, IPA, ASCII respelling
//   • conjugate / paradigm      — verb morphology across persons & tenses
//   • scoreReading              — phoneme-aware read-aloud pronunciation scoring
//   • audit                     — manuscript editor/auditor (clarity, style, register)
//   • analyzePoem               — Swahili poetry arudhi (mizani + vina)
//   • define / toSwahili        — bilingual Swahili⇄English dictionary (WOLD, CC-BY)
//
// The catalogue-bound features (book discovery, literary study guides) and the
// neural voice/ASR stay in the Kasuku app (they need its data and a browser);
// these are the pure, portable core. Built by Laetoli (T) Limited.

export { phonemize, ttsText, type Pronunciation } from './phonemize';
export { PRONUNCIATION_EXCEPTIONS, type ExceptionEntry } from './exceptions';
export {
  conjugate, paradigm, tenseLabel, personLabel, NOUN_CLASSES,
  type Person, type Tense, type ConjOpts, type ConjRow, type NounClass,
} from './morph';
export { scoreReading, type ReadingScore, type WordScore, type WordStatus } from './reading';
export { auditManuscript, type EditReport, type Finding, type FindingKind, type EditStats } from './editor';
export { analyzePoem, type PoemReport, type LineScan } from './ushairi';
export { toSwahili, toEnglish, defineWord, byField, dictSize, WOLD_ATTRIBUTION, type DictSense, type DictResult } from './dictionary';

import { phonemize, ttsText } from './phonemize';
import { paradigm, type Tense, type ConjRow } from './morph';
import { scoreReading, type ReadingScore } from './reading';
import { auditManuscript, type EditReport } from './editor';
import { analyzePoem, type PoemReport } from './ushairi';
import { defineWord, type DictResult } from './dictionary';
import type { Pronunciation } from './phonemize';

export const LUGHA_VERSION = '1.1.0';

/** One convenience facade over the primitives (parity with window.KasukuLugha). */
export const Lugha = {
  version: LUGHA_VERSION,
  /** Syllables + IPA + ASCII respelling for a Swahili word or phrase. */
  phonemize: (text: string): Pronunciation => phonemize(text),
  /** Smooth respelling a generic TTS voice reads close to native Swahili. */
  transliterate: (text: string): string => ttsText(text),
  /** Conjugate a Swahili verb root across persons for a tense. */
  conjugate: (verb: string, tense: Tense = 'present', negative = false): ConjRow[] => paradigm(verb, tense, negative),
  /** Score a read-aloud attempt against a target, per word (phoneme-aware). */
  scoreReading: (target: string, heard: string): ReadingScore => scoreReading(target, heard),
  /** Editorial audit/review of a manuscript — clarity, style, register, score. */
  audit: (text: string): EditReport => auditManuscript(text),
  /** Analyze a Swahili poem's meter (mizani) and rhyme (vina). */
  analyzePoem: (text: string): PoemReport => analyzePoem(text),
  /** Bilingual dictionary (Kamusi): define a word in either direction. */
  define: (word: string): DictResult => defineWord(word),
};

export default Lugha;
