import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, UserCheck } from 'lucide-react';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileBottomNav } from '../components/layout/MobileBottomNav';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { Logo } from '../components/common/Logo';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardLayout({ title, subtitle, children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { language, setLanguage, profile, isSignedIn, authBusy, openSignIn, authError, largeText, toggleLargeText } =
    useAppSettings();
  const tNav = getStrings(language).nav;

  const firstName = profile.name.split(' ')[0] || 'Account';

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F6F8FC] text-[#101B2D] dark:bg-[#0B1220] dark:text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        profile={profile}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: static (non-sticky) on mobile so aggregate sticky height stays under 15% cap */}
        <header className="border-b border-slate-200 bg-white px-3.5 py-3 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <Link to="/" className="shrink-0 lg:hidden" aria-label="SatarkPay Landing Page">
                <Logo compact />
              </Link>
              <div className="min-w-0">
                <h1 className="truncate font-display text-sm font-bold tracking-tight text-[#101B2D] sm:text-xl dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              {isSignedIn ? (
                <Link
                  to="/settings"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#101B2D] whitespace-nowrap hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#16A34A] dark:text-emerald-400" aria-hidden="true" />
                  <span className="max-w-[68px] truncate sm:max-w-[120px]">{firstName}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void openSignIn()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#101B2D] whitespace-nowrap hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <LogIn className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>{authBusy ? tNav.signingIn : tNav.signIn}</span>
                </button>
              )}
              {authError && !isSignedIn && (
                <p className="hidden sm:inline text-xs text-red-600 dark:text-red-400 mt-1">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={toggleLargeText}
                aria-pressed={largeText}
                aria-label={largeText ? 'Turn off large text' : 'Turn on large text'}
                title={largeText ? 'Turn off large text' : 'Turn on large text (A+)'}
                className={`inline-flex min-h-[34px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                  largeText
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                A+
              </button>
              <LanguageToggle language={language} onChange={setLanguage} size="sm" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
