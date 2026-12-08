import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Volume2,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Bot,
  User,
  GraduationCap,
  MessageCircleHeart,
  CheckCheck,
  Languages,
} from 'lucide-react';
import { TUTOR_PERSONAS } from '../data/scenarios.ts';
import { SUPPORTED_LANGUAGES } from '../data/languages.ts';
import type { ChatMessage, TutorPersona } from '../types.ts';
import { speakText } from '../utils/speech.ts';

interface GeminiChatTutorProps {
  initialPrompt?: string;
  initialTargetLang?: string;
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
}

export const GeminiChatTutor: React.FC<GeminiChatTutorProps> = ({
  initialPrompt,
  initialTargetLang,
  onAddToDictionary,
}) => {
  const [selectedPersona, setSelectedPersona] = useState<TutorPersona['id']>('patient-tutor');
  const [targetLang, setTargetLang] = useState<string>(initialTargetLang || 'en');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content:
        'مرحباً بك! أنا معلمك الذكي المدعوم بنموذج Gemini 3.8 Flash. يسعدني أن أتحاور معك، وأصحح لك أي أخطاء في القواعد، وأشرح لك المفردات الجديدة. عن ماذا تحب أن نتحدث اليوم؟',
      timestamp: Date.now(),
      vocabList: [
        { word: 'Welcome', meaning: 'أهلاً وسهلاً', phonetic: '/ˈwel.kəm/' },
        { word: 'Practice', meaning: 'ممارسة / تمرين', phonetic: '/ˈpræk.tɪs/' },
      ],
    },
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addedVocabFeedback, setAddedVocabFeedback] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentTargetLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === targetLang) || SUPPORTED_LANGUAGES[1]!;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend ?? inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          personaId: selectedPersona,
          targetLangName: `${currentTargetLang.nameAr} (${currentTargetLang.name})`,
          nativeLangName: 'العربية (Arabic)',
        }),
      });

      if (!response.ok) {
        throw new Error('فشل التواصل مع المعلم الذكي');
      }

      const data = await response.json();
      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: data.reply || 'رائع! واصل المحادثة معي.',
        timestamp: Date.now(),
        correction: data.correction || undefined,
        vocabList: data.vocabList || [],
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        content: 'عذراً، حدث انقطاع مؤقت. يرجى إعادة إرسال رسالتك وسأكون معك فوراً!',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddVocab = (v: { word: string; meaning: string; phonetic?: string }) => {
    onAddToDictionary({
      word: v.word,
      translation: v.meaning,
      sourceLang: targetLang,
      targetLang: 'ar',
      phonetic: v.phonetic,
      usageNotes: 'تمت إضافتها من محادثة معلم اللغات Gemini الذكي',
    });
    setAddedVocabFeedback(`تمت إضافة "${v.word}" إلى قاموسك!`);
    setTimeout(() => setAddedVocabFeedback(null), 3000);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'model',
        content: `تم بدء محادثة جديدة مع ${
          TUTOR_PERSONAS.find((p) => p.id === selectedPersona)?.nameAr || 'المعلم الذكي'
        }. اكتب أول جملة لنبدأ التدريب باللغة ${currentTargetLang.nameAr}!`,
        timestamp: Date.now(),
      },
    ]);
  };

  const getPersonaIcon = (id: string) => {
    switch (id) {
      case 'patient-tutor':
        return <GraduationCap className="w-4 h-4" />;
      case 'dialogue-partner':
        return <MessageCircleHeart className="w-4 h-4" />;
      case 'grammar-coach':
        return <CheckCheck className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Top Controls: Persona Selector & Language */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Persona selector tabs */}
          <div className="w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            <span className="text-xs font-bold text-slate-500 shrink-0">شخصية المعلم:</span>
            {TUTOR_PERSONAS.map((persona) => {
              const isSelected = selectedPersona === persona.id;
              return (
                <button
                  key={persona.id}
                  onClick={() => setSelectedPersona(persona.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {getPersonaIcon(persona.id)}
                  <span>{persona.nameAr}</span>
                </button>
              );
            })}
          </div>

          {/* Target Language selector & Clear chat */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            <div className="flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-indigo-600" />
              <label htmlFor="tutor-lang-select" className="sr-only">
                لغة المحادثة المستهدفة
              </label>
              <select
                id="tutor-lang-select"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-1.5 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.nameAr}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleClearHistory}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
              title="مسح المحادثة وبدء جلسة جديدة"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">محادثة جديدة</span>
            </button>
          </div>
        </div>

        {/* Persona active hint */}
        <div className="mt-2 text-xs text-slate-500 border-t border-slate-100 pt-2">
          {TUTOR_PERSONAS.find((p) => p.id === selectedPersona)?.description}
        </div>
      </div>

      {/* Added vocab notification toast */}
      {addedVocabFeedback && (
        <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{addedVocabFeedback}</span>
        </div>
      )}

      {/* Chat Messages Scrollable Thread */}
      <div className="bg-slate-100/70 border border-slate-200 rounded-2xl h-[520px] flex flex-col overflow-hidden shadow-xs">
        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-slate-800 text-white'
                      : 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-xs'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble & Content */}
                <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                  {/* Bubble */}
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed shadow-2xs ${
                      isUser
                        ? 'bg-indigo-600 text-white rounded-tl-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tr-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {/* Speech audio button for model reply */}
                    {!isUser && (
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                        <button
                          onClick={() => speakText(msg.content, currentTargetLang.speechCode)}
                          className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold"
                          title="استمع للنطق الصوتي"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>نطق صوتي</span>
                        </button>
                        <span>Gemini 3.8 Flash</span>
                      </div>
                    )}
                  </div>

                  {/* Grammar Correction Box (if any) */}
                  {msg.correction && (
                    <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>ملاحظة تصحيحية للممارسة:</span>
                      </div>
                      <div className="text-slate-700">
                        <span className="line-through text-slate-400 font-mono">
                          {msg.correction.original}
                        </span>{' '}
                        →{' '}
                        <span className="text-emerald-700 font-bold font-mono">
                          {msg.correction.corrected}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        {msg.correction.explanation}
                      </p>
                    </div>
                  )}

                  {/* Vocabulary Extracted Pills */}
                  {msg.vocabList && msg.vocabList.length > 0 && (
                    <div className="p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-1.5">
                      <div className="text-[11px] font-bold text-indigo-900">
                        مفردات بارزة من المحادثة:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.vocabList.map((v, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 text-xs shadow-2xs"
                          >
                            <span className="font-bold text-slate-800">{v.word}</span>
                            <span className="text-slate-400 text-[10px]">({v.meaning})</span>
                            <button
                              onClick={() => handleAddVocab(v)}
                              className="text-indigo-600 hover:text-indigo-800 p-0.5 rounded-sm hover:bg-indigo-50"
                              title="أضف إلى قاموسي المخصص"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tr-xs text-xs text-slate-500 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>المعلم الذكي يفكر ويكتب الرد والتصحيحات...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Starters */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-slate-400 shrink-0">اقتراحات:</span>
          {[
            'كيف أقول: أود أن أطلب قهوة بالحليب من فضلك؟',
            'هل يمكنك تصحيح هذه الجملة: I go to university yesterday?',
            'دعنا نمارس محادثة قصيرة في المطار',
            'ما الفرق بين make و do؟',
          ].map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="text-xs whitespace-nowrap bg-white hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 px-3 py-1 rounded-full border border-slate-200 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`اكتب رسالتك باللغة ${currentTargetLang.nameAr} أو العربية لتتعلم وتتحاور...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
            aria-label="إرسال الرسالة"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
