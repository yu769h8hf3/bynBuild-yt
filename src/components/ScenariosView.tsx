import React from 'react';
import {
  Compass,
  Plane,
  Utensils,
  Briefcase,
  Building2,
  MapPin,
  Coffee,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../data/scenarios.ts';
import type { Scenario } from '../types.ts';

interface ScenariosViewProps {
  onSelectScenario: (scenario: Scenario) => void;
}

export const ScenariosView: React.FC<ScenariosViewProps> = ({ onSelectScenario }) => {
  const getScenarioIcon = (iconName: string) => {
    switch (iconName) {
      case 'Plane':
        return <Plane className="w-5 h-5 text-sky-600" />;
      case 'Utensils':
        return <Utensils className="w-5 h-5 text-amber-600" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5 text-indigo-600" />;
      case 'Building2':
        return <Building2 className="w-5 h-5 text-emerald-600" />;
      case 'MapPin':
        return <MapPin className="w-5 h-5 text-rose-600" />;
      case 'Coffee':
        return <Coffee className="w-5 h-5 text-orange-600" />;
      default:
        return <Compass className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Compass className="w-6 h-6 text-indigo-600" />
          <span>مواقف وسيناريوهات محاكاة واقعية</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          اختر أي موقف واقعي لتبدأ تدريباً حياً وممتعاً مع معلم Gemini الذكي في حوار واقعي
        </p>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ROLEPLAY_SCENARIOS.map((scenario) => (
          <div
            key={scenario.id}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                  {getScenarioIcon(scenario.icon)}
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {scenario.level}
                </span>
              </div>

              <h3 className="font-bold text-base text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                {scenario.titleAr}
              </h3>
              <p className="text-xs font-medium text-slate-400 mb-2">
                {scenario.titleEn}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {scenario.description}
              </p>

              {/* Suggested starter preview */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 mb-4">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">
                  بداية الحوار المقترحة:
                </span>
                <p className="italic text-slate-800 line-clamp-2">
                  "{scenario.starterPrompt}"
                </p>
              </div>
            </div>

            <button
              onClick={() => onSelectScenario(scenario)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>بدء المحادثة في هذا الموقف</span>
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
