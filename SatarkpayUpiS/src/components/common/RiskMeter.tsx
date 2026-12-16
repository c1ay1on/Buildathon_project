import React from 'react';
import { AlertOctagon, AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import { getStrings } from '../../i18n';
import { Language, RiskLevel } from '../../types';

interface RiskMeterProps {
  score: number | null;
  level: RiskLevel;
  language: Language;
}

export function getRiskMeta(level: RiskLevel, language: Language) {
  const t = getStrings(language).result;
  switch (level) {
    case 'HIGH':
      return {
        label: t.riskHigh,
        subtitle: t.riskHighSub,
        barColor: 'bg-[#DC2626]',
        textColor: 'text-[#DC2626] dark:text-red-400',
        surfaceClass:
          'border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/30',
        Icon: AlertOctagon,
      };
    case 'MEDIUM':
      return {
        label: t.riskMedium,
        subtitle: t.riskMediumSub,
        barColor: 'bg-[#D97706]',
        textColor: 'text-[#D97706] dark:text-amber-400',
        surfaceClass:
          'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30',
        Icon: AlertTriangle,
      };
    case 'LOW':
      return {
        label: t.riskLow,
        subtitle: t.riskLowSub,
        barColor: 'bg-[#16A34A]',
        textColor: 'text-[#16A34A] dark:text-emerald-400',
        surfaceClass:
          'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/30',
        Icon: ShieldAlert,
      };
    default:
      return {
        label: t.riskUnknown,
        subtitle: t.riskUnknownSub,
        barColor: 'bg-slate-400',
        textColor: 'text-slate-600 dark:text-slate-300',
        surfaceClass:
          'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60',
        Icon: HelpCircle,
      };
  }
}

export function RiskMeter({ score, level, language }: RiskMeterProps) {
  const t = getStrings(language).result;
  const meta = getRiskMeta(level, language);
  const Icon = meta.Icon;
  const pct = score === null ? 0 : Math.min(100, Math.max(0, score));

  return (
    <div className={`rounded-xl border p-5 ${meta.surfaceClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 shrink-0 ${meta.textColor}`}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className={`font-display text-lg font-bold ${meta.textColor}`}>
              {meta.label}
            </p>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.riskScoreLabel}
          </div>
          <div className={`font-mono text-3xl font-bold tabular-nums ${meta.textColor}`}>
            {score === null ? '—' : `${score}`}
            <span className="text-base font-medium text-slate-500 dark:text-slate-400">
              {score === null ? '' : '/100'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={score ?? 0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Heuristic risk score"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span>0 · {t.scaleLow}</span>
          <span>30 · {t.scaleMedium}</span>
          <span>70–100 · {t.scaleHigh}</span>
        </div>
      </div>
    </div>
  );
}
