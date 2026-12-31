import React from "react";
import { ArrowLeft, Info } from "lucide-react";

interface LoginDisabledNoticeProps {
  onNavigate: (path: string) => void;
}

/**
 * Shown on /pharma/login and /pharma/signup while login is temporarily disabled.
 * The real login and signup components remain in the codebase and return
 * automatically when LOGIN_ENABLED becomes true.
 */
export default function LoginDisabledNotice({ onNavigate }: LoginDisabledNoticeProps) {
  return (
    <div className="bg-wise-sage min-h-[60vh] py-14 px-5 flex items-center justify-center">
      <div className="w-full max-w-md rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-7 sm:p-9 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-wise-green-pale text-wise-positive-deep">
          <Info size={22} />
        </div>
        <h1 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-3xl text-wise-ink">
          Login is temporarily disabled
        </h1>
        <p className="mt-3 text-sm sm:text-base text-wise-body">
          Login and sign up are turned off for a short period. You can use pharma tools and
          articles without an account.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("/pharma")}
          className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
        >
          <ArrowLeft size={18} /> Back to Pharma Hub
        </button>
      </div>
    </div>
  );
}
