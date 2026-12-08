import React, { useState, useEffect } from 'react';
import { Header, type ActiveTab } from './components/Header.tsx';
import { SmartTranslator } from './components/SmartTranslator.tsx';
import { GeminiChatTutor } from './components/GeminiChatTutor.tsx';
import { CustomDictionary } from './components/CustomDictionary.tsx';
import { FlashcardsView } from './components/FlashcardsView.tsx';
import { ScenariosView } from './components/ScenariosView.tsx';
import { SEED_DICTIONARY_ENTRIES } from './data/seedDictionary.ts';
import type { DictionaryEntry, Flashcard, Scenario } from './types.ts';
import { calculateNextReview } from './utils/tutor-logic.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('translator');

  // Custom Dictionary State with localStorage persistence
  const [dictionary, setDictionary] = useState<DictionaryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('tarjuman_dictionary');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load saved dictionary', e);
    }
    return SEED_DICTIONARY_ENTRIES;
  });

  // Flashcards State with localStorage persistence
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
    try {
      const saved = localStorage.getItem('tarjuman_flashcards');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load saved flashcards', e);
    }
    // Seed flashcards from initial dictionary
    return SEED_DICTIONARY_ENTRIES.map((entry) => ({
      id: `fc-${entry.id}`,
      front: entry.word,
      back: entry.translation,
      phonetic: entry.phonetic,
      pos: entry.partOfSpeech,
      example: entry.exampleSentence,
      sourceLang: entry.sourceLang,
      targetLang: entry.targetLang,
      mastery: 1,
      timesReviewed: 1,
      createdAt: entry.createdAt,
    }));
  });

  // Prompt passed to Chat Tutor when transitioning from translator or scenarios
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [chatInitialTargetLang, setChatInitialTargetLang] = useState<string | undefined>(undefined);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tarjuman_dictionary', JSON.stringify(dictionary));
    } catch (e) {
      console.warn('Failed to save dictionary', e);
    }
  }, [dictionary]);

  useEffect(() => {
    try {
      localStorage.setItem('tarjuman_flashcards', JSON.stringify(flashcards));
    } catch (e) {
      console.warn('Failed to save flashcards', e);
    }
  }, [flashcards]);

  // Handle adding a word to the Custom Dictionary
  const handleAddToDictionary = (wordData: {
    word: string;
    translation: string;
    sourceLang: string;
    targetLang: string;
    usageNotes?: string;
    partOfSpeech?: string;
    example?: string;
  }) => {
    const newEntry: DictionaryEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      word: wordData.word,
      translation: wordData.translation,
      sourceLang: wordData.sourceLang,
      targetLang: wordData.targetLang,
      usageNotes: wordData.usageNotes || 'أضيفت من أدوات الترجمة والتعليم',
      partOfSpeech: wordData.partOfSpeech,
      exampleSentence: wordData.example,
      createdAt: Date.now(),
    };

    setDictionary((prev) => [newEntry, ...prev]);

    // Also auto-add as a flashcard for practice
    const newCard: Flashcard = {
      id: `fc-${newEntry.id}`,
      front: newEntry.word,
      back: newEntry.translation,
      pos: newEntry.partOfSpeech,
      example: newEntry.exampleSentence,
      sourceLang: newEntry.sourceLang,
      targetLang: newEntry.targetLang,
      mastery: 0,
      timesReviewed: 0,
      createdAt: Date.now(),
    };
    setFlashcards((prev) => [newCard, ...prev]);
  };

  const handleUpdateDictionaryEntry = (updated: DictionaryEntry) => {
    setDictionary((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    // Also update any matching flashcard
    setFlashcards((prev) =>
      prev.map((fc) =>
        fc.id === `fc-${updated.id}`
          ? {
              ...fc,
              front: updated.word,
              back: updated.translation,
              phonetic: updated.phonetic,
              pos: updated.partOfSpeech,
              example: updated.exampleSentence,
            }
          : fc
      )
    );
  };

  const handleDeleteDictionaryEntry = (id: string) => {
    setDictionary((prev) => prev.filter((e) => e.id !== id));
    setFlashcards((prev) => prev.filter((fc) => fc.id !== `fc-${id}`));
  };

  const handleAddAsFlashcard = (entry: DictionaryEntry) => {
    const exists = flashcards.some((fc) => fc.id === `fc-${entry.id}` || fc.front === entry.word);
    if (!exists) {
      const newCard: Flashcard = {
        id: `fc-${entry.id}`,
        front: entry.word,
        back: entry.translation,
        phonetic: entry.phonetic,
        pos: entry.partOfSpeech,
        example: entry.exampleSentence,
        sourceLang: entry.sourceLang,
        targetLang: entry.targetLang,
        mastery: 0,
        timesReviewed: 0,
        createdAt: Date.now(),
      };
      setFlashcards((prev) => [newCard, ...prev]);
    }
    setActiveTab('flashcards');
  };

  const handleReviewFlashcard = (cardId: string, success: boolean) => {
    setFlashcards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        const { newMastery } = calculateNextReview(card.mastery, success);
        return {
          ...card,
          mastery: newMastery,
          timesReviewed: card.timesReviewed + 1,
        };
      })
    );
  };

  const handleOpenInChat = (textToDiscuss: string, targetLangCode: string) => {
    setChatInitialPrompt(`أود أن نناقش هذه الجملة ونتدرب عليها: "${textToDiscuss}"`);
    setChatInitialTargetLang(targetLangCode);
    setActiveTab('chat');
  };

  const handleSelectScenario = (scenario: Scenario) => {
    setChatInitialPrompt(scenario.starterPrompt);
    setActiveTab('chat');
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      {/* Top Navigation */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setChatInitialPrompt(undefined);
        }}
        dictionaryCount={dictionary.length}
        flashcardCount={flashcards.length}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeTab === 'translator' && (
          <SmartTranslator
            onAddToDictionary={handleAddToDictionary}
            onOpenInChat={handleOpenInChat}
          />
        )}

        {activeTab === 'chat' && (
          <GeminiChatTutor
            initialPrompt={chatInitialPrompt}
            initialTargetLang={chatInitialTargetLang}
            onAddToDictionary={handleAddToDictionary}
          />
        )}

        {activeTab === 'dictionary' && (
          <CustomDictionary
            entries={dictionary}
            onAddEntry={handleAddToDictionary}
            onUpdateEntry={handleUpdateDictionaryEntry}
            onDeleteEntry={handleDeleteDictionaryEntry}
            onAddAsFlashcard={handleAddAsFlashcard}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsView
            flashcards={flashcards}
            onReviewCard={handleReviewFlashcard}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenariosView onSelectScenario={handleSelectScenario} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">ترجمان وتعلّم (Tarjuman Tutor)</span>
            <span>•</span>
            <span>مترجم ذكي وتطبيق لتعليم اللغات بمحادثة الذكاء الاصطناعي</span>
          </div>
          <div className="flex items-center gap-4">
            <span>📚 {dictionary.length} كلمة في القاموس</span>
            <span>🗂️ {flashcards.length} بطاقة مراجعة</span>
            <span>⚡ مدعوم بنموذج Gemini 3.8 Flash</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
