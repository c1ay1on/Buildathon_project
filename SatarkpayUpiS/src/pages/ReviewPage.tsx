import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { getReviewQueue, isConnectedBackend, resolveReview } from '../services/api';
import { ReviewItem } from '../types';

function formatDate(ts: number): string {
  try {
    return new Date(ts * 1000).toLocaleString();
  } catch {
    return '—';
  }
}

export function ReviewPage() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    if (!isConnectedBackend) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setItems(await getReviewQueue());
    } catch {
      setError('Could not load the review queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleResolve = async (id: number, status: 'confirmed_safe' | 'confirmed_scam') => {
    setBusyId(id);
    setError(null);
    setMessage(null);
    try {
      await resolveReview(id, status);
      setMessage(
        status === 'confirmed_safe'
          ? 'Marked as confirmed safe. Its IDs are now on the safe list.'
          : 'Marked as confirmed scam. Its IDs were added to community reports.'
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update this item.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout title="Review queue" subtitle="Check 'This is wrong' reports and teach the app">
      <div className="mx-auto max-w-4xl space-y-6">
        <DisclaimerBanner>
          Items here come from the "This is wrong" button on the result page. Confirming safe adds the IDs to a safe list. Confirming scam adds them to community reports.
        </DisclaimerBanner>

        {message && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-[#16A34A] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
            {error}
          </p>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              Open reports ({items.length})
            </h2>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </button>
          </div>

          {!isConnectedBackend ? (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              The review queue needs the backend connection.
            </p>
          ) : loading ? (
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading review queue...
            </p>
          ) : items.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No open reports. Use "This is wrong" on a result page to send one here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-[#101B2D] dark:text-white">
                      <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      Analysis #{item.analysis_id} · {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.scam_type ?? 'unknown type'} · score {item.score ?? '—'} · {formatDate(item.created_at)}
                    </p>
                    {item.comment && (
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">"{item.comment}"</p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleResolve(item.id, 'confirmed_safe')}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#16A34A] hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-900/60 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      Confirmed safe
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleResolve(item.id, 'confirmed_scam')}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50 disabled:opacity-60 dark:border-red-900/60 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      Confirmed scam
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
