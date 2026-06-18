// src/exceptions.ts
var PRONUNCIATION_EXCEPTIONS = {
  // ── Places (East Africa) ──────────────────────────────────────────────────
  tanzania: { syllables: ["ta", "nza", "ni", "a"], ipa: "/t\u0251n\u02C8z\u0251ni\u0251/", respell: "tahn-ZAH-nee-ah" },
  zanzibar: { syllables: ["za", "nzi", "bar"], ipa: "/z\u0251nzi\u02C8b\u0251r/", respell: "zahn-zee-BAR" },
  mwanza: { syllables: ["mwa", "nza"], ipa: "/\u02C8mw\u0251nz\u0251/", respell: "MWAHN-zah" },
  arusha: { syllables: ["a", "ru", "sha"], ipa: "/\u0251\u02C8\u027Eu\u0283\u0251/", respell: "ah-ROO-shah" },
  dodoma: { syllables: ["do", "do", "ma"], ipa: "/d\u0254\u02C8d\u0254m\u0251/", respell: "doh-DOH-mah" },
  kilimanjaro: { syllables: ["ki", "li", "ma", "nja", "ro"], ipa: "/kilim\u0251n\u02C8d\u0292\u0251\u027E\u0254/", respell: "kee-lee-mahn-JAH-roh" },
  ngorongoro: { syllables: ["ngo", "ro", "ngo", "ro"], ipa: "/\u014B\u0261\u0254\u027E\u0254\u014B\u02C8\u0261\u0254\u027E\u0254/", respell: "ngoh-roh-NGOH-roh" },
  serengeti: { syllables: ["se", "re", "nge", "ti"], ipa: "/s\u025B\u027E\u025B\u014B\u02C8\u0261\u025Bti/", respell: "seh-reh-NGEH-tee" },
  kigoma: { syllables: ["ki", "go", "ma"], ipa: "/ki\u02C8\u0261\u0254m\u0251/", respell: "kee-GOH-mah" },
  mbeya: { syllables: ["mbe", "ya"], ipa: "/\u02C8mb\u025Bj\u0251/", respell: "MBEH-yah" },
  morogoro: { syllables: ["mo", "ro", "go", "ro"], ipa: "/m\u0254\u027E\u0254\u02C8\u0261\u0254\u027E\u0254/", respell: "moh-roh-GOH-roh" },
  tanga: { syllables: ["ta", "nga"], ipa: "/\u02C8t\u0251\u014B\u0261\u0251/", respell: "TAHN-gah" },
  // ── People (historical / common given names) ──────────────────────────────
  nyerere: { syllables: ["nye", "re", "re"], ipa: "/\u0272\u025B\u02C8\u027E\u025B\u027E\u025B/", respell: "nyeh-REH-reh" },
  mwinyi: { syllables: ["mwi", "nyi"], ipa: "/\u02C8mwi\u0272i/", respell: "MWEE-nyee" },
  mkapa: { syllables: ["mka", "pa"], ipa: "/m\u02C8k\u0251p\u0251/", respell: "m-KAH-pah" },
  kikwete: { syllables: ["ki", "kwe", "te"], ipa: "/ki\u02C8kw\u025Bt\u025B/", respell: "kee-KWEH-teh" },
  magufuli: { syllables: ["ma", "gu", "fu", "li"], ipa: "/m\u0251\u0261u\u02C8fuli/", respell: "mah-goo-FOO-lee" },
  // ── The ng' (velar nasal ŋ) set — must NEVER be read as "n-g" ──────────────
  "ng'ombe": { syllables: ["ng'o", "mbe"], ipa: "/\u02C8\u014B\u0254mb\u025B/", respell: "NGOHM-beh" },
  "ng'ara": { syllables: ["ng'a", "ra"], ipa: "/\u02C8\u014B\u0251\u027E\u0251/", respell: "NGAH-rah" },
  "ng'oa": { syllables: ["ng'o", "a"], ipa: "/\u02C8\u014B\u0254\u0251/", respell: "NGOH-ah" },
  "ng'aa": { syllables: ["ng'a", "a"], ipa: "/\u02C8\u014B\u0251\u0251/", respell: "NGAH-ah" },
  // ── Loanwords whose stress/sound the plain rules slightly miss ─────────────
  rais: { syllables: ["ra", "is"], ipa: "/\u02C8\u027E\u0251is/", respell: "RAH-ees" },
  saa: { syllables: ["sa", "a"], ipa: "/\u02C8s\u0251\u0251/", respell: "SAH-ah" }
};

