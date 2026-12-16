import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Search, ShieldCheck, X } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { getTrustedSources } from '../services/api';
import { SafePayCategory, TrustedSource } from '../types';

const CATEGORY_VALUES: Array<SafePayCategory | 'all'> = [
  'all',
  'traffic_challan',
  'electricity_provider',
  'banking',
  'government_services',
  'delivery_services',
];

export function SafePayPage() {
  const { language } = useAppSettings();
  const t = getStrings(language).safepay;

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as SafePayCategory | 'all') || 'all';

  const [category, setCategory] = useState<SafePayCategory | 'all'>(
    CATEGORY_VALUES.includes(initialCat) ? initialCat : 'all'
  );
  const [query, setQuery] = useState('');
  const [sources, setSources] = useState<TrustedSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState<TrustedSource | null>(null);

  const loadSources = async (cat: SafePayCategory | 'all', q: string) => {
    setLoading(true);
    try {
      const data = await getTrustedSources(cat, q);
      setSources(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSources(category, query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadSources(category, query);
  };

  const handleCategoryChange = (val: SafePayCategory | 'all') => {
    setCategory(val);
    if (val === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', val);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <DashboardLayout title={t.pageTitle} subtitle={t.pageSubtitle}>
      <div className="space-y-6">
        <DisclaimerBanner title={t.bannerTitle}>{t.bannerBody}</DisclaimerBanner>

        {/* Search and Category Controls */}
        <form
          onSubmit={handleSearchSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label
                htmlFor="safepay-search"
                className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
              >
                {t.searchLabel}
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="safepay-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="safepay-category"
                className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
              >
                {t.categoryLabel}
              </label>
              <select
                id="safepay-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as SafePayCategory | 'all')}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {CATEGORY_VALUES.map((val) => (
                  <option key={val} value={val}>
                    {t.categories[val]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {t.searchBtn}
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : sources.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="font-display text-base font-semibold text-[#101B2D] dark:text-white">
              {t.noResultsTitle}
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {t.noResultsBody}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
                loadSources('all', '');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sources.map((src) => (
              <article
                key={src.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.categories[src.category] ?? src.category_label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#16A34A] dark:text-emerald-400">
                      {t.curatedEntry}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.reviewedPrefix} {src.last_reviewed_at}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-[#101B2D] dark:text-white">
                    {src.display_name}
                  </h2>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {src.organisation}
                  </p>

                  <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-950/60">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.officialDomain}
                    </div>
                    <div className="mt-0.5 break-all font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                      {src.official_domain}
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {src.notes}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {src.verification_source}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(src)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#101B2D] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                  >
                    {t.openWebsite}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="safepay-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h3
                  id="safepay-dialog-title"
                  className="font-display text-lg font-bold text-[#101B2D] dark:text-white"
                >
                  {t.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                aria-label={t.cancel}
                onClick={() => setConfirmTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {t.modalBodyBefore}{' '}
              <span className="font-semibold text-[#101B2D] dark:text-white">
                {confirmTarget.organisation}
              </span>
              . {t.modalBodyAfter}
            </p>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-sm font-semibold text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-blue-400">
              {confirmTarget.destination_url}
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t.modalReminder}</p>

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="min-h-[40px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {t.cancel}
              </button>
              <a
                href={confirmTarget.destination_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setConfirmTarget(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {t.continueTo} {confirmTarget.official_domain}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
