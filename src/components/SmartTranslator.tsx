import React, { useState } from 'react';
import {
  Volume2,
  Copy,
  Check,
  ArrowRightLeft,
  Sparkles,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Plus,
  MessageSquare,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, PRESET_SAMPLE_QUERIES } from '../data/languages.ts';
import type { TranslationResult, WordBreakdown } from '../types.ts';
import { speakText } from '../utils/speech.ts';

interface SmartTranslatorProps {
  onAddToDictionary: (wordData: {
    word: string;
    translation: string;
    sourceLang: string;
    targetLang: string;
    phonetic?: string;
    usageNotes?: string;
    partOfSpeech?: string;
    example?: string;
  }) => void;
  onOpenInChat: (textToDiscuss: string, targetLangCode: string) => void;
}

export const SmartTranslator: React.FC<SmartTranslatorProps> = ({
  onAddToDictionary,
  onOpenInChat,
}) => {
  const [sourceLang, setSourceLang] = useState<string>('ar');
  const [targetLang, setTargetLang] = useState<string>('en');
  const [inputText, setInputText] = useState<string>('أود أن أتعلم التحدث بطلاقة وتطوير مهاراتي اللغوية.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedWord, setSelectedWord] = useState<WordBreakdown | null>(null);
  const [wordAddedToast, setWordAddedToast] = useState<string | null>(null);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);

  const currentSourceLang = SUPPORTED_LANGUAGES.find((l) => l.code === sourceLang) || SUPPORTED_LANGUAGES[0]!;
  const currentTargetLang = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang) || SUPPORTED_LANGUAGES[1]!;

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (result) {
      setInputText(result.translatedText);
      setResult(null);
    }
  };

  const handleTranslate = async (textToTranslate?: string) => {
    const text = textToTranslate ?? inputText;
    if (!text.trim()) return;

    setIsLoading(true);
    setSelectedWord(null);
    setSelectedQuizAnswer(null);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          sourceLang,
          targetLang,
          sourceLangName: `${currentSourceLang.nameAr} (${currentSourceLang.name})`,
          targetLangName: `${currentTargetLang.nameAr} (${currentTargetLang.name})`,
        }),
      });

      if (!response.ok) {
        throw new Error('فشل طلب الترجمة');
      }

      const data = await response.json();
      setResult({
        id: `trans-${Date.now()}`,
        sourceText: text.trim(),
        translatedText: data.translatedText || '',
        sourceLang,
        targetLang,
        pronunciation: data.pronunciation || '',
        wordByWord: data.wordByWord || [],
        grammarNotes: data.grammarNotes || [],
        alternatives: data.alternatives || [],
        examples: data.examples || [],
        culturalNote: data.culturalNote,
        quickQuiz: data.quickQuiz,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddWordFromBreakdown = (w: WordBreakdown) => {
    onAddToDictionary({
      word: w.word,
      translation: w.translation,
      sourceLang,
      targetLang,
      usageNotes: w.notes || `جزء من عبارة: "${result?.sourceText || ''}"`,
      partOfSpeech: w.pos || 'مفردة',
      example: result?.sourceText,
    });
    setWordAddedToast(`تمت إضافة "${w.word}" إلى قاموسك بنجاح!`);
    setTimeout(() => setWordAddedToast(null), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Top Banner & Language Selector Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100">
          {/* Source Language */}
          <div className="w-full sm:w-auto flex-1 flex items-center gap-2">
            <label htmlFor="source-lang-select" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              من اللغة:
            </label>
            <select
              id="source-lang-select"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nameAr} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            onClick={handleSwapLanguages}
            aria-label="تبديل اللغات"
            className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200/80"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* Target Language */}
          <div className="w-full sm:w-auto flex-1 flex items-center gap-2">
            <label htmlFor="target-lang-select" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              إلى اللغة:
            </label>
            <select
              id="target-lang-select"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nameAr} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Input Text Box */}
        <div className="mt-4">
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="اكتب أو الصق النص هنا لتترجمه وتتعلم قواعده ونطقه ومفرداته..."
              rows={3}
              dir={currentSourceLang.direction}
              className="w-full p-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-base resize-none text-slate-900 placeholder:text-slate-400"
            />
            {inputText && (
              <button
                onClick={() => setInputText('')}
                className="absolute left-3 top-3 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
              >
                مسح
              </button>
            )}
          </div>

          {/* Preset Prompts Pills */}
          <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar">
            <span className="text-xs font-semibold text-slate-400 shrink-0">أمثلة سريعة:</span>
            {PRESET_SAMPLE_QUERIES.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSourceLang(preset.sourceLang);
                  setTargetLang(preset.targetLang);
                  setInputText(preset.sourceText);
                  handleTranslate(preset.sourceText);
                }}
                className="text-xs whitespace-nowrap bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 px-3 py-1 rounded-full transition-colors border border-slate-200/60"
              >
                {preset.sourceText.slice(0, 32)}...
              </button>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => speakText(inputText, currentSourceLang.speechCode)}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 font-medium px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
              title="استمع للنص المدخل"
            >
              <Volume2 className="w-4 h-4" />
              <span>استمع للنص المدخل</span>
            </button>

            <button
              onClick={() => handleTranslate()}
              disabled={isLoading || !inputText.trim()}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-indigo-200 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>جاري الترجمة والتحليل التعليمي...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>ترجمة وتحليل تعليمي شامل</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Word Added Toast */}
      {wordAddedToast && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            {wordAddedToast}
          </span>
        </div>
      )}

      {/* Main Educational Translation Results */}
      {result && (
        <div className="space-y-6">
          {/* 1. Main Translated Sentence Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-2 h-full bg-gradient-to-b from-indigo-500 to-purple-600" />

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{currentTargetLang.flag}</span>
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">
                  الترجمة المعتمدة ({currentTargetLang.nameAr})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => speakText(result.translatedText, currentTargetLang.speechCode)}
                  className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                  title="استمع للنطق باللغة الهدف"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleCopy}
                  className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                  title="نسخ الترجمة"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div
              dir={currentTargetLang.direction}
              className="text-2xl font-bold text-slate-900 leading-relaxed mb-3"
            >
              {result.translatedText}
            </div>

            {/* Pronunciation Transliteration */}
            {result.pronunciation && (
              <div className="text-sm text-indigo-600 bg-indigo-50/60 p-2.5 rounded-xl flex items-center gap-2">
                <span className="font-semibold text-xs text-indigo-800">طريقة النطق الصوتي:</span>
                <span className="font-mono text-indigo-900">{result.pronunciation}</span>
              </div>
            )}

            {/* Open In Chat Button */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                هل ترغب في ممارسة هذه العبارة ومحادثة المعلم الذكي بها؟
              </span>
              <button
                onClick={() => onOpenInChat(result.translatedText, targetLang)}
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>محادثة المعلم حول هذه الجملة</span>
              </button>
            </div>
          </div>

          {/* 2. Interactive Word-by-Word Breakdown */}
          {result.wordByWord && result.wordByWord.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">التفكيك التعليمي كلمة بكلمة</h3>
                    <p className="text-xs text-slate-500">انقر على أي كلمة لمعرفة إعرابها ومعناها وحفظها لقاموسك</p>
                  </div>
                </div>
              </div>

              {/* Word Tokens Grid */}
              <div className="flex flex-wrap gap-2.5">
                {result.wordByWord.map((w, index) => {
                  const isSelected = selectedWord?.word === w.word;
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedWord(isSelected ? null : w)}
                      className={`text-right p-2.5 rounded-xl border text-sm transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/70 shadow-xs ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="font-bold text-slate-900">{w.word}</div>
                      <div className="text-xs text-indigo-600 font-medium">{w.translation}</div>
                      {w.pos && <div className="text-[10px] text-slate-400 mt-0.5">{w.pos}</div>}
                    </button>
                  );
                })}
              </div>

              {/* Selected Word Detail Drawer */}
              {selectedWord && (
                <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50/90 to-purple-50/90 border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-slate-900">{selectedWord.word}</span>
                      <span className="text-sm font-semibold text-indigo-700">← {selectedWord.translation}</span>
                      {selectedWord.pos && (
                        <span className="text-xs bg-white text-indigo-800 px-2 py-0.5 rounded-md border border-indigo-200 font-medium">
                          {selectedWord.pos}
                        </span>
                      )}
                    </div>
                    {selectedWord.notes && (
                      <p className="text-xs text-slate-600 mt-1">
                        <strong className="text-slate-800">الدور النحوي:</strong> {selectedWord.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => speakText(selectedWord.word, currentTargetLang.speechCode)}
                      className="p-2 bg-white rounded-lg text-slate-700 hover:text-indigo-600 border border-indigo-100 shadow-2xs"
                      title="نطق الكلمة"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleAddWordFromBreakdown(selectedWord)}
                      className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-2xs transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>أضف لقاموسي المخصص</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Grammar & Patterns Explanation */}
          {result.grammarNotes && result.grammarNotes.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">شرح القاعدة النحوية وتركيب الجملة</h3>
                  <p className="text-xs text-slate-500">لماذا صيغت الجملة بهذا الترتيب والتصريف؟</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.grammarNotes.map((note, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-amber-50/40 border border-amber-100">
                    <h4 className="font-bold text-amber-900 text-sm mb-1">{note.title}</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">{note.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Alternative Expressions & Real-Life Examples */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Alternatives */}
            {result.alternatives && result.alternatives.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 text-sm mb-3">صيغ وبدائل تعبيرية أخرى</h3>
                <div className="space-y-3">
                  {result.alternatives.map((alt, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-slate-900 text-sm">{alt.text}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {alt.tone}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{alt.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Context Examples */}
            {result.examples && result.examples.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 text-sm mb-3">أمثلة استخدام في الحياة اليومية</h3>
                <div className="space-y-3">
                  {result.examples.map((ex, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="font-semibold text-slate-900 text-sm">{ex.target}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{ex.source}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 5. Instant Practice Quiz */}
          {result.quickQuiz && (
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl shadow-md p-6 text-white">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">اختبر نفسك سريعاً في هذه العبارة</h3>
              </div>
              <p className="text-sm text-slate-200 mb-4">{result.quickQuiz.question}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.quickQuiz.options.map((option, idx) => {
                  const isSelected = selectedQuizAnswer === idx;
                  const isCorrect = idx === result.quickQuiz!.answerIndex;
                  let btnStyle = 'bg-white/10 hover:bg-white/20 text-white border-white/10';

                  if (selectedQuizAnswer !== null) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-600 text-white border-emerald-500 font-bold';
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-600 text-white border-rose-500';
                    } else {
                      btnStyle = 'bg-white/5 text-slate-400 border-white/5';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedQuizAnswer(idx)}
                      disabled={selectedQuizAnswer !== null}
                      className={`p-3 rounded-xl border text-sm text-right transition-colors ${btnStyle}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedQuizAnswer !== null && (
                <div className="mt-4 p-3 rounded-xl bg-white/10 text-xs text-slate-200 leading-relaxed border border-white/15">
                  <span className="font-bold text-amber-300">الشرح والتوضيح: </span>
                  {result.quickQuiz.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
