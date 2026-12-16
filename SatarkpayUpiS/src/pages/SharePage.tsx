import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export const SHARED_TEXT_KEY = 'satarkpay_shared_text_v1';

/** PWA share target: takes shared text from Android and opens the text check with it. */
export function SharePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const text = searchParams.get('text') || searchParams.get('title') || '';
    const url = searchParams.get('url') || '';
    const combined = [text, url].filter(Boolean).join('\n').trim();
    try {
      if (combined) sessionStorage.setItem(SHARED_TEXT_KEY, combined);
    } catch {
      // ignore storage errors
    }
    navigate('/analyze?tab=text', { replace: true });
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FC] text-sm text-slate-600 dark:bg-[#0B1220] dark:text-slate-300">
      Opening the shared message in SatarkPay...
    </div>
  );
}
