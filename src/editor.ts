// editor.ts — Kasuku Mhariri: the sovereign manuscript editor / auditor / reviewer.
//
// Gives a writer concrete, actionable editorial feedback on their own text —
// the "edit / audit / review" brain. Pure, deterministic, offline: no LLM, no
// network. Rule-based craft analysis tuned for BOTH English and Kiswahili, with
// Swahili-specific register (fasaha vs mtaani/Sheng) and orthography checks so
// it is genuinely an end-all for Kiswahili uandishi.

export type FindingKind = 'uwazi' | 'mtindo' | 'urudiaji' | 'kiswahili' | 'maonyesho' | 'mazungumzo';
export type Severity = 'high' | 'medium' | 'low';

export interface Finding {
  kind: FindingKind;
  severity: Severity;
  message: { sw: string; en: string };
  examples?: string[];
  count?: number;
}
export interface EditStats {
  words: number;
  sentences: number;
  paragraphs: number;
  avgSentenceLen: number;
  longSentences: number;
  readingMinutes: number;
  dialogueRatio: number; // 0..1 share of sentences that contain quoted speech
}
export interface EditReport {
  stats: EditStats;
  findings: Finding[];
  score: number; // 0..100 overall craft score
  summary: { sw: string; en: string };
}

const FILLER_EN = ['very', 'really', 'just', 'quite', 'rather', 'somewhat', 'actually', 'basically', 'literally', 'simply', 'totally', 'kind of', 'sort of'];
const FILLER_SW = ['sana', 'kabisa', 'mno', 'kidogo', 'tu', 'basi', 'yaani'];
const TELL_EN = ['felt', 'feeling', 'suddenly', 'angrily', 'sadly', 'happily', 'nervously', 'realized', 'knew that', 'was angry', 'was sad', 'was happy', 'was scared', 'was nervous'];
const TELL_SW = ['alihisi', 'ghafla', 'kwa hasira', 'kwa huzuni', 'kwa furaha', 'alikuwa na hasira', 'alikuwa na huzuni', 'alikuwa na furaha', 'aligundua', 'alijua kwamba'];
// Sheng / casual loanwords with a fasaha alternative — a register flag, not an error.
const SHENG: Record<string, string> = {
  poa: 'vizuri / sawa', fiti: 'sawa / nzuri', mambo: 'hujambo / habari', vipi: 'habari gani',
  buda: 'baba / bwana', demu: 'msichana', dame: 'msichana', manze: 'jamani', bro: 'ndugu',
  sema: 'habari', noma: 'shida / tatizo', chali: 'kijana', mzigo: 'mzigo', doo: 'pesa', ganji: 'pesa',
};
const CLICHE = ['at the end of the day', 'needless to say', 'each and every', 'in the nick of time', 'avoid like the plague', 'cold as ice', 'time will tell'];
const STOP = new Set(['the', 'and', 'that', 'with', 'have', 'this', 'from', 'they', 'were', 'been', 'their', 'what', 'when', 'there', 'which', 'would', 'could', 'about', 'into', 'than', 'them', 'then', 'kwa', 'kwamba', 'lakini', 'ambao', 'ambaye', 'ambao', 'katika', 'yake', 'wake', 'zake', 'hata', 'kama', 'sana', 'tena', 'huku', 'pale', 'hapa', 'baada', 'kwsa']);

