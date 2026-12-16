import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../../i18n';
import { Language } from '../../types';

interface LanguageToggleProps {
  language: Language;
  onChange: (lang: Language) => void;
  size?: 'sm' | 'md';
}

export function LanguageToggle({ language, onChange, size = 'sm' }: LanguageToggleProps) {
  if (size === 'sm') {
    return (
      <div className="relative inline-flex items-center">
        <Globe
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
        <select
          aria-label="Select language"
          value={language}
          onChange={(e) => onChange(e.target.value as Language)}
          className="min-h-[34px] max-w-[108px] cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1 pl-7 pr-6 text-xs font-medium text-[#101B2D] transition-colors hover:bg-slate-50 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.nativeLabel}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 text-[10px] text-slate-500 dark:text-slate-400"
        >
          ▾
        </span>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language selection"
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
    >
      {LANGUAGE_OPTIONS.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => onChange(opt.code)}
          aria-pressed={language === opt.code}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            language === opt.code
              ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
              : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          {opt.nativeLabel}
        </button>
      ))}
    </div>
  );
}
