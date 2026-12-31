import React from "react";
import { Terminal, Mail, Pill } from "lucide-react";
import { AuthUser } from "../lib/api";
import { LOGIN_ENABLED } from "../lib/featureFlags";

interface FooterProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
  user?: AuthUser | null;
  onLogout?: () => void;
}

const TECH_TOPICS = ["nodejs", "nextjs", "react", "cybersecurity", "devops", "ai"];

const PHARMA_LINKS = [
  { name: "Pharma & Healthcare Hub", path: "/pharma" },
  { name: "All Pharma Tools", path: "/pharma#pharma-tools" },
  { name: "Angle of Repose Calculator", path: "/pharma/cone-angle-calculator" },
  { name: "Ayurvedic Arogya Kundali", path: "/pharma/arogya-kundali" },
];

const PHARMA_DISCOVER_LINKS = [
  { name: "Care topics", path: "/pharma#topics" },
  { name: "Latest pharma guides", path: "/pharma#articles" },
];

const SITE_LINKS = [
  { name: "About Author", path: "/about" },
  { name: "Contact & Feedbacks", path: "/contact" },
  { name: "Privacy Policy", path: "/privacy-policy" },
  { name: "Terms of Service", path: "/terms" },
  { name: "Disclaimer policy", path: "/disclaimer" },
];

const DISCLAIMER =
  "All content and drawings are for teaching purposes only and do not represent real laboratory data. Verify all information before using it for research.";