const sentencesOf = (t: string) => t.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
const wordsOf = (t: string) => (t.toLowerCase().match(/[\p{L}']+/gu) || []);

/** Lightweight Swahili detector (function-word density) — no external dep. */
function isSwahili(t: string): boolean {
  const w = wordsOf(t);
  if (!w.length) return false;
  const marks = new Set(['na', 'ya', 'wa', 'kwa', 'ni', 'katika', 'kuwa', 'alikuwa', 'lakini', 'cha', 'za', 'la', 'kwamba', 'huo', 'hii', 'yake']);
  const hits = w.filter((x) => marks.has(x)).length;
  return hits / w.length > 0.06;
}

const countOccurrences = (hay: string, needles: string[]) => {
  let n = 0; const found: string[] = [];
  for (const needle of needles) {
    const re = new RegExp(`(?:^|[^\\p{L}])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'giu');
    const m = hay.match(re);
    if (m) { n += m.length; found.push(needle); }
  }
  return { n, found };
};

/** Audit a manuscript and return an actionable editorial report. */
export function auditManuscript(text: string): EditReport {
  const clean = (text || '').trim();
  const sw = isSwahili(clean);
  const sentences = sentencesOf(clean);
  const words = wordsOf(clean);
  const paragraphs = clean ? clean.split(/\n{2,}/).filter((p) => p.trim()).length : 0;
  const wc = words.length;
  const avgSentenceLen = sentences.length ? Math.round((wc / sentences.length) * 10) / 10 : 0;
  const longSentences = sentences.filter((s) => (s.match(/[\p{L}']+/gu) || []).length > 40).length;
  const dialogueSentences = sentences.filter((s) => /["“”']/.test(s)).length;
  const dialogueRatio = sentences.length ? Math.round((dialogueSentences / sentences.length) * 100) / 100 : 0;

  const findings: Finding[] = [];
  const low = clean.toLowerCase();

  // ── Clarity (uwazi) ──
  if (longSentences > 0) findings.push({
    kind: 'uwazi', severity: longSentences > sentences.length * 0.15 ? 'high' : 'medium', count: longSentences,
    message: {
      sw: `Sentensi ndefu ${longSentences} (zaidi ya maneno 40). Zigawe kwa uwazi.`,
      en: `${longSentences} long sentence(s) (over 40 words). Split them for clarity.`,
    },
  });

  // ── Style (mtindo) — fillers / weak words ──
  const fil = countOccurrences(low, sw ? FILLER_SW : FILLER_EN);
  if (fil.n >= 4) findings.push({
    kind: 'mtindo', severity: fil.n > wc * 0.02 ? 'high' : 'medium', count: fil.n, examples: fil.found.slice(0, 6),
    message: {
      sw: `Maneno ya kujaza yametumika mara ${fil.n} (k.m. ${fil.found.slice(0, 4).join(', ')}). Yapunguze ili nguvu irudi.`,
      en: `Filler/weak words used ${fil.n}× (e.g. ${fil.found.slice(0, 4).join(', ')}). Trim them for punch.`,
    },
  });

  // English passive voice
  if (!sw) {
    const passive = (low.match(/\b(was|were|is|are|been|be)\s+\w+ed\b(\s+by\b)?/g) || []).length;
    if (passive >= 4) findings.push({
      kind: 'mtindo', severity: 'medium', count: passive,
      message: { sw: `Mtindo wa kutendwa (passive) mara ${passive}. Tumia mtendaji hai.`, en: `Passive voice ${passive}×. Prefer active voice.` },
    });
  }

  // ── Repetition (urudiaji) — echoed content words ──
  const freq = new Map<string, number>();
  for (const w of words) if (w.length >= 5 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  const echoes = [...freq.entries()].filter(([, n]) => n >= Math.max(4, Math.ceil(wc / 250))).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (echoes.length) findings.push({
    kind: 'urudiaji', severity: echoes[0][1] > 8 ? 'high' : 'low', examples: echoes.map(([w, n]) => `${w} (${n})`),
    message: {
      sw: `Maneno yanayorudiwa sana: ${echoes.map(([w, n]) => `${w} (${n})`).join(', ')}. Tafuta visawe.`,
      en: `Frequently repeated words: ${echoes.map(([w, n]) => `${w} (${n})`).join(', ')}. Vary with synonyms.`,
    },
  });

  // ── Show, don't tell (maonyesho) ──
  const tell = countOccurrences(low, sw ? TELL_SW : TELL_EN);
  if (tell.n >= 3) findings.push({
    kind: 'maonyesho', severity: 'medium', count: tell.n, examples: tell.found.slice(0, 6),
    message: {
      sw: `Unaeleza hisia badala ya kuzionyesha mara ${tell.n} (k.m. ${tell.found.slice(0, 3).join(', ')}). Onyesha kupitia matendo.`,
      en: `Telling emotion instead of showing it ${tell.n}× (e.g. ${tell.found.slice(0, 3).join(', ')}). Show through action.`,
    },
  });

  // ── Clichés (mtindo) ──
  const cl = countOccurrences(low, CLICHE);
  if (cl.n) findings.push({
    kind: 'mtindo', severity: 'low', count: cl.n, examples: cl.found,
    message: { sw: `Misemo iliyochakaa: ${cl.found.join('; ')}. Tafuta usemi wako mwenyewe.`, en: `Clichés: ${cl.found.join('; ')}. Find a fresher phrasing.` },
  });

  // ── Kiswahili register + orthography ──
  if (sw) {
    const sheng = Object.keys(SHENG).filter((k) => new RegExp(`(?:^|[^\\p{L}])${k}(?=$|[^\\p{L}])`, 'iu').test(low));
    if (sheng.length) findings.push({
      kind: 'kiswahili', severity: 'low', examples: sheng.map((s) => `${s} → ${SHENG[s]}`),
      message: {
        sw: `Maneno ya mtaani/Sheng: ${sheng.slice(0, 4).map((s) => `“${s}” (fasaha: ${SHENG[s]})`).join(', ')}. Sawa kwa mazungumzo; kwa fasaha tumia mbadala.`,
        en: `Street/Sheng words: ${sheng.slice(0, 4).join(', ')}. Fine for dialogue; for formal register use the standard alternative.`,
      },
    });
    // ng' written as ng (very common error before a vowel at word start)
    const ngApostrophe = /\bng'[aeiou]/i.test(clean);
    if (!ngApostrophe && /\bng[aeiou]\w*\b/i.test(low) && /\bngo(mbe|ma)\b|\bnga'?ra\b/i.test(low)) findings.push({
      kind: 'kiswahili', severity: 'medium',
      message: { sw: 'Angalia matumizi ya ng\' (kipasuo cha nazali) — k.m. "ng\'ombe", si "ngombe".', en: 'Check ng’ usage (velar nasal) — e.g. "ng’ombe", not "ngombe".' },
    });
    // double spaces / missing capital at start
    if (/\s{2,}/.test(clean)) findings.push({ kind: 'kiswahili', severity: 'low', message: { sw: 'Kuna nafasi za ziada kati ya maneno.', en: 'There are double spaces between words.' } });
  }

  // ── Dialogue balance (mazungumzo) — purely informational unless extreme ──
  if (sentences.length >= 10 && dialogueRatio === 0) findings.push({
    kind: 'mazungumzo', severity: 'low',
    message: { sw: 'Hakuna majibizano kabisa — fikiria kuongeza sauti za wahusika.', en: 'No dialogue at all — consider adding character voices.' },
  });

  // ── Score ──
  const penalty = findings.reduce((a, f) => a + (f.severity === 'high' ? 12 : f.severity === 'medium' ? 6 : 3), 0);
  const score = Math.max(40, Math.min(100, 100 - penalty));

  const summary = wc === 0
    ? { sw: 'Hakuna maandishi ya kuchambua.', en: 'No text to analyse.' }
    : findings.length === 0
      ? { sw: `Maandishi safi! Maneno ${wc}, sentensi wastani wa maneno ${avgSentenceLen}. Mhariri hajapata tahadhari kubwa.`, en: `Clean draft! ${wc} words, avg ${avgSentenceLen} words/sentence. No major editorial flags.` }
      : { sw: `Maneno ${wc} · alama ${score}/100. Tahadhari ${findings.length} — anza na zile za kipaumbele cha juu.`, en: `${wc} words · score ${score}/100. ${findings.length} note(s) — start with the high-priority ones.` };

  return {
    stats: { words: wc, sentences: sentences.length, paragraphs, avgSentenceLen, longSentences, readingMinutes: Math.max(1, Math.round(wc / 200)), dialogueRatio },
    findings: findings.sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.severity] - { high: 0, medium: 1, low: 2 }[b.severity])),
    score, summary,
  };
}
