# @laetoli/lugha

**Sovereign Swahili language primitives.** Zero-dependency, offline, deterministic
building blocks extracted from the [Kasuku](https://kasuku.tz) platform so any
product can embed Tanzania's language layer instead of a foreign cloud LLM.

- **Pronunciation** — `phonemize` (syllables, IPA, ASCII respelling) + `transliterate`
- **Morphology** — `conjugate` / `paradigm` (verb across persons & tenses) + noun classes
- **Read-aloud scoring** — `scoreReading` (phoneme-aware, per word: good / close / miss)
- **Editorial** — `audit` (clarity, style, repetition, show-don't-tell, Kiswahili register, 0–100 score)
- **Poetry** — `analyzePoem` (arudhi: mizani + vina/rhyme scheme)
- **Dictionary (Kamusi)** — `define` / `toSwahili` / `toEnglish` (1,414 meanings, WOLD CC-BY)

No model, no network, no API keys. Standard Swahili is ~95% phonetically regular
and agglutinatively regular, so these are encoded as rules.

> The catalogue-bound features (book discovery, literary study guides) and the
> neural voice / ASR live in the Kasuku app — they need its data and a browser.
> This package is the pure, portable core.

## Install

```bash
npm install github:nooher/kasuku-lugha
```

## Use

```ts
import { Lugha } from '@laetoli/lugha';

Lugha.phonemize('karibu');
// { word:'karibu', syllables:['ka','ri','bu'], ipa:'/kɑˈɾibu/', respell:'ka-REE-bu', stress:1 }

Lugha.transliterate('asante sana');     // smooth form a generic TTS voice reads as Swahili
Lugha.conjugate('soma', 'present');     // [{ pronoun:'mimi', form:'ninasoma', ... }, ...] (6 persons)
Lugha.conjugate('soma', 'present', true);// negative: 'sisomi' ...
Lugha.scoreReading('asante sana', heardText); // { overall, words:[{word,status,sim,syllables}] }
```

Named exports are also available: `phonemize`, `ttsText`, `paradigm`, `conjugate`,
`scoreReading`, `NOUN_CLASSES`, `LUGHA_VERSION`, plus all the types.

| Function | Returns |
|---|---|
| `phonemize(text)` | `{ syllables, ipa, respell, stress }` |
| `transliterate(text)` / `ttsText` | smooth ASCII respelling for a generic TTS voice |
| `conjugate(verb, tense?, negative?)` / `paradigm` | `ConjRow[]` for all 6 persons |
| `scoreReading(target, heard)` | `{ overall, words[] }` — per-word pronunciation match |
| `NOUN_CLASSES` | the everyday Swahili noun classes (ngeli) |

`tense` ∈ `present | past | future | perfect | habitual`.

## Non-JS clients

An HTTP mediator stub wraps these as JSON for Python / PHP / native / gov systems:

```bash
node examples/server.mjs        # http://localhost:8088
# POST /phonemize {"text":"karibu"} · /conjugate · /transliterate · /score · GET /version
```

## Develop

```bash
npm install
npm test          # vitest
npm run build     # tsup → dist/ (ESM + .d.ts)
```

Built by **Laetoli (T) Limited** — the company behind Kasuku, THOS, TISEZA, TANROADS and IRMP.
