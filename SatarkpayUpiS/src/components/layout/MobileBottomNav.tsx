import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShieldCheck, QrCode, Building2, User } from 'lucide-react';
import { useAppSettings } from '../../hooks/useAppSettings';
import { getStrings } from '../../i18n';

export function MobileBottomNav() {
  const { language } = useAppSettings();
  const t = getStrings(language).nav;

  const items = [
    { to: '/dashboard', label: t.home, icon: Home },
    { to: '/analyze', label: t.analyseShort, icon: ShieldCheck },
    { to: '/qr', label: t.qrScanShort, icon: QrCode },
    { to: '/verify', label: t.verifyShort, icon: Building2 },
    { to: '/settings', label: t.profileShort, icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-[#0B1220]/95"
    >
      <div className="grid h-14 grid-cols-5 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 hover:text-[#101B2D] dark:text-slate-400 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
