import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  QrCode,
  Building2,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogIn,
  LogOut,
  Link2,
  ClipboardCheck,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useAppSettings } from '../../hooks/useAppSettings';
import { getStrings } from '../../i18n';
import { UserProfile } from '../../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  profile: UserProfile;
}

export function Sidebar({ collapsed, onToggleCollapse, profile }: SidebarProps) {
  const { language, isSignedIn, authBusy, authUser, openSignIn, signOutAccount, authError } =
    useAppSettings();
  const t = getStrings(language).nav;

  const navItems = [
    { to: '/dashboard', label: t.overview, icon: LayoutDashboard },
    { to: '/analyze', label: t.analyseMessage, icon: ShieldCheck },
    { to: '/qr', label: t.qrScanner, icon: QrCode },
    { to: '/verify', label: t.safePayVerification, icon: Building2 },
    { to: '/community', label: t.communityReports, icon: Users },
    { to: '/link-xray', label: 'Link X-ray', icon: Link2 },
    { to: '/review', label: 'Review queue', icon: ClipboardCheck },
    { to: '/settings', label: t.settings, icon: Settings },
  ];

  const displayName = isSignedIn ? profile.name : t.guestMode;
  const subLabel = isSignedIn ? authUser?.email || profile.region : t.signInOptional;

  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className={`hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:shrink-0 border-r border-slate-200 bg-[#101B2D] text-slate-200 transition-all duration-200 dark:border-slate-800 dark:bg-[#0B1220] ${
        collapsed ? 'w-[76px]' : 'w-[256px]'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          to="/"
          aria-label="SatarkPay Home"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-blue-500"
        >
          <Logo compact={collapsed} onDark />
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? t.expandSidebar : t.collapseSidebar}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-500"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-500 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <Link
          to="/settings"
          className={`flex items-center gap-3 rounded-lg p-2 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-blue-500 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          {isSignedIn && authUser?.photoURL ? (
            <img
              src={authUser.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-semibold text-blue-300">
              {initials || 'SP'}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{displayName}</p>
              <p className="truncate text-xs text-slate-400">{subLabel}</p>
            </div>
          )}
        </Link>

        {isSignedIn ? (
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signOutAccount()}
            title={collapsed ? t.signOut : undefined}
            className={`flex min-h-[36px] w-full items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:opacity-50 ${
              collapsed ? 'justify-center px-0' : 'justify-center'
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{t.signOut}</span>}
          </button>
        ) : (
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void openSignIn()}
            title={collapsed ? t.signInWithGoogle : undefined}
            className={`flex min-h-[36px] w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-50 ${
              collapsed ? 'justify-center px-0' : 'justify-center'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{authBusy ? t.signingIn : t.signInWithGoogle}</span>}
          </button>
        )}
        {authError && !isSignedIn && (
          <p className="px-3 text-xs text-red-400 mt-1">{authError}</p>
        )}
      </div>
    </aside>
  );
}
