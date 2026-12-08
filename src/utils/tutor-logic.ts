import type { DictionaryEntry, Flashcard, TutorPersona } from '../types.ts';

/**
 * Normalizes Arabic text by removing tashkeel and unifying alef/hamza forms
 * for resilient search across user inputs.
 */
export function normalizeArabicText(text: string): string {
  if (!text) return '';
  return text
    // Remove diacritics (harakat / tashkeel)
    .replace(/[\u064B-\u0652\u0670]/g, '')
    // Unify Alefs
    .replace(/[إأآا]/g, 'ا')
    // Unify Teh Marbuta and Heh
    .replace(/ة/g, 'ه')
    // Unify Alef Maksura and Yeh
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();
}

/**
 * Filters dictionary entries with multi-field search (word, translation, notes, tags)
 */
export function filterDictionary(
  entries: DictionaryEntry[],
  searchQuery: string,
  sourceLangFilter?: string,
  targetLangFilter?: string
): DictionaryEntry[] {
  const query = searchQuery.trim().toLowerCase();
  const normalizedQuery = normalizeArabicText(query);

  return entries.filter((entry) => {
    // Language filtering
    if (sourceLangFilter && sourceLangFilter !== 'all' && entry.sourceLang !== sourceLangFilter) {
      return false;
    }
    if (targetLangFilter && targetLangFilter !== 'all' && entry.targetLang !== targetLangFilter) {
      return false;
    }

    if (!query) return true;

    // Direct string match
    const wordLower = entry.word.toLowerCase();
    const transLower = entry.translation.toLowerCase();
    const notesLower = entry.usageNotes.toLowerCase();
    const tagsMatch = entry.tags?.some((t) => t.toLowerCase().includes(query)) ?? false;

    if (
      wordLower.includes(query) ||
      transLower.includes(query) ||
      notesLower.includes(query) ||
      tagsMatch
    ) {
      return true;
    }

    // Arabic normalized match
    const normWord = normalizeArabicText(entry.word);
    const normTrans = normalizeArabicText(entry.translation);
    const normNotes = normalizeArabicText(entry.usageNotes);

    return (
      normWord.includes(normalizedQuery) ||
      normTrans.includes(normalizedQuery) ||
      normNotes.includes(normalizedQuery)
    );
  });
}

/**
 * Spaced repetition score calculation (0 to 5 mastery)
 */
export function calculateNextReview(
  currentMastery: number,
  success: boolean
): { newMastery: number; intervalHours: number } {
  let newMastery = currentMastery;
  if (success) {
    newMastery = Math.min(5, currentMastery + 1);
  } else {
    newMastery = Math.max(0, currentMastery - 1);
  }

  // Interval curve in hours: 1h -> 6h -> 24h -> 72h -> 168h (1 week) -> 720h (1 month)
  const intervals = [1, 6, 24, 72, 168, 720];
  const intervalHours = intervals[newMastery] ?? 24;

  return { newMastery, intervalHours };
}

/**
 * Cleans markdown JSON blocks from Gemini responses
 */
export function cleanJsonFromModel(rawText: string): string {
  if (!rawText) return '{}';
  let cleaned = rawText.trim();
  // Strip ```json and ```
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
}

/**
 * Formats System Instruction for the Gemini Language Tutor Chatbot
 */
export function buildTutorSystemInstruction(
  personaId: TutorPersona['id'],
  targetLangName: string,
  nativeLangName: string = 'العربية (Arabic)'
): string {
  const baseRules = `
You are an expert, encouraging, and bilingual Language Learning Assistant and Translator named "ترجمان (Tarjuman)".
The learner's native or primary language is ${nativeLangName}, and they are learning/speaking ${targetLangName}.

Your core methodology:
1. Always be conversational, friendly, and pedagogically clear.
2. In your replies, provide the response in ${targetLangName}, followed by a brief translation or explanation in ${nativeLangName} when helpful.
3. If the user makes a grammatical, spelling, or phrasing mistake, gently highlight the mistake, give the corrected sentence, and explain WHY in simple terms.
4. When relevant, highlight 1-3 useful vocabulary words from the exchange with their phonetics and meanings.
5. Keep your tone interactive: finish with a natural question or prompt to encourage the user to reply and practice!
`;

  switch (personaId) {
    case 'patient-tutor':
      return `${baseRules}
Persona: The Patient Tutor (المعلم الصبور).
- Break down sentence structures step by step.
- Add phonetic pronunciation guides for difficult words.
- Celebrate user attempts and build confidence.`;

    case 'dialogue-partner':
      return `${baseRules}
Persona: Real-World Conversation Partner (شريك الحوار الواقعي).
- Immerse the user in everyday natural dialogue (coffee shop, travel, meeting colleagues, casual life).
- Speak with natural idiomatic expressions and modern conversational phrases.
- Keep the dialogue flowing back and forth like a real friend.`;

    case 'grammar-coach':
      return `${baseRules}
Persona: Grammar & Precision Coach (مدرب القواعد والدقة).
- Focus keenly on verb tenses, prepositions, gender agreement, and word order.
- Provide quick formulas/patterns (e.g., Subject + Verb + Object) to help memory.`;

    case 'exam-prep':
      return `${baseRules}
Persona: Academic & Exam Prep Coach (مدرب الاختبارات واللغة الأكاديمية).
- Teach advanced synonyms, academic connectors, and formal expressions.
- Highlight common pitfalls tested in standardized language exams (IELTS, TOEFL, DELF, DELE, etc.).`;

    default:
      return baseRules;
  }
}
