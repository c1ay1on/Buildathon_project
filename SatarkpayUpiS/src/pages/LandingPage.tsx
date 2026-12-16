import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, LogIn, Mic, MicOff, ShieldCheck } from 'lucide-react';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { Logo } from '../components/common/Logo';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { analyzeText } from '../services/api';
import { canListen, startListening } from '../utils/speech';

export function LandingPage() {
  const {
    language,
    setLanguage,
    setLatestResult,
    isSignedIn,
    authBusy,
    profile,
    openSignIn,
    authError,
    largeText,
    toggleLargeText,
  } = useAppSettings();
  const { landing: t, nav } = getStrings(language);
  const navigate = useNavigate();

  // Quick scam message analyser on the landing page
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopListenRef.current?.();
    };
  }, []);

  const handleCheckMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please type or paste a message first.');
      return;
    }
    setError(null);
    setChecking(true);
    try {
      const result = await analyzeText(message.trim());
      setLatestResult(result);
      navigate('/result');
    } catch {
      setError('Could not check the message now. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleVoiceToggle = () => {
    setVoiceError(null);
    if (isListening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setIsListening(false);
      return;
    }
    const stop = startListening(language, {
      onResult: (text) => {
        if (text) {
          setMessage(text.slice(0, 2000));
          setError(null);
        }
      },
      onError: (msg) => {
        setVoiceError(`Voice input error: ${msg}`);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        stopListenRef.current = null;
      },
    });
    if (!stop) {
      setVoiceError('Voice input is not supported in this browser.');
      return;
    }
    stopListenRef.current = stop;
    setIsListening(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F6F8FC] text-[#101B2D] dark:bg-[#0B1220] dark:text-slate-100">
      {/* Three-zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101B2D]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:gap-6 sm:px-6 lg:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <Logo />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex dark:text-slate-300"
          >
            <a
              href="#how-it-works"
              className="whitespace-nowrap shrink-0 hover:text-[#101B2D] hover:underline dark:hover:text-white"
            >
              {t.navHowItWorks}
            </a>
            <a
              href="#risk-signals"
              className="whitespace-nowrap shrink-0 hover:text-[#101B2D] hover:underline dark:hover:text-white"
            >
              {t.navRiskSignals}
            </a>
            <Link
              to="/verify"
              className="whitespace-nowrap shrink-0 hover:text-[#101B2D] hover:underline dark:hover:text-white"
            >
              {t.navSafePay}
            </Link>
            <Link
              to="/dashboard"
              className="whitespace-nowrap shrink-0 hover:text-[#101B2D] hover:underline dark:hover:text-white"
            >
              {t.navDashboard}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleLargeText}
              aria-pressed={largeText}
              aria-label={largeText ? 'Turn off large text' : 'Turn on large text'}
              title={largeText ? 'Turn off large text' : 'Turn on large text (A+)'}
              className={`inline-flex min-h-[34px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                largeText
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              A+
            </button>
            <LanguageToggle language={language} onChange={setLanguage} size="sm" />

            {isSignedIn ? (
              <Link
                to="/settings"
                className="hidden min-h-[38px] items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-[#101B2D] whitespace-nowrap hover:bg-slate-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {profile.name.split(' ')[0]}
              </Link>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void openSignIn()}
                className="hidden min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-[#101B2D] whitespace-nowrap transition-colors hover:bg-slate-50 disabled:opacity-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                <LogIn className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{authBusy ? nav.signingIn : nav.signIn}</span>
              </button>
            )}
            {authError && (
              <p className="hidden sm:inline-flex text-xs text-red-600 dark:text-red-400 mt-1">
                {authError}
              </p>
            )}

            <Link
              to="/analyze"
              className="inline-flex min-h-[36px] sm:min-h-[38px] items-center justify-center rounded-xl bg-blue-600 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span className="sm:hidden">{nav.analyseShort}</span>
              <span className="hidden sm:inline">{t.navAnalyseCta}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101B2D]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {t.tagline}
            </p>
            <h1 className="mt-3 text-balance font-display text-4xl font-extrabold tracking-tight text-[#101B2D] sm:text-5xl dark:text-white">
              {t.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {t.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {t.heroCtaPrimary}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#101B2D] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                {t.heroCtaSecondary}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.heroBullet1}</span>
              <span aria-hidden="true">·</span>
              <span>{t.heroBullet2}</span>
              <span aria-hidden="true">·</span>
              <span>{t.heroBullet3}</span>
            </div>
          </div>

          {/* Quick scam message analyser: one paste, one big button */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleCheckMessage}
              aria-label="Check a scam message"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-700 dark:bg-slate-900"
            >
              <h2 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
                Check a message now
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Paste the SMS or WhatsApp message you got. We tell you if it looks like a scam.
              </p>

              <label
                htmlFor="landing-message"
                className="mt-4 block text-base font-semibold text-[#101B2D] dark:text-slate-100"
              >
                Message you received
              </label>
              <textarea
                id="landing-message"
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste the message here..."
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-base leading-relaxed text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              {voiceError && (
                <p role="alert" className="mt-1 text-sm font-medium text-amber-600 dark:text-amber-400">
                  {voiceError}
                </p>
              )}
              {error && (
                <p role="alert" className="mt-2 text-base font-medium text-[#DC2626] dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={checking}
                className="mt-4 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {checking ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Checking...
                  </>
                ) : (
                  'Check this message'
                )}
              </button>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {canListen() && (
                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    aria-pressed={isListening}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                      isListening
                        ? 'border-red-300 bg-red-50 text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400'
                        : 'border-slate-300 bg-white text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Mic className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isListening ? 'Stop listening' : 'Speak the message'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMessage(SAMPLE_SCENARIOS[0].message);
                    setError(null);
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Try a sample scam message
                </button>
              </div>

              {isListening && (
                <p role="status" className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">
                  Listening... speak now.
                </p>
              )}

              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Do not share your OTP, UPI PIN or password. For screenshots, UPI IDs and QR codes, open the full check.
              </p>
              <Link
                to="/analyze"
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Check a screenshot, UPI ID or QR code
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </form>
          </div>
        </div>
      </section>

      {/* 1. How SatarkPay Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#101B2D] sm:text-3xl dark:text-white">
            {t.howTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {t.howSubtitle}
          </p>
        </div>

        <div className="mt-8 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {t.howSteps.map((item) => (
            <div key={item.step} className="p-6">
              <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                {item.step}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Analyse Messages, Links and QR Codes */}
      <section className="border-y border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101B2D]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#101B2D] sm:text-3xl dark:text-white">
            {t.formatsTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
            {t.formatsSubtitle}
          </p>

          <div className="mt-8 grid gap-8 border-t border-slate-200 pt-8 md:grid-cols-12 dark:border-slate-800">
            <div className="md:col-span-7">
              <h3 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
                {t.smsTitle}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.smsDesc}
              </p>
              <Link
                to="/analyze"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t.smsCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="border-t border-slate-200 pt-6 md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0 dark:border-slate-800">
              <h3 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
                {t.qrTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.qrDesc}
              </p>
              <Link
                to="/qr"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t.qrCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Understand Risk Signals */}
      <section id="risk-signals" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#101B2D] sm:text-3xl dark:text-white">
              {t.signalsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.signalsDesc}
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white lg:col-span-7 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {t.signalsRows.map((row) => (
              <div
                key={row.signal}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-medium text-[#101B2D] dark:text-white">{row.signal}</span>
                <span className="text-sm text-slate-600 dark:text-slate-300">{row.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 & 5. Independently Verify + Community Intelligence */}
      <section className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101B2D]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F6F8FC] md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
                {t.verifyTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.verifyDesc}
              </p>
              <Link
                to="/verify"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t.verifyCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#101B2D] dark:text-white">
                {t.communityTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.communityDesc}
              </p>
              <Link
                to="/community"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t.communityCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Privacy and Safety */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 md:flex-row md:items-center md:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="max-w-2xl">
            <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              {t.privacyTitle}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.privacyDesc}
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#101B2D] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            {t.privacyCta}
          </Link>
        </div>
      </section>

      {/* 7. Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#101B2D]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{t.footerTagline}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#101B2D] dark:hover:text-white">
              {nav.overview}
            </Link>
            <Link to="/analyze" className="hover:text-[#101B2D] dark:hover:text-white">
              {nav.analyseShort}
            </Link>
            <Link to="/qr" className="hover:text-[#101B2D] dark:hover:text-white">
              {nav.qrScanner}
            </Link>
            <Link to="/verify" className="hover:text-[#101B2D] dark:hover:text-white">
              {t.navSafePay}
            </Link>
            <Link to="/community" className="hover:text-[#101B2D] dark:hover:text-white">
              {nav.communityReports}
            </Link>
            <Link to="/settings" className="hover:text-[#101B2D] dark:hover:text-white">
              {nav.settings}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
