import React from 'react';
import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import { getLocalizedFlag, getStrings } from '../../i18n';
import { Language, RedFlag, SeverityLevel } from '../../types';

interface EvidenceCardProps {
  flag: RedFlag;
  language: Language;
  index: number;
}

function getSeverityInfo(severity: SeverityLevel, language: Language) {
  const t = getStrings(language).result;
  if (severity === 'HIGH') {
    return {
      label: t.sevHigh,
      color: 'text-[#DC2626] dark:text-red-400',
      Icon: AlertOctagon,
    };
  }
  if (severity === 'MEDIUM') {
    return {
      label: t.sevMedium,
      color: 'text-[#D97706] dark:text-amber-400',
      Icon: AlertTriangle,
    };
  }
  return {
    label: t.sevLow,
    color: 'text-slate-600 dark:text-slate-300',
    Icon: Info,
  };
}

export function EvidenceCard({ flag, language, index }: EvidenceCardProps) {
  const t = getStrings(language).result;
  const sev = getSeverityInfo(flag.severity, language);
  const Icon = sev.Icon;
  const { title, explanation } = getLocalizedFlag(flag, language);

  return (
    <article className="p-5">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 shrink-0 ${sev.color}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">0{index + 1}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${sev.color}`}>{sev.label}</span>
          </div>
          <h3 className="mt-1 font-display text-base font-semibold text-[#101B2D] dark:text-white">
            {title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {explanation}
          </p>
          <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-slate-950/60">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.matchedEvidence}
            </span>
            <span className="break-words font-mono text-xs text-[#101B2D] dark:text-slate-200">
              “{flag.evidence}”
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
