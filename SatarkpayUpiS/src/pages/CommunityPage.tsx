import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Send, Users } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { getCommunityStats, submitCommunityReport } from '../services/api';
import { CommunityStats, ReportCategory, ReportStatus } from '../types';

const REPORT_CATEGORIES: ReportCategory[] = [
  'Fake Refund',
  'Electricity Bill Scam',
  'Traffic Challan Scam',
  'Bank / KYC Impersonation',
  'Fake Delivery / Parcel',
  'Suspicious QR Payment',
  'Other',
];

export function CommunityPage() {
  const { language } = useAppSettings();
  const t = getStrings(language).community;

  const [searchParams] = useSearchParams();
  const initialPattern = searchParams.get('pattern') || '';

  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState<ReportCategory>('Fake Refund');
  const [upiId, setUpiId] = useState('');
  const [phone, setPhone] = useState('');
  const [domain, setDomain] = useState('');
  const [pattern, setPattern] = useState(initialPattern);
  const [context, setContext] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const formatStatusLabel = (status: ReportStatus): { text: string; className: string } => {
    switch (status) {
      case 'confirmed_pattern':
        return {
          text: t.statusConfirmed,
          className: 'text-[#16A34A] dark:text-emerald-400',
        };
      case 'under_review':
        return {
          text: t.statusUnderReview,
          className: 'text-[#D97706] dark:text-amber-400',
        };
      case 'rejected':
        return {
          text: t.statusRejected,
          className: 'text-slate-500 dark:text-slate-400',
        };
      default:
        return {
          text: t.statusUnverified,
          className: 'text-slate-600 dark:text-slate-300',
        };
    }
  };

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await getCommunityStats();
      setStats(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    if (!pattern.trim() || pattern.trim().length < 8) {
      setFormError(t.errPattern);
      return;
    }
    if (!consent) {
      setFormError(t.errConsent);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await submitCommunityReport({
        category,
        suspicious_upi_id: upiId.trim() || undefined,
        suspicious_phone: phone.trim() || undefined,
        suspicious_domain: domain.trim() || undefined,
        message_pattern: pattern.trim(),
        additional_context: context.trim() || undefined,
        consent_to_share: consent,
      });
      setUpiId('');
      setPhone('');
      setDomain('');
      setPattern('');
      setContext('');
      setConsent(false);
      setSuccessMsg(t.successMsg);
      await loadStats();
    } catch {
      setFormError(t.errSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const maxTrend = Math.max(1, ...(stats?.trend_series.map((d) => d.count) ?? [1]));

  return (
    <DashboardLayout title={t.pageTitle} subtitle={t.pageSubtitle}>
      <div className="space-y-6">
        <DisclaimerBanner title={t.bannerTitle}>{t.bannerBody}</DisclaimerBanner>

        {/* Top Aggregate Stat Strip */}
        <div className="grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          <div className="p-5">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.totalReports}
            </div>
            <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#101B2D] dark:text-white">
              {loading ? '…' : stats?.total_reports ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.totalReportsSub}
            </div>
          </div>

          <div className="p-5">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.unverifiedCount}
            </div>
            <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#D97706] dark:text-amber-400">
              {loading ? '…' : stats?.unverified_count ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.unverifiedCountSub}
            </div>
          </div>

          <div className="p-5">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.reviewedPatterns}
            </div>
            <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#16A34A] dark:text-emerald-400">
              {loading ? '…' : stats?.reviewed_count ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.reviewedPatternsSub}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Report Submission Form */}
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              {t.formTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.formSub}</p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="report-category"
                  className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                >
                  {t.categoryLabel} <span className="text-red-600">*</span>
                </label>
                <select
                  id="report-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categoryNames[cat] ?? cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-upi"
                  className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                >
                  {t.upiLabel}
                </label>
                <input
                  id="report-upi"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder={t.upiPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="report-phone"
                    className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                  >
                    {t.phoneLabel}
                  </label>
                  <input
                    id="report-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-domain"
                    className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                  >
                    {t.domainLabel}
                  </label>
                  <input
                    id="report-domain"
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder={t.domainPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="report-pattern"
                  className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                >
                  {t.patternLabel} <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="report-pattern"
                  rows={3}
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  placeholder={t.patternPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="report-context"
                  className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
                >
                  {t.contextLabel}
                </label>
                <input
                  id="report-context"
                  type="text"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder={t.contextPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>{t.consentLabel}</span>
              </label>

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                  {formError}
                </p>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-[#16A34A] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t.submittingBtn}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {t.submitBtn}
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Right: Trends & Table */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                  {t.commonCategories}
                </h3>
                <div className="mt-4 space-y-3">
                  {(stats?.category_breakdown ?? []).slice(0, 5).map((item) => (
                    <div key={item.category}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[#101B2D] dark:text-slate-200">
                          {t.categoryNames[item.category] ?? item.category}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {item.count} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                  {t.weeklyVolume}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.weeklyVolumeSub}</p>
                <div className="mt-6 flex h-36 items-end justify-between gap-2">
                  {(stats?.trend_series ?? []).map((bar) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {bar.count}
                      </span>
                      <div className="flex h-24 w-full items-end rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                        <div
                          className="w-full rounded-md bg-blue-600 transition-all"
                          style={{ height: `${Math.max(12, (bar.count / maxTrend) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                    {t.recentReportsTitle}
                  </h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t.allegationsNote}
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="pb-2.5 pr-4 font-medium">{t.colCategoryPattern}</th>
                      <th className="pb-2.5 pr-4 font-medium">{t.colIndicator}</th>
                      <th className="pb-2.5 pr-4 font-medium">{t.colStatus}</th>
                      <th className="pb-2.5 text-right font-medium">{t.colReports}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(stats?.recent_reports ?? []).map((rep) => {
                      const st = formatStatusLabel(rep.status);
                      return (
                        <tr key={rep.id}>
                          <td className="py-3 pr-4 align-top">
                            <div className="font-semibold text-[#101B2D] dark:text-white">
                              {t.categoryNames[rep.category] ?? rep.category}
                            </div>
                            <p className="mt-0.5 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                              {rep.message_pattern}
                            </p>
                          </td>
                          <td className="py-3 pr-4 align-top font-mono text-xs text-slate-700 dark:text-slate-300">
                            {rep.indicator_summary}
                          </td>
                          <td className={`py-3 pr-4 align-top text-xs font-semibold ${st.className}`}>
                            {st.text}
                          </td>
                          <td className="py-3 text-right align-top font-mono text-sm font-semibold tabular-nums text-[#101B2D] dark:text-white">
                            {rep.report_count}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
