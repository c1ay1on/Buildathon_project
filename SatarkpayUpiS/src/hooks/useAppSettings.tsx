import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ClerkProvider, useAuth, useUser } from '@clerk/react';
import { AnalysisResult, Language, ThemeMode, UserProfile } from '../types';

const SETTINGS_KEY = 'satarkpay_settings_v1';
const LATEST_RESULT_KEY = 'satarkpay_latest_result_v1';
const LARGE_TEXT_KEY = 'satarkpay_large_text_v1';

export interface AuthUserInfo {
  uid: string;
  email: string | null;
  photoURL: string | null;
}

interface ClerkUserLike {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthAdapter {
  loaded: boolean;
  user: ClerkUserLike | null;
  openSignIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  latestResult: AnalysisResult | null;
  setLatestResult: (result: AnalysisResult | null) => void;
  largeText: boolean;
  toggleLargeText: () => void;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  authUser: AuthUserInfo | null;
  isSignedIn: boolean;
  openSignIn: () => Promise<void>;
  signOutAccount: () => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Guest User',
  email: '',
  region: 'India',
  preferred_language: 'en',
  theme: 'light',
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

const CLERK_PUBLISHABLE_KEY = (
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
)?.trim() ?? '';

/** A real Clerk key starts with pk_test_ / pk_live_ and is not the .env placeholder. */
export const isClerkConfigured =
  /^pk_(test|live)_[A-Za-z0-9+/=_-]{20,}$/.test(CLERK_PUBLISHABLE_KEY) &&
  !CLERK_PUBLISHABLE_KEY.includes('your_clerk');

function isPlaceholderName(name: string): boolean {
  const trimmed = name.trim();
  return !trimmed || trimmed === 'Guest User' || trimmed === 'Aarav Sharma' || trimmed === 'SatarkPay User';
}

/** Name to show for a signed-in account: full name, then email prefix, then a default. */
function accountDisplayName(user: ClerkUserLike): string {
  const name = user.displayName?.trim();
  if (name) return name;
  const emailName = user.email?.split('@')[0]?.trim();
  return emailName || 'SatarkPay User';
}

const GUEST_AUTH: AuthAdapter = {
  loaded: true,
  user: null,
  openSignIn: async () => {
    throw new Error('Sign-in is not set up yet. Add the Clerk publishable key first.');
  },
  signOut: async () => {},
};

function readInitialProfile(): UserProfile {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<UserProfile>;
      return {
        ...DEFAULT_PROFILE,
        ...parsed,
        name:
          typeof parsed.name === 'string' && !isPlaceholderName(parsed.name)
            ? parsed.name
            : DEFAULT_PROFILE.name,
        email:
          parsed.email && parsed.email !== 'aarav.sharma@demo.satarkpay.in'
            ? parsed.email
            : '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PROFILE;
}

function SettingsProvider({
  auth,
  children,
}: {
  auth: AuthAdapter;
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<UserProfile>(readInitialProfile);

  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LARGE_TEXT_KEY) === '1';
    } catch {
      return false;
    }
  });

  const signedInUidRef = useRef<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [latestResult, setLatestResultState] = useState<AnalysisResult | null>(() => {
    try {
      const saved = sessionStorage.getItem(LATEST_RESULT_KEY);
      if (saved) return JSON.parse(saved) as AnalysisResult;
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = profile.preferred_language;
    root.classList.toggle('dark', profile.theme === 'dark');
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('large-text', largeText);
    try {
      localStorage.setItem(LARGE_TEXT_KEY, largeText ? '1' : '0');
    } catch {
      // ignore
    }
  }, [largeText]);

  const toggleLargeText = () => setLargeText((prev) => !prev);

  useEffect(() => {
    let timer: number | undefined;

    if (auth.loaded) {
      setAuthReady(true);
      if (auth.user) {
        const user = auth.user;
        const isNewAccount = signedInUidRef.current !== user.uid;
        signedInUidRef.current = user.uid;
        setProfile((prev) =>
          isNewAccount || isPlaceholderName(prev.name)
            ? { ...prev, name: accountDisplayName(user), email: user.email || prev.email }
            : prev
        );
      } else {
        signedInUidRef.current = null;
      }
    } else {
      // Clerk script may not load (for example, offline). Do not block the pages on it.
      timer = window.setTimeout(() => setAuthReady(true), 1500);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [auth.loaded, auth.user]);

  const updateProfile = async (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const setLanguage = (preferred_language: Language) => {
    setProfile((prev) =>
      prev.preferred_language === preferred_language ? prev : { ...prev, preferred_language }
    );
  };

  const setTheme = (theme: ThemeMode) => {
    setProfile((prev) => (prev.theme === theme ? prev : { ...prev, theme }));
  };

  const openSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await auth.openSignIn();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not open the sign-in window.');
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutAccount = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await auth.signOut();
      setProfile((prev) => ({ ...prev, name: DEFAULT_PROFILE.name, email: '' }));
    } catch {
      setAuthError('Could not sign out right now. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const setLatestResult = (result: AnalysisResult | null) => {
    setLatestResultState(result);
    try {
      if (result) {
        sessionStorage.setItem(LATEST_RESULT_KEY, JSON.stringify(result));
      } else {
        sessionStorage.removeItem(LATEST_RESULT_KEY);
      }
    } catch {
      // ignore
    }
  };

  const authUser: AuthUserInfo | null = auth.user
    ? { uid: auth.user.uid, email: auth.user.email, photoURL: auth.user.photoURL }
    : null;

  return (
    <AppContext.Provider
      value={{
        language: profile.preferred_language,
        setLanguage,
        theme: profile.theme,
        setTheme,
        profile,
        updateProfile,
        latestResult,
        setLatestResult,
        largeText,
        toggleLargeText,
        authReady,
        authBusy,
        authError,
        clearAuthError: () => setAuthError(null),
        authUser,
        isSignedIn: Boolean(auth.user),
        openSignIn,
        signOutAccount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/** Mounted only inside ClerkProvider, so Clerk hooks never run without a valid key. */
function ClerkSettingsProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, signOut } = useAuth();
  const { user } = useUser();

  const auth: AuthAdapter = {
    loaded: isLoaded,
    user:
      user && user.id
        ? {
            uid: user.id,
            email: user.primaryEmailAddress?.emailAddress ?? null,
            displayName: user.fullName?.trim() || user.username || null,
            photoURL: user.imageUrl ?? null,
          }
        : null,
    openSignIn: async () => {
      // Our /sign-in page uses Clerk's SignIn component. It handles Google OAuth,
      // new-account transfer and extra profile fields after the redirect back.
      window.location.assign('/sign-in');
    },
    signOut: async () => {
      await signOut();
    },
  };

  return <SettingsProvider auth={auth}>{children}</SettingsProvider>;
}

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  if (isClerkConfigured) {
    return (
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        afterSignOutUrl="/"
      >
        <ClerkSettingsProvider>{children}</ClerkSettingsProvider>
      </ClerkProvider>
    );
  }
  // No real Clerk key: run as guest with no Clerk calls.
  return <SettingsProvider auth={GUEST_AUTH}>{children}</SettingsProvider>;
}

export function useAppSettings(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return ctx;
}
