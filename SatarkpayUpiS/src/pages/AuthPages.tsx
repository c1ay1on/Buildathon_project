import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/react';
import { Logo } from '../components/common/Logo';
import { isClerkConfigured } from '../hooks/useAppSettings';

const clerkAppearance = {
  variables: {
    colorPrimary: '#2563EB',
    borderRadius: '0.75rem',
    fontFamily: 'inherit',
  },
};

const POINTS = [
  'Check SMS, WhatsApp messages and links.',
  'Spot fake UPI IDs, QR codes and payment requests.',
  'Read the action in your own language.',
];

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FC] px-4 py-10 text-[#101B2D] dark:bg-[#0B1220] dark:text-slate-100">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="hidden flex-col justify-between gap-10 bg-[#101B2D] p-8 text-white md:flex">
          <Link to="/" aria-label="SatarkPay home">
            <Logo onDark />
          </Link>
          <div>
            <h2 className="font-display text-2xl font-bold leading-tight">
              Stop UPI scams before you pay.
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Sign in to keep your checks and settings with your account.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-slate-400">SatarkPay never asks for your OTP or UPI PIN.</p>
        </div>

        <div className="flex flex-col items-center justify-center p-6 sm:p-8">
          <Link to="/" className="mb-4 md:hidden" aria-label="SatarkPay home">
            <Logo />
          </Link>
          {children}
          <Link
            to="/"
            className="mt-4 text-xs font-medium text-slate-500 hover:underline dark:text-slate-400"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SignInPage() {
  if (!isClerkConfigured) return <Navigate to="/" replace />;
  return (
    <AuthShell>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        withSignUp
        oauthFlow="redirect"
        forceRedirectUrl="/dashboard"
        signUpForceRedirectUrl="/dashboard"
        appearance={clerkAppearance}
      />
    </AuthShell>
  );
}

export function SignUpPage() {
  if (!isClerkConfigured) return <Navigate to="/" replace />;
  return (
    <AuthShell>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        oauthFlow="redirect"
        forceRedirectUrl="/dashboard"
        appearance={clerkAppearance}
      />
    </AuthShell>
  );
}
