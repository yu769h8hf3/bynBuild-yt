import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeArabicText,
  filterDictionary,
  calculateNextReview,
  cleanJsonFromModel,
  buildTutorSystemInstruction,
} from './tutor-logic.ts';
import type { DictionaryEntry } from '../types.ts';

test('normalizeArabicText removes tashkeel and normalizes alefs', () => {
  const input = 'مُعَلِّمٌ إِلى كِتَابِ';
  const normalized = normalizeArabicText(input);
  // tashkeel stripped and إ turned into ا
  assert.equal(normalized, 'معلم الي كتاب');
});

test('filterDictionary searches words, translations, notes, and tags', () => {
  const sampleEntries: DictionaryEntry[] = [
    {
      id: '1',
      word: 'Serendipity',
      translation: 'حسن الحظ غير المتوقع',
      sourceLang: 'en',
      targetLang: 'ar',
      usageNotes: 'تُستخدم للتعبير عن العثور على شيء جميل بمحض الصدفة',
      tags: ['advanced', 'literature'],
      createdAt: Date.now(),
    },
    {
      id: '2',
      word: 'Guten Tag',
      translation: 'نهارك سعيد / طاب يومك',
      sourceLang: 'de',
      targetLang: 'ar',
      usageNotes: 'تحية نهارية شائعة في ألمانيا',
      tags: ['greeting', 'daily'],
      createdAt: Date.now(),
    },
  ];

  // Search by English word
  const match1 = filterDictionary(sampleEntries, 'seren');
  assert.equal(match1.length, 1);
  assert.equal(match1[0]?.word, 'Serendipity');

  // Search by Arabic translation
  const match2 = filterDictionary(sampleEntries, 'نهارك');
  assert.equal(match2.length, 1);
  assert.equal(match2[0]?.word, 'Guten Tag');

  // Search by usage notes
  const match3 = filterDictionary(sampleEntries, 'الصدفة');
  assert.equal(match3.length, 1);

  // Search by tag
  const match4 = filterDictionary(sampleEntries, 'greeting');
  assert.equal(match4.length, 1);

  // Search with language filter
  const matchLang = filterDictionary(sampleEntries, '', 'en', 'all');
  assert.equal(matchLang.length, 1);
  assert.equal(matchLang[0]?.sourceLang, 'en');
});

test('calculateNextReview handles spaced repetition transitions', () => {
  const successStep = calculateNextReview(2, true);
  assert.equal(successStep.newMastery, 3);
  assert.equal(successStep.intervalHours, 72);

  const failStep = calculateNextReview(3, false);
  assert.equal(failStep.newMastery, 2);
  assert.equal(failStep.intervalHours, 24);

  // Bounds test
  const maxStep = calculateNextReview(5, true);
  assert.equal(maxStep.newMastery, 5);

  const minStep = calculateNextReview(0, false);
  assert.equal(minStep.newMastery, 0);
});

test('cleanJsonFromModel strips markdown code fences cleanly', () => {
  const raw = '```json\n{"translatedText": "مرحبا"}\n```';
  assert.equal(cleanJsonFromModel(raw), '{"translatedText": "مرحبا"}');

  const rawGeneric = '```\n{"key": 123}\n```';
  assert.equal(cleanJsonFromModel(rawGeneric), '{"key": 123}');

  const plain = '{"already": "clean"}';
  assert.equal(cleanJsonFromModel(plain), '{"already": "clean"}');
});

test('buildTutorSystemInstruction includes target language and persona instructions', () => {
  const instruction = buildTutorSystemInstruction('grammar-coach', 'Spanish (الإسبانية)', 'العربية (Arabic)');
  assert.ok(instruction.includes('Spanish (الإسبانية)'));
  assert.ok(instruction.includes('Grammar & Precision Coach'));
});
