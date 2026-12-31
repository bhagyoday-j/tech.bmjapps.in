import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { AuthUser, loginPharma } from "../../lib/api";
import { LOGIN_ENABLED } from "../../lib/featureFlags";
import LoginDisabledNotice from "./LoginDisabledNotice";

interface PharmaLoginProps {
  onNavigate: (path: string) => void;
  onAuthSuccess: (session: { token: string; user: AuthUser }) => void;
  currentUser?: AuthUser | null;
}

function PharmaLoginForm({ onNavigate, onAuthSuccess, currentUser }: PharmaLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);
  const slowTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (slowTimer.current) window.clearTimeout(slowTimer.current);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    setSlow(false);
    slowTimer.current = window.setTimeout(() => setSlow(true), 4000);
    try {
      const data = await loginPharma({ email: cleanEmail, password });
      onAuthSuccess({ token: data.token, user: data.user });
      let nextPath = "/pharma";
      try {
        nextPath = window.sessionStorage.getItem("pharma_redirect") || "/pharma";
        window.sessionStorage.removeItem("pharma_redirect");
      } catch {
        // Ignore storage errors.
      }
      onNavigate(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      if (slowTimer.current) window.clearTimeout(slowTimer.current);
      setSubmitting(false);
      setSlow(false);
    }
  };

  if (currentUser) {
    return (
      <div className="min-h-[60vh] bg-wise-sage flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-md rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-wise-green text-wise-ink">
            <ShieldCheck size={22} />
          </div>
          <h1 className="font-display font-black text-2xl text-wise-ink">You are signed in</h1>
          <p className="mt-2 text-sm text-wise-body">
            Signed in as <span className="font-semibold text-wise-ink">{currentUser.email}</span>
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
          >
            Continue to Pharma Hub <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-wise-sage min-h-[70vh] py-12 sm:py-16 px-5">
      <div className="max-w-md mx-auto">
        <div className="rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-wise-sage px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-5">
            <span className="w-2 h-2 rounded-full bg-wise-positive" />
            Pharma account
          </div>
          <h1 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-4xl text-wise-ink">
            Log in
          </h1>
          <p className="mt-2 text-sm text-wise-body">
            Log in to access pharmacy tools and articles.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4" aria-busy={submitting}>
            <div>
              <label htmlFor="pharma-login-email" className="block text-sm font-semibold text-wise-ink mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-wise-mute" />
                <input
                  id="pharma-login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={submitting}
                  className="w-full rounded-[12px] bg-wise-canvas border border-wise-ink pl-10 pr-4 py-3 text-base text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 min-h-[48px] disabled:opacity-60"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="pharma-login-password" className="block text-sm font-semibold text-wise-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-wise-mute" />
                <input
                  id="pharma-login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  disabled={submitting}
                  className="w-full rounded-[12px] bg-wise-canvas border border-wise-ink pl-10 pr-12 py-3 text-base text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 min-h-[48px] disabled:opacity-60"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-wise-body hover:bg-wise-sage cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-[16px] bg-[#fdecec] px-4 py-3 text-sm font-medium text-wise-negative-deep"
              >
                {error}
              </div>
            )}

            {submitting && slow && (
              <p role="status" className="text-sm text-wise-body">
                The server is waking up. This can take up to a minute on the first request.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active disabled:opacity-60 transition-all cursor-pointer min-h-[48px]"
            >
              {submitting ? "Logging in..." : "Log in"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-6 text-sm text-wise-body text-center">
            Need an account?{" "}
            <button
              type="button"
              onClick={() => onNavigate("/pharma/signup")}
              className="font-semibold text-wise-ink-deep hover:text-wise-positive-deep underline underline-offset-4 cursor-pointer"
            >
              Create one
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PharmaLogin(props: PharmaLoginProps) {
  if (!LOGIN_ENABLED) {
    return <LoginDisabledNotice onNavigate={props.onNavigate} />;
  }
  return <PharmaLoginForm {...props} />;
}
