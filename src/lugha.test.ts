import { describe, it, expect } from 'vitest';
import { Lugha, LUGHA_VERSION, phonemize, paradigm, scoreReading, ttsText } from './index';

describe('@laetoli/lugha', () => {
  it('reports a semver version', () => {
    expect(LUGHA_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(Lugha.version).toBe(LUGHA_VERSION);
  });

  it('phonemize gives syllables + IPA + respelling', () => {
    const p = phonemize('karibu');
    expect(p.syllables.join('-')).toBe('ka-ri-bu');
    expect(p.ipa).toContain('/');
    expect(p.respell.toLowerCase()).toContain('ree');
  });

  it('handles the ng’ exception (velar nasal, not n-g)', () => {
    expect(phonemize("ng'ombe").ipa).toContain('ŋ'); // ŋ = ŋ
  });

  it('transliterate returns a smooth spoken form', () => {
    expect(typeof ttsText('asante sana')).toBe('string');
    expect(Lugha.transliterate('habari')).toContain('ha');
  });

  it('transliterate is bilingual-aware — respells Swahili, keeps English verbatim', () => {
    const out = Lugha.transliterate('Habari John, karibu');
    expect(out).toContain('John');        // English name untouched
    expect(out).not.toContain('karibu');  // Swahili word respelled
    expect(out.toLowerCase()).toMatch(/kah?reeboo|kareeboo/);
  });

  it('conjugate produces a 6-person paradigm', () => {
    const rows = paradigm('soma', 'present');
    expect(rows).toHaveLength(6);
    expect(rows[0].form).toBe('ninasoma');
    expect(Lugha.conjugate('penda', 'present')[2].form).toBe('anapenda');
  });

  it('negative conjugation follows the concord', () => {
    expect(paradigm('soma', 'present', true)[0].form).toBe('sisomi');
  });

  it('scoreReading is phoneme-aware and per-word', () => {
    const perfect = scoreReading('asante sana', 'asante sana');
    expect(perfect.overall).toBeGreaterThan(0.9);
    expect(perfect.words.every((w) => w.status === 'good')).toBe(true);
    const near = scoreReading('samahani', 'samani');
    expect(['good', 'close']).toContain(near.words[0].status);
  });

  it('audit, analyzePoem and define are exposed on the facade', () => {
    const a = Lugha.audit('It was very very really good. He felt sad.');
    expect(a.score).toBeGreaterThan(0);
    const p = Lugha.analyzePoem('wote\nsote');
    expect(p.lines).toHaveLength(2);
    expect(Lugha.define('maji').direction).toBe('sw-en');
  });
});
