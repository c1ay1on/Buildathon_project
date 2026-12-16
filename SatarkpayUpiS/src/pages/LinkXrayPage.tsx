import React, { useState } from 'react';
import { Link2, Loader2, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useAppSettings } from '../hooks/useAppSettings';
import { isConnectedBackend, xrayLink } from '../services/api';
import { LinkXrayResult } from '../types';

export function LinkXrayPage() {
  const { language } = useAppSettings();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LinkXrayResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Enter a link first.');
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await xrayLink(url.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check this link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Link X-ray" subtitle="Follow a short link and see where it really goes">
      <div className="mx-auto max-w-4xl space-y-6">
        <DisclaimerBanner>
          Link X-ray follows redirects on the server and checks the final address. It does not open the page in your browser.
        </DisclaimerBanner>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <label htmlFor="xray-url" className="block text-sm font-medium text-[#101B2D] dark:text-slate-200">
            Link to check
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="xray-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://bit.ly/example"
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !isConnectedBackend}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Link2 className="h-4 w-4" aria-hidden="true" />
              )}
              Check link
            </button>
          </div>
          {!isConnectedBackend && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              Link X-ray needs the backend connection.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-[#DC2626] dark:text-red-400">
              {error}
            </p>
          )}
        </form>

        {result && (
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Final address</p>
              <p className="mt-1 break-all font-mono text-sm text-[#101B2D] dark:text-white">
                {result.final_host || result.final_url}
              </p>
              <p className="mt-1 break-all text-xs text-slate-500 dark:text-slate-400">{result.final_url}</p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span>Redirects: {result.redirects}</span>
              <span>HTTP status: {result.http_status ?? '—'}</span>
              {result.error && <span>Could not reach the server: {result.error}</span>}
            </div>

            {result.red_flags.length > 0 ? (
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#DC2626] dark:text-red-400">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  Red flags ({result.red_flags.length})
                </h3>
                <ul className="mt-2 space-y-2">
                  {result.red_flags.map((flag) => (
                    <li
                      key={flag.id}
                      className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#101B2D] dark:border-red-900/60 dark:bg-red-950/30 dark:text-slate-100"
                    >
                      {language === 'hi' && flag.hi ? flag.hi : flag.en}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#16A34A] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400">
                No link red flags found. This does not prove the site is safe.
              </p>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
