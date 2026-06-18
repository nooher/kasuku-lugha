// reading.ts — Kasuku Sikiliza's scoring brain. Pure, deterministic, testable.
//
// Given a TARGET phrase the learner was asked to read and what Kasuku HEARD
// (from ASR), it scores pronunciation PER WORD — not just overall. The trick:
// we compare on SOUND, not spelling, by running both sides through our sovereign
// phonemizer ([[kasuku-swahili-phonemizer]]) and matching the syllable forms.
// So "samahani" vs a heard "samani" is scored as a near-miss on sound, and we
// can hand back the exact target syllables for the words that slipped.

import { phonemize } from './phonemize';

export type WordStatus = 'good' | 'close' | 'miss';
export interface WordScore { word: string; status: WordStatus; sim: number; syllables: string[] }
export interface ReadingScore { overall: number; words: WordScore[]; heard: string }

/** Lowercase, strip diacritics, punctuation → space, collapse whitespace. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

/** 0–1 string closeness. */
function ratio(a: string, b: string): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}

/** The SOUND form of a word — syllables from the phonemizer, joined. */
function sound(word: string): string {
  try { return phonemize(word).syllables.join(''); } catch { return word; }
}

/** Best similarity between two words, taking the stronger of spelling vs sound. */
function wordSim(t: string, h: string): number {
  return Math.max(ratio(t, h), ratio(sound(t), sound(h)));
}

/**
 * Score a read-aloud attempt word by word.
 *   good  ≥ 0.82   close ≥ 0.55   miss otherwise
 * Heard words are matched greedily to target words (order-independent, each
 * heard word consumed at most once) so word-order slips don't double-count.
 */
export function scoreReading(target: string, heard: string): ReadingScore {
  const tWords = norm(target).split(' ').filter(Boolean);
  const hWords = norm(heard).split(' ').filter(Boolean);
  const used = new Array(hWords.length).fill(false);

  const words: WordScore[] = tWords.map((tw) => {
    let best = 0, bestIdx = -1;
    for (let i = 0; i < hWords.length; i++) {
      if (used[i]) continue;
      const s = wordSim(tw, hWords[i]);
      if (s > best) { best = s; bestIdx = i; }
    }
    if (bestIdx >= 0 && best >= 0.45) used[bestIdx] = true;
    const status: WordStatus = best >= 0.82 ? 'good' : best >= 0.55 ? 'close' : 'miss';
    return { word: tw, status, sim: best, syllables: phonemize(tw).syllables };
  });

  const overall = words.length ? words.reduce((a, w) => a + w.sim, 0) / words.length : 0;
  return { overall, words, heard: heard.trim() };
}
