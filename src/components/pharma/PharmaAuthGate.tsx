import React, { useEffect } from "react";
import { ArrowRight, Lock } from "lucide-react";

interface PharmaAuthGateProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export default function PharmaAuthGate({ currentPath, onNavigate }: PharmaAuthGateProps) {
  useEffect(() => {
    try {
      window.sessionStorage.setItem("pharma_redirect", currentPath);
    } catch {
      // Ignore storage errors.
    }
  }, [currentPath]);

  return (
    <div className="bg-wise-sage min-h-[60vh] py-14 px-5 flex items-center justify-center">
      <div className="w-full max-w-md rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-7 sm:p-9 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-wise-green text-wise-ink">
          <Lock size={22} />
        </div>
        <h1 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-3xl text-wise-ink">
          Login required
        </h1>
        <p className="mt-3 text-sm sm:text-base text-wise-body">
          Log in or create an account to access pharmacy tools and articles.
        </p>
        <div className="mt-7 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate("/pharma/login")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
          >
            Log in <ArrowRight size={18} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/pharma/signup")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer min-h-[48px]"
          >
            Create account
          </button>
        </div>
      </div>
    </div>
  );
}
