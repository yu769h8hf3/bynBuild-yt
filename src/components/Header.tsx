import React from 'react';
import {
  Languages,
  BotMessageSquare,
  BookOpen,
  Sparkles,
  Layers,
  Compass,
} from 'lucide-react';

export type ActiveTab = 'translator' | 'chat' | 'dictionary' | 'flashcards' | 'scenarios';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  dictionaryCount: number;
  flashcardCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  dictionaryCount,
  flashcardCount,
}) => {
  const tabs = [
    {
      id: 'translator' as ActiveTab,
      label: 'المترجم المعلم',
      sub: 'ترجمة وشرح نحوي',
      icon: Languages,
      badge: null,
    },
    {
      id: 'chat' as ActiveTab,
      label: 'معلم Gemini الذكي',
      sub: 'محادثة وتصحيح فوري',
      icon: BotMessageSquare,
      badge: 'ذكاء اصطناعي',
    },
    {
      id: 'dictionary' as ActiveTab,
      label: 'قاموسي المخصص',
      sub: 'مفرداتي وملاحظاتي',
      icon: BookOpen,
      badge: dictionaryCount > 0 ? dictionaryCount : null,
    },
    {
      id: 'flashcards' as ActiveTab,
      label: 'بطاقات التكرار',
      sub: 'حفظ وتثبيت الكلمات',
      icon: Layers,
      badge: flashcardCount > 0 ? flashcardCount : null,
    },
    {
      id: 'scenarios' as ActiveTab,
      label: 'مواقف ومحادثات',
      sub: 'سيناريوهات واقعية',
      icon: Compass,
      badge: null,
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">تُـرجمـان</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/60">
                  Tarjuman Tutor
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                مترجم فوري يعلمك اللغات مع شرح القواعد والمحادثة الذكية
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                  aria-label={tab.label}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                  {tab.badge !== null && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                        isActive
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="md:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-100 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== null && (
                  <span className={`text-[10px] px-1 rounded-full ${isActive ? 'bg-indigo-800 text-white' : 'bg-slate-300'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
