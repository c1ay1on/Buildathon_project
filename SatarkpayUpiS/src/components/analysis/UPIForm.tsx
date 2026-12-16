import React, { useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { useAppSettings } from '../../hooks/useAppSettings';
import { getStrings } from '../../i18n';
import { validateUpiIdFormat } from '../../utils/rulesEngine';

interface UPIFormProps {
  onSubmit: (payload: {
    upi_id: string;
    amount?: string;
    note?: string;
    claimed_organisation?: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export function UPIForm({ onSubmit, isLoading }: UPIFormProps) {
  const { language } = useAppSettings();
  const t = getStrings(language).analyze;

  const [upiId, setUpiId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [claimedOrg, setClaimedOrg] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = upiId.trim();
    if (!trimmed) {
      setError(t.upiEmptyError);
      return;
    }
    if (!validateUpiIdFormat(trimmed)) {
      setError(t.upiFormatError);
      return;
    }
    if (amount.trim() && (Number.isNaN(Number(amount)) || Number(amount) <= 0)) {
      setError(t.upiAmountError);
      return;
    }
    setError(null);
    await onSubmit({
      upi_id: trimmed,
      amount: amount.trim() || undefined,
      note: note.trim() || undefined,
      claimed_organisation: claimedOrg.trim() || undefined,
    });
  };

  const loadSampleUpi = () => {
    setUpiId('refunddesk9876@ybl');
    setAmount('2500');
    setNote('Electricity disconnection hold urgent');
    setClaimedOrg('Electricity Provider');
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.upiIntro}</p>
        <button
          type="button"
          onClick={loadSampleUpi}
          className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {t.upiSampleBtn}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="upi-id-input"
            className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
          >
            {t.upiIdLabel} <span className="text-red-600">*</span>
          </label>
          <input
            id="upi-id-input"
            type="text"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder={t.upiIdPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="upi-amount-input"
            className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
          >
            {t.upiAmountLabel}
          </label>
          <input
            id="upi-amount-input"
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={t.upiAmountPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="upi-note-input"
            className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
          >
            {t.upiNoteLabel}
          </label>
          <input
            id="upi-note-input"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.upiNotePlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="upi-org-input"
            className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
          >
            {t.upiOrgLabel}
          </label>
          <input
            id="upi-org-input"
            type="text"
            value={claimedOrg}
            onChange={(e) => setClaimedOrg(e.target.value)}
            placeholder={t.upiOrgPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
          {error}
        </p>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">{t.upiDisclaimer}</p>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.upiCheckingBtn}
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              {t.upiSubmitBtn}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setUpiId('');
            setAmount('');
            setNote('');
            setClaimedOrg('');
            setError(null);
          }}
          className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {t.clearBtn}
        </button>
      </div>
    </form>
  );
}