export default function Footer({ onNavigate, currentPath = "", user = null, onLogout }: FooterProps) {
  const isPharma = currentPath === "/pharma" || currentPath.startsWith("/pharma/");

  const linkButtonClass = isPharma
    ? "inline-flex items-center py-1.5 text-sm text-wise-sage/80 hover:text-wise-green transition-colors cursor-pointer text-left"
    : "inline-flex items-center py-1.5 text-sm text-zinc-600 dark:text-sentry-muted hover:text-sentry-ink dark:hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer text-left";

  const headingClass = isPharma
    ? "text-xs font-semibold uppercase tracking-[0.12em] text-wise-sage/60 mb-4"
    : "font-code text-[11px] font-semibold uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-4";

  const pharmaAccountLinks = user
    ? [
        {
          name: user.role === "admin" ? "Admin panel" : "My profile",
          path: user.role === "admin" ? "/pharma/admin" : "/pharma/prof/n-g-sutar",
        },
      ]
    : LOGIN_ENABLED
    ? [
        { name: "Log in", path: "/pharma/login" },
        { name: "Create account", path: "/pharma/signup" },
      ]
    : [];

  const columns = (
    <>
      {/* Brand */}
      <div className="space-y-4">
        {isPharma ? (
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="flex items-center gap-2 cursor-pointer"
            aria-label="BMJ Pharma home"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-wise-green text-wise-ink">
              <Pill size={17} strokeWidth={2.5} />
            </span>
            <span className="font-display font-black tracking-[-0.02em] text-lg text-wise-sage">
              BMJ<span className="text-wise-green">.Pharma</span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="flex items-center gap-2 cursor-pointer"
            aria-label="BMJ Tech home"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-sentry-ink text-white dark:bg-white dark:text-sentry-night">
              <Terminal size={17} strokeWidth={2.5} />
            </span>
            <span className="font-hero font-bold tracking-[-0.01em] text-lg text-sentry-ink dark:text-white">
              BMJ<span className="text-sentry-violet dark:text-sentry-lime">.Tech</span>
            </span>
          </button>
        )}
        <p
          className={
            isPharma
              ? "text-sm leading-relaxed text-wise-sage/75 max-w-sm"
              : "text-sm leading-[1.65] text-zinc-600 dark:text-sentry-muted max-w-sm"
          }
        >
          {isPharma
            ? "Clear, practical health and pharmacy guides, plus free tools for students, pharmacists, and researchers."
            : "An engineering-first publication with production-ready blueprints, system design guides, security audits, and modern dev stacks."}
        </p>
        <a
          href="mailto:bmjapps.in@gmail.com"
          className={
            isPharma
              ? "inline-flex items-center gap-2 text-sm font-semibold text-wise-green hover:text-wise-green-active transition-colors"
              : "inline-flex items-center justify-center h-9 w-9 rounded-full border border-sentry-cloud dark:border-sentry-hairline text-zinc-600 dark:text-sentry-muted hover:text-sentry-ink dark:hover:text-white hover:border-sentry-violet-mid transition-colors"
          }
          aria-label="Email us"
        >
          <Mail size={16} />
          {isPharma && "bmjapps.in@gmail.com"}
        </a>
      </div>

      {/* Column 2: section primary links */}
      <div>
        <h3 className={headingClass}>{isPharma ? "Pharma resources" : "Trending topics"}</h3>
        <ul className="space-y-1">
          {isPharma
            ? PHARMA_LINKS.map((link) => (
                <li key={link.name}>
                  <button type="button" onClick={() => onNavigate(link.path)} className={linkButtonClass}>
                    {link.name}
                  </button>
                </li>
              ))
            : TECH_TOPICS.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/${cat}`)}
                    className={`${linkButtonClass} capitalize`}
                  >
                    {cat === "nodejs" ? "Node.js" : cat === "nextjs" ? "Next.js" : cat}
                  </button>
                </li>
              ))}
        </ul>
      </div>

      {/* Column 3: section-only links (no cross-section links) */}
      <div>
        <h3 className={headingClass}>
          {isPharma ? (user || LOGIN_ENABLED ? "Pharma account" : "Explore pharma") : "Explore"}
        </h3>
        <ul className="space-y-1">
          {isPharma ? (
            <>
              {pharmaAccountLinks.map((link) => (
                <li key={link.name}>
                  <button type="button" onClick={() => onNavigate(link.path)} className={linkButtonClass}>
                    {link.name}
                  </button>
                </li>
              ))}
              {user && onLogout && (
                <li>
                  <button type="button" onClick={onLogout} className={linkButtonClass}>
                    Log out
                  </button>
                </li>
              )}
              {PHARMA_DISCOVER_LINKS.map((link) => (
                <li key={link.name}>
                  <button type="button" onClick={() => onNavigate(link.path)} className={linkButtonClass}>
                    {link.name}
                  </button>
                </li>
              ))}
            </>
          ) : (
            <>
              <li>
                <button type="button" onClick={() => onNavigate("/categories")} className={linkButtonClass}>
                  All Categories
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("/about")} className={linkButtonClass}>
                  About tech.bmjapps.in
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("/contact")} className={linkButtonClass}>
                  Contact
                </button>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Column 4: site links (pharma keeps only pharma-safe links) */}
      {!isPharma && (
        <div>
          <h3 className={headingClass}>Site links</h3>
          <ul className="space-y-1">
            {SITE_LINKS.map((link) => (
              <li key={link.name}>
                <button type="button" onClick={() => onNavigate(link.path)} className={linkButtonClass}>
                  {link.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );

  if (isPharma) {
    return (
      <footer id="app-footer" aria-label="Footer" className="bg-wise-ink text-wise-sage font-sans">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">{columns}</div>

          <div className="mt-10 pt-6 border-t border-wise-sage/15 space-y-2 text-xs text-wise-sage/70">
            <p className="max-w-4xl">
              <span className="font-semibold">Disclaimer: </span>
              {DISCLAIMER}
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-2 text-wise-sage/60">
              <div>&copy; 2026 bmjapps.in. All rights reserved.</div>
              <div>Nitin G Sutar</div>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      id="app-footer"
      aria-label="Footer"
      className="bg-white dark:bg-sentry-night font-ui text-sentry-ink dark:text-white"
    >
      {/* Lime squiggly divider (Sentry signature) */}
      <div aria-hidden="true" className="overflow-hidden">
        <svg viewBox="0 0 1200 16" preserveAspectRatio="none" className="block w-full h-3 text-sentry-lime">
          <path
            d="M0 8 Q 12 0 24 8 T 48 8 T 72 8 T 96 8 T 120 8 T 144 8 T 168 8 T 192 8 T 216 8 T 240 8 T 264 8 T 288 8 T 312 8 T 336 8 T 360 8 T 384 8 T 408 8 T 432 8 T 456 8 T 480 8 T 504 8 T 528 8 T 552 8 T 576 8 T 600 8 T 624 8 T 648 8 T 672 8 T 696 8 T 720 8 T 744 8 T 768 8 T 792 8 T 816 8 T 840 8 T 864 8 T 888 8 T 912 8 T 936 8 T 960 8 T 984 8 T 1008 8 T 1032 8 T 1056 8 T 1080 8 T 1104 8 T 1128 8 T 1152 8 T 1176 8 T 1200 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">{columns}</div>

        <div className="mt-10 pt-6 border-t border-sentry-cloud dark:border-sentry-hairline space-y-2 text-sm text-zinc-500 dark:text-sentry-muted">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-2">
            <div>&copy; 2026 bmjapps.in. All rights reserved.</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
