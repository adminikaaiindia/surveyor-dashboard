import React, { useState } from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginScreen({ supabaseUrl, googleAuthEnabled, initialError }) {
  const [error, setError] = useState(initialError || '');
  const [redirecting, setRedirecting] = useState(false);

  const handleGoogleSignIn = () => {
    if (!supabaseUrl || !googleAuthEnabled) {
      setError('Google sign-in is not configured on the server.');
      return;
    }
    setError('');
    setRedirecting(true);
    const redirectTo = `${window.location.origin}/`;
    const authUrl = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
    window.location.href = authUrl;
  };

  return (
    <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-black/[0.08] bg-white shadow-sm overflow-hidden">
        {/* Top brand bar */}
        <div className="border-b border-black/[0.06] px-6 py-5 flex items-center gap-3">
          <img src="/logo.svg" alt="IKAAI" className="h-10 w-10 rounded-xl select-none shrink-0" />
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight text-[#14181F]">
              IKAAI Surveyor Dashboard
            </h1>
            <p className="text-xs text-[#68707D]">Authorized team members only</p>
          </div>
        </div>

        <div className="px-6 py-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={redirecting || !googleAuthEnabled}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-black/15 bg-white px-4 py-3 text-sm font-semibold text-[#14181F] shadow-sm hover:bg-[#F8F9FA] active:scale-[0.99] disabled:opacity-50 transition-all"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            {redirecting ? 'Redirecting to Google...' : 'Sign in with Google'}
          </button>

          <div className="flex items-start gap-2 rounded-xl border border-black/[0.06] bg-[#F8F9FA] px-3 py-2.5 text-[11px] text-[#525866]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0A5B8D] mt-0.5" strokeWidth={1.75} />
            <p className="leading-relaxed">
              Only employees of the IKAAI organization can sign in to this dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
