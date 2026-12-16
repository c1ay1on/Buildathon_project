import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Radio, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { getRiskMeta } from '../components/common/RiskMeter';
import { useAppSettings } from '../hooks/useAppSettings';
import { getLocalizedScamType, getStrings } from '../i18n';
import {
  getDashboardStats,
  getLiveDashboard,
  getRecentAnalyses,
  isConnectedBackend,
  subscribeDashboardStream,
} from '../services/api';
import { DashboardStats, LiveDashboard, RecentAnalysisItem } from '../types';

const ACTION_ROUTES = ['/analyze?tab=text', '/qr', '/analyze?tab=upi', '/verify'];
const PATTERN_PRESETS = [
  'refund-bait',
  'electricity-disconnect',
  'electricity-disconnect',
  'traffic-challan',
  'traffic-challan',
];

export function DashboardPage() {
  const { language, setLatestResult, authReady, authUser } = useAppSettings();
  const t = getStrings(language).dashboard;
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<RecentAnalysisItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [live, setLive] = useState<LiveDashboard | null>(null);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    async function load() {
      try {
        const [s, r] = await Promise.all([getDashboardStats(), getRecentAnalyses()]);
        if (active) {
          setStats(s);
          setRecent(r);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [authReady, authUser?.uid]);

  // Live dashboard over Server-Sent Events (/api/stream sends a new snapshot every 3 s).
  useEffect(() => {
    if (!isConnectedBackend) return;
    let active = true;
    const apply = (data: LiveDashboard) => {
      if (!active) return;
      setLive(data);
      setLiveUpdatedAt(new Date().toLocaleTimeString());
    };
    getLiveDashboard()
      .then((d) => {
        if (d) apply(d);
      })
      .catch(() => {
        // The KPI strip still works without the live stream.
      });
    const unsubscribe = subscribeDashboardStream(apply);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const currentTip = t.tips[tipIndex % t.tips.length] ?? t.tips[0];

  const handleOpenRecent = (item: RecentAnalysisItem) => {
    setLatestResult(item.result);
    navigate('/result');
  };

  return (
    <DashboardLayout title={t.title} subtitle={t.subtitle}>
      <div className="space-y-6">
        <DisclaimerBanner title={t.demoBannerTitle}>{t.demoBannerBody}</DisclaimerBanner>

        {/* Consolidated 4-column hairline-divided KPI strip */}
        <section aria-label={t.metricsLabel}>
          <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white xl:grid-cols-4 xl:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {[
              {
                label: t.totalAnalyses,
                value: stats?.total_analyses ?? '—',
                sub: t.totalAnalysesSub,
              },
              {
                label: t.highRiskDetections,
                value: stats?.high_risk_detections ?? '—',
                sub: t.highRiskDetectionsSub,
              },
              {
                label: t.suspiciousPatterns,
                value: stats?.suspicious_patterns_identified ?? '—',
                sub: t.suspiciousPatternsSub,
              },
              {
                label: t.communityReports,
                value: stats?.community_reports ?? '—',
                sub: t.communityReportsSub,
              },
            ].map((card) => (
              <div key={card.label} className="p-4 sm:p-5">
                <div className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                  {card.label}
                </div>
                <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#101B2D] sm:text-3xl dark:text-white">
                  {loading ? '…' : card.value}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* A. Quick Actions */}
        <section aria-label={t.quickActions}>
          <h2 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
            {t.quickActions}
          </h2>
          <div className="mt-3 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {t.actions.map((action, idx) => (
              <Link
                key={ACTION_ROUTES[idx]}
                to={ACTION_ROUTES[idx]}
                className="group flex items-center justify-between gap-3 p-4 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 sm:p-5 dark:hover:bg-slate-800/60"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-[#101B2D] group-hover:text-blue-600 sm:text-base dark:text-white dark:group-hover:text-blue-400">
                    {action.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{action.desc}</p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* Live dashboard (SSE) */}
        {isConnectedBackend && (
          <section
            aria-label="Live dashboard"
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#101B2D] dark:text-white">
                <Radio className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Live dashboard
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
                  LIVE
                </span>
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {liveUpdatedAt ? `Updated ${liveUpdatedAt}` : 'Connecting...'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Checks today', value: live?.today.checks ?? '—' },
                { label: 'High risk today', value: live?.today.high_risk ?? 0 },
                { label: 'Reports today', value: live?.today.reports ?? '—' },
                { label: 'Avg time (ms)', value: live?.today.avg_latency_ms ?? '—' },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{card.label}</div>
                  <div className="mt-1 font-display text-xl font-bold tabular-nums text-[#101B2D] dark:text-white">
                    {card.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="font-display text-sm font-bold text-[#101B2D] dark:text-white">
                New scam IDs today ({live?.new_handles_today.length ?? 0})
              </h3>
              {live && live.new_handles_today.length > 0 ? (
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                  {live.new_handles_today.slice(0, 6).map((h) => (
                    <li key={h.identifier} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span className="break-all font-mono text-xs text-[#101B2D] dark:text-slate-200">
                        {h.identifier}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {h.id_type} · {h.reports} report{h.reports === 1 ? '' : 's'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  No new reported IDs today.
                </p>
              )}
            </div>
          </section>
        )}

        {/* B. Recent Analyses & C. Recent Scam Patterns */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section
            aria-label={t.recentAnalyses}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
                  {t.recentAnalyses}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.recentAnalysesSub}</p>
              </div>
              <Link
                to="/analyze"
                className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t.newCheck}
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                {t.emptyRecent}
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {recent.slice(0, 5).map((item) => {
                  const meta = getRiskMeta(item.risk_level, language);
                  const Icon = meta.Icon;
                  const displayTitle =
                    language === 'en' ? item.title : getLocalizedScamType(item.result, language);
                  return (
                    <div
                      key={item.analysis_id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#101B2D] dark:text-white">
                          {displayTitle}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className={`inline-flex items-center gap-1 font-semibold ${meta.textColor}`}>
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            {meta.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {item.risk_score !== null ? `${item.risk_score}/100` : t.unknownScore}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenRecent(item)}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101B2D] whitespace-nowrap shrink-0 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                      >
                        {t.viewReport}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="min-w-0 space-y-6 lg:col-span-5">
            {/* C. Recent Scam Patterns */}
            <section
              aria-label={t.commonPatterns}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
                  {t.commonPatterns}
                </h2>
                <Link
                  to="/community"
                  className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {t.communityTrends}
                </Link>
              </div>
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {t.patterns.map((pattern, idx) => (
                  <div key={pattern.title} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#101B2D] dark:text-white">
                        {pattern.title}
                      </span>
                      <Link
                        to={`/analyze?sample=${PATTERN_PRESETS[idx] ?? 'electricity-disconnect'}`}
                        className="text-xs font-medium text-blue-600 whitespace-nowrap hover:underline dark:text-blue-400"
                      >
                        {t.testSample}
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {pattern.note}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* D. Safety Tip */}
            <section
              aria-label={t.safetyTipTitle}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#101B2D] dark:text-white">
                  {t.safetyTipTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setTipIndex((prev) => (prev + 1) % t.tips.length)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.nextTip}
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {currentTip}
              </p>
            </section>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