// src/phonemize.ts
var VOWELS = /* @__PURE__ */ new Set(["a", "e", "i", "o", "u"]);
var GRAPHEMES = ["ng'", "ch", "sh", "ny", "th", "dh", "gh", "kh", "ng"];
var PRENASAL = /* @__PURE__ */ new Set(["mb", "mp", "mv", "mf", "nd", "nt", "nz", "ns", "nj", "ng", "nk", "nch"]);
var IPA_VOWEL = { a: "\u0251", e: "\u025B", i: "i", o: "\u0254", u: "u" };
var IPA_CONS = {
  "ng'": "\u014B",
  ng: "\u014B\u0261",
  ny: "\u0272",
  ch: "t\u0283",
  sh: "\u0283",
  th: "\u03B8",
  dh: "\xF0",
  gh: "\u0263",
  kh: "x",
  b: "b",
  d: "d",
  f: "f",
  g: "\u0261",
  h: "h",
  j: "d\u0292",
  k: "k",
  l: "l",
  m: "m",
  n: "n",
  p: "p",
  r: "\u027E",
  s: "s",
  t: "t",
  v: "v",
  w: "w",
  y: "j",
  z: "z"
};
var RE_VOWEL = { a: "ah", e: "eh", i: "ee", o: "oh", u: "oo" };
var RE_CONS = {
  "ng'": "ng",
  ng: "ng",
  ny: "ny",
  ch: "ch",
  sh: "sh",
  th: "th",
  dh: "th",
  gh: "g",
  kh: "k",
  b: "b",
  d: "d",
  f: "f",
  g: "g",
  h: "h",
  j: "j",
  k: "k",
  l: "l",
  m: "m",
  n: "n",
  p: "p",
  r: "r",
  s: "s",
  t: "t",
  v: "v",
  w: "w",
  y: "y",
  z: "z"
};
function toGraphemes(word) {
  const g = [];
  let i = 0;
  while (i < word.length) {
    const three = word.slice(i, i + 3);
    const two = word.slice(i, i + 2);
    if (GRAPHEMES.includes(three)) {
      g.push(three);
      i += 3;
    } else if (GRAPHEMES.includes(two)) {
      g.push(two);
      i += 2;
    } else {
      g.push(word[i]);
      i += 1;
    }
  }
  return g;
}
var isVowel = (g) => g.length === 1 && VOWELS.has(g);
function syllabify(word) {
  const g = toGraphemes(word);
  const syls = [];
  let onset = [];
  let i = 0;
  while (i < g.length) {
    const cur = g[i];
    if (isVowel(cur)) {
      syls.push([...onset, cur]);
      onset = [];
      i++;
    } else {
      const next = g[i + 1];
      const nasalLeading = (cur === "m" || cur === "n") && onset.length === 0;
      const nextIsCons = next !== void 0 && !isVowel(next) && next !== "w" && next !== "y";
      if (nasalLeading && nextIsCons) {
        const cluster = (cur + next).toLowerCase();
        const cluster3 = next === "ch" ? cur + "ch" : "";
        if (PRENASAL.has(cluster) || PRENASAL.has(cluster3) || cur + (next || "") === "ng'") {
          onset.push(cur);
          i++;
        } else {
          syls.push([cur]);
          i++;
        }
      } else {
        onset.push(cur);
        i++;
      }
    }
  }
  if (onset.length) syls.push(onset);
  return syls;
}
function ipaForSyllable(group) {
  return group.map((x) => isVowel(x) ? IPA_VOWEL[x] : IPA_CONS[x] ?? x).join("");
}
function respellForSyllable(group) {
  return group.map((x) => isVowel(x) ? RE_VOWEL[x] : RE_CONS[x] ?? x).join("");
}
function pronounceWord(word) {
  const ex = PRONUNCIATION_EXCEPTIONS[word];
  if (ex) return { word, stress: -1, ...ex };
  const groups = syllabify(word);
  const syllables = groups.map((g) => g.join(""));
  const vowelIdx = groups.map((g, i) => g.some(isVowel) ? i : -1).filter((x) => x >= 0);
  const stress = vowelIdx.length >= 2 ? vowelIdx[vowelIdx.length - 2] : -1;
  const ipa = groups.map((g, i) => (i === stress ? "\u02C8" : "") + ipaForSyllable(g)).join("");
  const respell = groups.map((g, i) => {
    const r = respellForSyllable(g);
    return i === stress ? r.toUpperCase() : r;
  }).join("-");
  return { word, syllables, ipa: `/${ipa}/`, respell, stress };
}
function phonemize(input) {
  const clean = input.trim().toLowerCase().replace(/[’‘ʼˈ`´]/g, "'");
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return pronounceWord(stripPunct(words[0] ?? ""));
  const parts = words.map((w) => pronounceWord(stripPunct(w)));
  return {
    word: clean,
    syllables: parts.flatMap((p) => p.syllables),
    ipa: "/" + parts.map((p) => p.ipa.replace(/\//g, "")).join(" ") + "/",
    respell: parts.map((p) => p.respell).join("  "),
    stress: -1
  };
}
function stripPunct(w) {
  return w.replace(/^[^a-z']+|[^a-z']+$/g, "");
}
function ttsText(input) {
  return phonemize(input).respell.replace(/-/g, "").replace(/\s+/g, " ").toLowerCase().trim();
}

// src/morph.ts
var SUBJ = {
  "1sg": "ni",
  "2sg": "u",
  "3sg": "a",
  "1pl": "tu",
  "2pl": "m",
  "3pl": "wa"
};
var TENSE = {
  present: "na",
  past: "li",
  future: "ta",
  perfect: "me",
  habitual: "hu"
};
var TENSE_LABEL = {
  present: ["wa sasa", "present"],
  past: ["uliopita", "past"],
  future: ["ujao", "future"],
  perfect: ["timilifu", "perfect"],
  habitual: ["wa mazoea", "habitual"]
};
var NEG_SUBJ = {
  "1sg": "si",
  "2sg": "hu",
  "3sg": "ha",
  "1pl": "hatu",
  "2pl": "ham",
  "3pl": "hawa"
};
function conjugate(root, opts) {
  const { person, tense, negative } = opts;
  if (!negative) {
    return `${SUBJ[person]}${TENSE[tense]}${root}`;
  }
  const neg = NEG_SUBJ[person];
  switch (tense) {
    case "present":
    case "habitual": {
      const stem = root.endsWith("a") ? root.slice(0, -1) + "i" : root;
      return `${neg}${stem}`;
    }
    case "past":
      return `${neg}ku${root}`;
    // sikusoma
    case "perfect":
      return `${neg}ja${root}`;
    // sijasoma
    case "future":
      return `${neg}ta${root}`;
  }
}
var PRONOUN = {
  "1sg": "mimi",
  "2sg": "wewe",
  "3sg": "yeye",
  "1pl": "sisi",
  "2pl": "ninyi",
  "3pl": "wao"
};
var PERSON_LABEL = {
  "1sg": ["mimi", "I"],
  "2sg": ["wewe", "you"],
  "3sg": ["yeye", "he/she"],
  "1pl": ["sisi", "we"],
  "2pl": ["ninyi", "you (pl)"],
  "3pl": ["wao", "they"]
};
var ORDER = ["1sg", "2sg", "3sg", "1pl", "2pl", "3pl"];
function paradigm(root, tense, negative = false) {
  return ORDER.map((person) => ({
    person,
    pronoun: PRONOUN[person],
    sw: PERSON_LABEL[person][0],
    form: conjugate(root, { person, tense, negative })
  }));
}
function tenseLabel(tense, en) {
  return TENSE_LABEL[tense][en ? 1 : 0];
}
function personLabel(person, en) {
  return PERSON_LABEL[person][en ? 1 : 0];
}
var NOUN_CLASSES = [
  { cls: 1, sg: "m-", pl: 2, example: "mtu", meaning: ["mtu", "person"] },
  { cls: 2, sg: "wa-", example: "watu", meaning: ["watu", "people"] },
  { cls: 3, sg: "m-", pl: 4, example: "mti", meaning: ["mti", "tree"] },
  { cls: 4, sg: "mi-", example: "miti", meaning: ["miti", "trees"] },
  { cls: 5, sg: "ji-/\xD8", pl: 6, example: "jicho", meaning: ["jicho", "eye"] },
  { cls: 6, sg: "ma-", example: "macho", meaning: ["macho", "eyes"] },
  { cls: 7, sg: "ki-", pl: 8, example: "kitabu", meaning: ["kitabu", "book"] },
  { cls: 8, sg: "vi-", example: "vitabu", meaning: ["vitabu", "books"] }
];

// src/reading.ts
function norm(s) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s']/gu, " ").replace(/\s+/g, " ").trim();
}
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array(b.length + 1).fill(0);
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
function ratio(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}
function sound(word) {
  try {
    return phonemize(word).syllables.join("");
  } catch {
    return word;
  }
}
function wordSim(t, h) {
  return Math.max(ratio(t, h), ratio(sound(t), sound(h)));
}
function scoreReading(target, heard) {
  const tWords = norm(target).split(" ").filter(Boolean);
  const hWords = norm(heard).split(" ").filter(Boolean);
  const used = new Array(hWords.length).fill(false);
  const words = tWords.map((tw) => {
    let best = 0, bestIdx = -1;
    for (let i = 0; i < hWords.length; i++) {
      if (used[i]) continue;
      const s = wordSim(tw, hWords[i]);
      if (s > best) {
        best = s;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0 && best >= 0.45) used[bestIdx] = true;
    const status = best >= 0.82 ? "good" : best >= 0.55 ? "close" : "miss";
    return { word: tw, status, sim: best, syllables: phonemize(tw).syllables };
  });
  const overall = words.length ? words.reduce((a, w) => a + w.sim, 0) / words.length : 0;
  return { overall, words, heard: heard.trim() };
}

// src/index.ts
var LUGHA_VERSION = "1.0.0";
var Lugha = {
  version: LUGHA_VERSION,
  /** Syllables + IPA + ASCII respelling for a Swahili word or phrase. */
  phonemize: (text) => phonemize(text),
  /** Smooth respelling a generic TTS voice reads close to native Swahili. */
  transliterate: (text) => ttsText(text),
  /** Conjugate a Swahili verb root across persons for a tense. */
  conjugate: (verb, tense = "present", negative = false) => paradigm(verb, tense, negative),
  /** Score a read-aloud attempt against a target, per word (phoneme-aware). */
  scoreReading: (target, heard) => scoreReading(target, heard)
};
var index_default = Lugha;
export {
  LUGHA_VERSION,
  Lugha,
  NOUN_CLASSES,
  PRONUNCIATION_EXCEPTIONS,
  conjugate,
  index_default as default,
  paradigm,
  personLabel,
  phonemize,
  scoreReading,
  tenseLabel,
  ttsText
};
