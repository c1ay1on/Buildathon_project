import React from 'react';
import { Info } from 'lucide-react';

interface DisclaimerBannerProps {
  title?: string;
  children: React.ReactNode;
}

export function DisclaimerBanner({ title, children }: DisclaimerBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      <div className="leading-relaxed">
        {title && (
          <span className="font-semibold text-[#101B2D] dark:text-white">{title}: </span>
        )}
        {children}
      </div>
    </div>
  );
}
