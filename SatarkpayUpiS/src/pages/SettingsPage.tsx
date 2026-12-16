import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  LogIn,
  LogOut,
  Moon,
  PhoneCall,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { clearMockLocalHistory } from '../services/mockApi';

export function SettingsPage() {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    profile,
    updateProfile,
    setLatestResult,
    isSignedIn,
    authBusy,
    authError,
    clearAuthError,
    authUser,
    openSignIn,
    signOutAccount,
  } = useAppSettings();

  const { settings: t, nav } = getStrings(language);

  const [nameInput, setNameInput] = useState(profile.name);
  const [regionInput, setRegionInput] = useState(profile.region);
  const [savedNotice, setSavedNotice] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    setNameInput(profile.name);
    setRegionInput(profile.region);
  }, [profile.name, profile.region]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: nameInput.trim() || (isSignedIn ? 'SatarkPay User' : 'Guest User'),
      region: regionInput.trim() || 'India',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleClearHistory = () => {
    clearMockLocalHistory();
    setLatestResult(null);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <DashboardLayout title={t.pageTitle} subtitle={t.pageSubtitle}>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Optional Account & Sign-In */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
                {t.accountHeading}
              </h2>
              {isSignedIn ? (
                <div className="mt-2 space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#16A34A] dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t.signedInBadge}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {authUser?.email || profile.email} — {t.signedInDesc}
                  </p>
                </div>
              ) : (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.guestAccountDesc}
                </p>
              )}
            </div>

            <div className="shrink-0">
              {isSignedIn ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signOutAccount()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {authBusy ? nav.signingOut : nav.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void openSignIn()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  {authBusy ? nav.signingIn : nav.signInWithGoogle}
                </button>
              )}
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
            >
              <span>{authError}</span>
              <button
                type="button"
                onClick={clearAuthError}
                className="shrink-0 text-xs font-semibold underline"
              >
                {t.dismiss}
              </button>
            </div>
          )}
        </section>

        {/* User Profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
              {t.profileHeading}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isSignedIn ? t.syncedNote : t.localNote}
            </span>
          </div>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
              >
                {t.displayName}
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={80}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="profile-region"
                className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
              >
                {t.region}
              </label>
              <input
                id="profile-region"
                type="text"
                maxLength={80}
                value={regionInput}
                onChange={(e) => setRegionInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {t.saveProfile}
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] dark:text-emerald-400">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {t.profileUpdated}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Language & Theme */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
            {t.langAppearanceHeading}
          </h2>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0">
              <div>
                <div className="font-medium text-[#101B2D] dark:text-white">
                  {t.preferredLanguageLabel}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.preferredLanguageDesc}
                </p>
              </div>
              <LanguageToggle language={language} onChange={setLanguage} size="md" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4 last:pb-0">
              <div>
                <div className="font-medium text-[#101B2D] dark:text-white">
                  {t.themeModeLabel}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.themeModeDesc}</p>
              </div>
              <div
                role="group"
                aria-label={t.themeModeLabel}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    theme === 'light'
                      ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300'
                  }`}
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  {t.light}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    theme === 'dark'
                      ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  {t.dark}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & History */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
            {t.privacyHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.privacyDesc}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-[#DC2626] hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-950 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t.resetHistory}
            </button>
            {clearedNotice && (
              <span className="text-xs font-medium text-[#16A34A] dark:text-emerald-400">
                {t.historyCleared}
              </span>
            )}
          </div>
        </section>

        {/* About SatarkPay & Help */}
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-display text-base font-bold text-[#101B2D] dark:text-white">
              <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              {t.aboutTitle}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.aboutDesc}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-display text-base font-bold text-[#101B2D] dark:text-white">
              <PhoneCall className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              {t.helpTitle}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.helpDescPrefix}{' '}
              <span className="font-mono font-semibold text-[#101B2D] dark:text-white">1930</span>{' '}
              {t.helpDescOr}{' '}
              <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                cybercrime.gov.in
              </span>
              .
            </p>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
