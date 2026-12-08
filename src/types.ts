export type TextDirection = 'rtl' | 'ltr';

export interface Language {
  code: string;
  name: string;
  nameAr: string;
  flag: string;
  direction: TextDirection;
  speechCode: string;
}

export interface WordBreakdown {
  word: string;
  translation: string;
  pronunciation?: string;
  pos?: string; // Part of speech (noun, verb, etc.)
  notes?: string;
}

export interface GrammarNote {
  title: string;
  explanation: string;
}

export interface PhraseAlternative {
  text: string;
  tone: string; // 'رسمي' | 'عامي ومحادثة' | 'مهذب' | 'مختصر'
  explanation: string;
}

export interface ExampleSentence {
  source: string;
  target: string;
  context?: string;
}

export interface QuickQuiz {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface TranslationResult {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  pronunciation: string;
  wordByWord: WordBreakdown[];
  grammarNotes: GrammarNote[];
  alternatives: PhraseAlternative[];
  examples: ExampleSentence[];
  culturalNote?: string;
  quickQuiz?: QuickQuiz;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  correction?: {
    original: string;
    corrected: string;
    explanation: string;
  };
  vocabList?: {
    word: string;
    meaning: string;
    phonetic?: string;
  }[];
}

export interface TutorPersona {
  id: 'patient-tutor' | 'dialogue-partner' | 'grammar-coach' | 'exam-prep';
  nameAr: string;
  nameEn: string;
  description: string;
  icon: string;
  level: 'beginner' | 'intermediate' | 'advanced';
}

export interface Flashcard {
  id: string;
  front: string; // word or phrase
  back: string; // translation
  phonetic?: string;
  pos?: string;
  example?: string;
  sourceLang: string;
  targetLang: string;
  mastery: number; // 0 to 5
  timesReviewed: number;
  createdAt: number;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  phonetic?: string;
  partOfSpeech?: string; // noun, verb, adjective, etc.
  usageNotes: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  tags?: string[];
  createdAt: number;
}

export interface Scenario {
  id: string;
  titleAr: string;
  titleEn: string;
  category: 'travel' | 'work' | 'daily' | 'emergency' | 'social';
  icon: string;
  level: string;
  description: string;
  starterPrompt: string;
  suggestedPhrases: string[];
}

