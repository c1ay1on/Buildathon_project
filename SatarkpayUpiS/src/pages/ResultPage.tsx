import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  Flag,
  Loader2,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ThumbsDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { RiskMeter } from '../components/common/RiskMeter';
import { EvidenceCard } from '../components/analysis/EvidenceCard';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useAppSettings } from '../hooks/useAppSettings';
import {
  getLocalizedFlag,
  getLocalizedScamType,
  getStrings,
  pickLocalized,
} from '../i18n';
import { getGuardianAlert, isConnectedBackend, sendFeedback } from '../services/api';
import { canSpeak, speakText, stopSpeaking } from '../utils/speech';
import { GuardianAlertResult } from '../types';

export function ResultPage() {
  const { language, latestResult, setLatestResult, profile } = useAppSettings();
  const t = getStrings(language).result;
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [showGuardian, setShowGuardian] = useState(false);
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianBusy, setGuardianBusy] = useState(false);
  const [guardianError, setGuardianError] = useState<string | null>(null);
  const [guardianResult, setGuardianResult] = useState<GuardianAlertResult | null>(null);
  const [speakError, setSpeakError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  if (!latestResult) {
    return (
      <DashboardLayout title={t.pageTitle} subtitle={t.noReportSubtitle}>
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
            {t.noReportTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t.noReportBody}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/analyze"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {t.analyseBtn}
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {t.returnDashboard}
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const scamTitle = getLocalizedScamType(latestResult, language);
  const explanationText = pickLocalized(latestResult.explanation, language);
  const actionText = pickLocalized(latestResult.recommended_action, language);
  const disclaimerText = pickLocalized(latestResult.disclaimer, language);

  const handleSpeakToggle = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const spoken = `${actionText}. ${explanationText}`;
    const ok = speakText(spoken, language);
    if (!ok) {
      setSpeakError('Read aloud is not supported in this browser.');
      return;
    }
    setSpeakError(null);
    setIsSpeaking(true);
    window.setTimeout(() => setIsSpeaking(false), Math.min(60000, spoken.length * 90));
  };

  const handleThisIsWrong = async () => {
    const id = Number(latestResult.analysis_id);
    if (!Number.isFinite(id)) return;
    setFeedbackBusy(true);
    setFeedbackError(null);
    try {
      await sendFeedback(id, 'false_positive');
      setFeedbackSent(true);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not send feedback.');
    } finally {
      setFeedbackBusy(false);
    }
  };

  const handleGuardianSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = guardianPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setGuardianError('Enter a 10-digit mobile number.');
      return;
    }
    setGuardianError(null);
    setGuardianResult(null);
    setGuardianBusy(true);
    try {
      const data = await getGuardianAlert({
        guardianPhone: digits,
        userName: profile.name !== 'Guest User' ? profile.name : '',
        riskScore: Math.round(latestResult.risk_score ?? 0),
        scamType: scamTitle,
        action: actionText,
        snippet: latestResult.input_preview ?? latestResult.extracted_text ?? '',
      });
      setGuardianResult(data);
    } catch (err) {
      setGuardianError(err instanceof Error ? err.message : 'Could not make the alert.');
    } finally {
      setGuardianBusy(false);
    }
  };

  const handleCopyReport = async () => {
    const summary = [
      `SatarkPay — ${t.pageTitle}`,
      `${t.riskScoreLabel}: ${latestResult.risk_score !== null ? `${latestResult.risk_score}/100` : '—'}`,
      `${t.categoryLabel}: ${scamTitle}`,
      `${t.redFlagsHeading} (${latestResult.red_flags.length}):`,
      ...latestResult.red_flags.map((f, i) => {
        const localized = getLocalizedFlag(f, language);
        return `  ${i + 1}. ${localized.title} — "${f.evidence}"`;
      }),
      `${t.recommendedActionTitle}: ${actionText}`,
      `${disclaimerText}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleAnalyzeAnother = () => {
    setLatestResult(null);
    navigate('/analyze');
  };

  const handleReportPattern = () => {
    const params = new URLSearchParams();
    if (latestResult.input_preview) {
      params.set('pattern', latestResult.input_preview);
    }
    navigate(`/community?${params.toString()}`);
  };

  return (
    <DashboardLayout
      title={t.pageTitle}
      subtitle={latestResult.is_demo_result ? t.demoSubtitle : t.liveSubtitle}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top utility row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/analyze"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.backToCheck}
          </Link>
        </div>

        {/* Result Header + Risk Score */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {latestResult.is_demo_result ? t.demoCategoryLabel : t.categoryLabel}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#101B2D] dark:text-white">
                {scamTitle}
              </h2>
            </div>
          </div>

          <RiskMeter
            score={latestResult.risk_score}
            level={latestResult.risk_level}
            language={language}
          />
        </section>

        {/* Recommended Action Card */}
        <section
          aria-label={t.recommendedActionTitle}
          className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5 sm:p-6 dark:border-blue-900/60 dark:bg-[#101B2D]"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-6 w-6 shrink-0 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
            <div className="flex-1">
              <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                {t.recommendedActionTitle}
              </h3>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#101B2D] sm:text-base dark:text-slate-100">
                {actionText}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to={
                    latestResult.suggested_safepay_category
                      ? `/verify?category=${latestResult.suggested_safepay_category}`
                      : '/verify'
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  {t.verifyInSafePay}
                </Link>

                {canSpeak() && (
                  <button
                    type="button"
                    onClick={handleSpeakToggle}
                    aria-pressed={isSpeaking}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 dark:border-blue-900/60 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isSpeaking ? 'Stop reading' : 'Read aloud'}
                  </button>
                )}
              </div>
              {speakError && (
                <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">{speakError}</p>
              )}
            </div>
          </div>
        </section>

        {/* Explanation */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
            {t.whySuspicious}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {explanationText}
          </p>
        </section>

        {/* Text read by OCR from the uploaded screenshot */}
        {latestResult.input_type === 'image' && latestResult.extracted_text && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              Text read from screenshot (OCR)
            </h3>
            <p className="mt-2.5 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-200">
              {latestResult.extracted_text}
            </p>
          </section>
        )}

        {/* Score breakdown */}
        {latestResult.score_breakdown &&
          (latestResult.score_breakdown.rules != null || latestResult.score_breakdown.model != null) && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
                Score breakdown
              </h3>
              <div className="mt-4 space-y-4">
                {latestResult.score_breakdown.rules != null && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                      <span>Rule signals</span>
                      <span className="font-mono tabular-nums">
                        {Math.round(latestResult.score_breakdown.rules)}/100
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${Math.max(0, Math.min(100, Math.round(latestResult.score_breakdown.rules)))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {latestResult.score_breakdown.model != null && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                      <span>Machine learning vote</span>
                      <span className="font-mono tabular-nums">
                        {Math.round(latestResult.score_breakdown.model)}/100
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${Math.max(0, Math.min(100, Math.round(latestResult.score_breakdown.model)))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
              {latestResult.score_breakdown.blend && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {latestResult.score_breakdown.blend}
                </p>
              )}
            </section>
          )}

        {/* Family guardian alert */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#101B2D] dark:text-white">
                <PhoneCall className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                Family guardian alert
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Send a ready-made WhatsApp or SMS alert to a family member.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuardian((prev) => !prev)}
              aria-expanded={showGuardian}
              disabled={!isConnectedBackend}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
            >
              {showGuardian ? 'Hide' : 'Alert family guardian'}
            </button>
          </div>

          {showGuardian && (
            <form onSubmit={handleGuardianSubmit} className="mt-4 space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="guardian-phone" className="sr-only">
                  Guardian mobile number
                </label>
                <input
                  id="guardian-phone"
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => {
                    setGuardianPhone(e.target.value);
                    if (guardianError) setGuardianError(null);
                  }}
                  placeholder="Guardian mobile number (10 digits)"
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={guardianBusy}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {guardianBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Make alert
                </button>
              </div>
              {guardianError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                  {guardianError}
                </p>
              )}
              {guardianResult && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-950/50">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {guardianResult.message}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={guardianResult.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Open WhatsApp
                    </a>
                    <a
                      href={guardianResult.sms_url}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                    >
                      Open SMS
                    </a>
                  </div>
                </div>
              )}
            </form>
          )}
        </section>

        {/* Red Flags Detected */}
        <section aria-label={t.redFlagsHeading} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              {t.redFlagsHeading} ({latestResult.red_flags.length})
            </h3>
          </div>

          {latestResult.red_flags.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {t.noFlagsText}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {latestResult.red_flags.map((flag, idx) => (
                <EvidenceCard
                  key={flag.rule_id}
                  flag={flag}
                  language={language}
                  index={idx}
                />
              ))}
            </div>
          )}
        </section>

        {/* Additional Actions */}
        <section className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={handleAnalyzeAnother}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#101B2D] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.analyseAnother}
          </button>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                {t.reportCopied}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {t.copyReport}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReportPattern}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            {t.reportPattern}
          </button>

          <button
            type="button"
            onClick={handleThisIsWrong}
            disabled={feedbackBusy || feedbackSent || !isConnectedBackend}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <ThumbsDown className="h-4 w-4" aria-hidden="true" />
            {feedbackSent ? 'Sent to review queue' : 'This is wrong'}
          </button>

          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white"
          >
            {t.returnDashboard}
          </Link>
        </section>

        {feedbackError && (
          <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
            {feedbackError}
          </p>
        )}

        <DisclaimerBanner>{disclaimerText}</DisclaimerBanner>
      </div>
    </DashboardLayout>
  );
}
