import React from 'react';

interface LogoProps {
  compact?: boolean;
  onDark?: boolean;
}

export function Logo({ compact = false, onDark = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L4.5 6.5V13.4C4.5 19.35 8.55 24.85 14 26.25C19.45 24.85 23.5 19.35 23.5 13.4V6.5L14 2.5Z"
          fill="#2563EB"
        />
        <path
          d="M14 5.2L7 8.15V13.3C7 17.9 10 22.15 14 23.45C18 22.15 21 17.9 21 13.3V8.15L14 5.2Z"
          fill="#101B2D"
        />
        <path
          d="M10.7 14.1L12.95 16.35L17.45 11.65"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span
          className={`font-display text-lg font-bold tracking-tight ${
            onDark ? 'text-white' : 'text-[#101B2D] dark:text-white'
          }`}
        >
          SatarkPay
        </span>
      )}
    </span>
  );
}
