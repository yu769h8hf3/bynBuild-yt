import React, { useState } from 'react';
import {
  Search,
  Plus,
  Volume2,
  Trash2,
  Edit3,
  BookOpen,
  Sparkles,
  Tag,
  Check,
  X,
  RefreshCw,
  Layers,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data/languages.ts';
import type { DictionaryEntry } from '../types.ts';
import { filterDictionary } from '../utils/tutor-logic.ts';
import { speakText } from '../utils/speech.ts';

interface CustomDictionaryProps {
  entries: DictionaryEntry[];
  onAddEntry: (entry: Omit<DictionaryEntry, 'id' | 'createdAt'>) => void;
  onUpdateEntry: (entry: DictionaryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onAddAsFlashcard: (entry: DictionaryEntry) => void;
}

export const CustomDictionary: React.FC<CustomDictionaryProps> = ({
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onAddAsFlashcard,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sourceLangFilter, setSourceLangFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingEntry, setEditingEntry] = useState<DictionaryEntry | null>(null);

  // Form states
  const [formWord, setFormWord] = useState<string>('');
  const [formTranslation, setFormTranslation] = useState<string>('');
  const [formSourceLang, setFormSourceLang] = useState<string>('en');
  const [formTargetLang, setFormTargetLang] = useState<string>('ar');
  const [formPhonetic, setFormPhonetic] = useState<string>('');
  const [formPartOfSpeech, setFormPartOfSpeech] = useState<string>('اسم (Noun)');
  const [formUsageNotes, setFormUsageNotes] = useState<string>('');
  const [formExampleSentence, setFormExampleSentence] = useState<string>('');
  const [formExampleTranslation, setFormExampleTranslation] = useState<string>('');
  const [formTags, setFormTags] = useState<string>('');
  const [isAutoFilling, setIsAutoFilling] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter entries
  const filteredEntries = filterDictionary(entries, searchQuery, sourceLangFilter, 'all');

  const openAddModal = () => {
    setEditingEntry(null);
    setFormWord('');
    setFormTranslation('');
    setFormSourceLang('en');
    setFormTargetLang('ar');
    setFormPhonetic('');
    setFormPartOfSpeech('اسم (Noun)');
    setFormUsageNotes('');
    setFormExampleSentence('');
    setFormExampleTranslation('');
    setFormTags('');
    setIsModalOpen(true);
  };

  const openEditModal = (entry: DictionaryEntry) => {
    setEditingEntry(entry);
    setFormWord(entry.word);
    setFormTranslation(entry.translation);
    setFormSourceLang(entry.sourceLang);
    setFormTargetLang(entry.targetLang);
    setFormPhonetic(entry.phonetic || '');
    setFormPartOfSpeech(entry.partOfSpeech || 'اسم');
    setFormUsageNotes(entry.usageNotes || '');
    setFormExampleSentence(entry.exampleSentence || '');
    setFormExampleTranslation(entry.exampleTranslation || '');
    setFormTags(entry.tags?.join(', ') || '');
    setIsModalOpen(true);
  };

  const handleSmartAutoFill = async () => {
    if (!formWord.trim()) return;
    setIsAutoFilling(true);

    try {
      const sourceObj = SUPPORTED_LANGUAGES.find((l) => l.code === formSourceLang);
      const targetObj = SUPPORTED_LANGUAGES.find((l) => l.code === formTargetLang);

      const res = await fetch('/api/dictionary/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: formWord.trim(),
          sourceLangName: sourceObj?.name || formSourceLang,
          targetLangName: targetObj?.name || formTargetLang,
        }),
      });

      if (!res.ok) throw new Error('فشل جلب التفاصيل');
      const data = await res.json();

      if (data.translation) setFormTranslation(data.translation);
      if (data.phonetic) setFormPhonetic(data.phonetic);
      if (data.partOfSpeech) setFormPartOfSpeech(data.partOfSpeech);
      if (data.usageNotes) setFormUsageNotes(data.usageNotes);
      if (data.exampleSentence) setFormExampleSentence(data.exampleSentence);
      if (data.exampleTranslation) setFormExampleTranslation(data.exampleTranslation);
      if (Array.isArray(data.tags)) setFormTags(data.tags.join(', '));
    } catch (err) {
      console.error(err);
    } finally {
      setIsAutoFilling(false);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formWord.trim() || !formTranslation.trim()) return;

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingEntry) {
      onUpdateEntry({
        ...editingEntry,
        word: formWord.trim(),
        translation: formTranslation.trim(),
        sourceLang: formSourceLang,
        targetLang: formTargetLang,
        phonetic: formPhonetic.trim() || undefined,
        partOfSpeech: formPartOfSpeech.trim() || undefined,
        usageNotes: formUsageNotes.trim(),
        exampleSentence: formExampleSentence.trim() || undefined,
        exampleTranslation: formExampleTranslation.trim() || undefined,
        tags: tagsArray,
      });
      setToastMessage('تم تعديل الكلمة بنجاح!');
    } else {
      onAddEntry({
        word: formWord.trim(),
        translation: formTranslation.trim(),
        sourceLang: formSourceLang,
        targetLang: formTargetLang,
        phonetic: formPhonetic.trim() || undefined,
        partOfSpeech: formPartOfSpeech.trim() || undefined,
        usageNotes: formUsageNotes.trim(),
        exampleSentence: formExampleSentence.trim() || undefined,
        exampleTranslation: formExampleTranslation.trim() || undefined,
        tags: tagsArray,
      });
      setToastMessage('تمت إضافة الكلمة إلى القاموس بنجاح!');
    }

    setIsModalOpen(false);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFlashcardClick = (entry: DictionaryEntry) => {
    onAddAsFlashcard(entry);
    setToastMessage(`تمت إضافة "${entry.word}" لبطاقات المراجعة والتكرار!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <span>قاموسي المخصص وقاعدة مفرداتي</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            سجّل الكلمات التي تتعلمها، وترجماتها، وملاحظات استخدامها وسياقاتها لتتذكرها دائماً
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة كلمة جديدة</span>
        </button>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <label htmlFor="dict-search-input" className="sr-only">
              البحث في القاموس
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input
              id="dict-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن أي كلمة، ترجمة، ملاحظة استخدام، أو تصنيف..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-3 text-xs text-slate-400 hover:text-slate-600"
              >
                مسح
              </button>
            )}
          </div>

          {/* Language Filter */}
          <div className="w-full sm:w-auto flex items-center gap-2">
            <label htmlFor="dict-lang-filter" className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              اللغة:
            </label>
            <select
              id="dict-lang-filter"
              value={sourceLangFilter}
              onChange={(e) => setSourceLangFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
            >
              <option value="all">جميع اللغات ({entries.length})</option>
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.nameAr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Results Summary */}
        <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
          <span>
            يتم عرض {filteredEntries.length} من أصل {entries.length} كلمة محفوظة
          </span>
          {searchQuery && (
            <span className="text-indigo-600 font-semibold">
              تصفية بالبحث: "{searchQuery}"
            </span>
          )}
        </div>
      </div>

      {/* Dictionary Cards Grid */}
      {filteredEntries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => {
            const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === entry.sourceLang);
            return (
              <div
                key={entry.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-sm transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  {/* Top Word Row */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base" title={langObj?.nameAr}>
                        {langObj?.flag || '🌐'}
                      </span>
                      <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">
                        {entry.word}
                      </h3>
                      {entry.phonetic && (
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {entry.phonetic}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => speakText(entry.word, langObj?.speechCode || 'en-US')}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="استمع للنطق"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(entry)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        title="تعديل الكلمة وملاحظاتها"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteEntry(entry.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="حذف الكلمة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Translation & Part of Speech */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-bold text-sm text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                      {entry.translation}
                    </span>
                    {entry.partOfSpeech && (
                      <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {entry.partOfSpeech}
                      </span>
                    )}
                  </div>

                  {/* Usage Notes Callout */}
                  {entry.usageNotes && (
                    <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl text-xs text-slate-700 mb-3">
                      <strong className="text-amber-900 block mb-0.5 font-bold">
                        ملاحظات الاستخدام والسياق:
                      </strong>
                      <p className="leading-relaxed">{entry.usageNotes}</p>
                    </div>
                  )}

                  {/* Example Sentence */}
                  {entry.exampleSentence && (
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1 mb-3">
                      <div className="font-semibold text-slate-900">{entry.exampleSentence}</div>
                      {entry.exampleTranslation && (
                        <div className="text-slate-500 text-[11px]">
                          {entry.exampleTranslation}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {entry.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    أُضيفت {new Date(entry.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                  <button
                    onClick={() => handleFlashcardClick(entry)}
                    className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-bold hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>تدرب عليها كبطاقة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 text-base mb-1">لم يتم العثور على كلمات مطابقة</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            جرب كتابة مصطلح بحث آخر أو إضافة كلمة وملاحظات استخدام جديدة إلى قاموسك الآن.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold text-xs px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة كلمة جديدة الآن</span>
          </button>
        </div>
      )}

      {/* Add / Edit Word Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <span>{editingEntry ? 'تعديل بيانات الكلمة والملاحظات' : 'إضافة كلمة جديدة للقاموس'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              {/* Word & Language */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الكلمة أو العبارة: *
                  </label>
                  <input
                    type="text"
                    required
                    value={formWord}
                    onChange={(e) => setFormWord(e.target.value)}
                    placeholder="e.g. Resilience أو Déjà vu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    لغة الكلمة:
                  </label>
                  <select
                    value={formSourceLang}
                    onChange={(e) => setFormSourceLang(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.flag} {l.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* AI Auto-Fill button */}
              <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div className="text-xs text-indigo-950 font-medium">
                  هل تريد مساعدة Gemini في ملء الترجمة والنطق وملاحظات الاستخدام تلقائياً؟
                </div>
                <button
                  type="button"
                  onClick={handleSmartAutoFill}
                  disabled={isAutoFilling || !formWord.trim()}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-2xs transition-colors shrink-0 cursor-pointer"
                >
                  {isAutoFilling ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>جاري الملء...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>إكمال ذكي بالذكاء الاصطناعي</span>
                    </>
                  )}
                </button>
              </div>

              {/* Translation & Phonetic */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الترجمة والمعنى: *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTranslation}
                    onChange={(e) => setFormTranslation(e.target.value)}
                    placeholder="معنى الكلمة بالعربية..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    النطق الصوتي / Phonetic:
                  </label>
                  <input
                    type="text"
                    value={formPhonetic}
                    onChange={(e) => setFormPhonetic(e.target.value)}
                    placeholder="e.g. /rɪˈzɪl.jəns/"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Part of Speech & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نوع الكلمة (Part of Speech):
                  </label>
                  <input
                    type="text"
                    value={formPartOfSpeech}
                    onChange={(e) => setFormPartOfSpeech(e.target.value)}
                    placeholder="اسم / فعل / صفة / تعبير اصطلاحي..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    تصنيفات / وسوم (Tags مفصولة بفواصل):
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="e.g. أعمال, سفر, يومي, متقدم"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Usage Notes (Core user requirement!) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ملاحظات الاستخدام والسياق (Usage Notes): *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formUsageNotes}
                  onChange={(e) => setFormUsageNotes(e.target.value)}
                  placeholder="كيف يستخدم المتحدثون الأصليون هذه الكلمة؟ ما الفروق الدقيقة والمواقف المناسبة لها؟"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Example Sentence & Example Translation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    جملة تطبيقية (Example):
                  </label>
                  <input
                    type="text"
                    value={formExampleSentence}
                    onChange={(e) => setFormExampleSentence(e.target.value)}
                    placeholder="Sentence using the word..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ترجمة الجملة التطبيقية:
                  </label>
                  <input
                    type="text"
                    value={formExampleTranslation}
                    onChange={(e) => setFormExampleTranslation(e.target.value)}
                    placeholder="ترجمة الجملة..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {editingEntry ? 'حفظ التعديلات' : 'إضافة إلى القاموس'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
