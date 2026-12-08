import React, { useState } from 'react';
import {
  Layers,
  Volume2,
  RotateCcw,
  CheckCircle,
  XCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import type { Flashcard } from '../types.ts';
import { speakText } from '../utils/speech.ts';
import { SUPPORTED_LANGUAGES } from '../data/languages.ts';

interface FlashcardsViewProps {
  flashcards: Flashcard[];
  onReviewCard: (cardId: string, success: boolean) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  flashcards,
  onReviewCard,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  if (flashcards.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Layers className="w-8 h-8" />
        </div>
        <h3 className="font-extrabold text-xl text-slate-900 mb-2">
          لا توجد بطاقات للمراجعة حالياً
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
          أضف كلمات من المترجم أو من قاموسك المخصص بالنقر على "تدرب عليها كبطاقة" لتبدأ جلسة التكرار المتباعد!
        </p>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex % flashcards.length]!;
  const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === currentCard.sourceLang);

  const handleNext = (success: boolean) => {
    onReviewCard(currentCard.id, success);
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>بطاقات التكرار المتباعد</span>
          </h2>
          <p className="text-xs text-slate-500">
            البطاقة {(currentIndex % flashcards.length) + 1} من أصل {flashcards.length}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-32 bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{
              width: `${(((currentIndex % flashcards.length) + 1) / flashcards.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Flip Card Container */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="bg-white rounded-3xl p-8 border-2 border-indigo-100 shadow-md min-h-[300px] flex flex-col justify-between cursor-pointer hover:border-indigo-300 transition-all select-none relative overflow-hidden"
      >
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1 font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
            {langObj?.flag} {langObj?.nameAr}
          </span>
          <span className="text-[11px]">انقر للقلب 🔄</span>
        </div>

        {/* Card Face */}
        <div className="text-center py-6">
          {!isFlipped ? (
            /* Front Face */
            <div>
              <div className="text-3xl font-extrabold text-slate-900 mb-2">
                {currentCard.front}
              </div>
              {currentCard.phonetic && (
                <div className="text-sm font-mono text-indigo-600 mb-3">
                  {currentCard.phonetic}
                </div>
              )}
              {currentCard.pos && (
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                  {currentCard.pos}
                </span>
              )}
            </div>
          ) : (
            /* Back Face */
            <div>
              <div className="text-2xl font-bold text-indigo-700 mb-2">
                {currentCard.back}
              </div>
              {currentCard.example && (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 mt-4 leading-relaxed">
                  <span className="font-bold text-slate-800 block mb-0.5">مثال:</span>
                  {currentCard.example}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Audio Helper */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              speakText(currentCard.front, langObj?.speechCode || 'en-US');
            }}
            className="flex items-center gap-1 text-xs text-slate-600 hover:text-indigo-600 font-semibold p-1.5 rounded-lg hover:bg-slate-100"
            title="استمع للنطق"
          >
            <Volume2 className="w-4 h-4" />
            <span>نطق</span>
          </button>

          <span className="text-xs text-slate-400">
            مستوى الإتقان: {currentCard.mastery}/5 ⭐
          </span>
        </div>
      </div>

      {/* Review Evaluation Actions */}
      <div className="grid grid-cols-2 gap-3 mt-6">
        <button
          onClick={() => handleNext(false)}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm border border-rose-200 transition-colors cursor-pointer"
        >
          <XCircle className="w-4 h-4" />
          <span>لم أتذكرها (صعبة)</span>
        </button>

        <button
          onClick={() => handleNext(true)}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-sm border border-emerald-200 transition-colors cursor-pointer"
        >
          <CheckCircle className="w-4 h-4" />
          <span>أتذكرها جيداً (سهلة)</span>
        </button>
      </div>
    </div>
  );
};
