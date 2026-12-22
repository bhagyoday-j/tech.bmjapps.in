import React from "react";
import { Terminal, Mail, Heart } from "lucide-react";

interface FooterProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
}

const TECH_TOPICS = ["nodejs", "nextjs", "react", "cybersecurity", "devops", "ai"];

const PHARMA_LINKS = [
  { name: "Pharma & Healthcare Hub", path: "/pharma" },
  { name: "All Pharma Tools", path: "/pharma#pharma-tools" },
  { name: "Angle of Repose Calculator", path: "/pharma/cone-angle-calculator" },
  { name: "Dr. Nitin G. Sutar", path: "/pharma/prof/n-g-sutar" },
];

const SITE_LINKS = [
  { name: "About Author", path: "/about" },
  { name: "Contact & Feedbacks", path: "/contact" },
  { name: "Privacy Policy", path: "/privacy-policy" },
  { name: "Terms of Service", path: "/terms" },
  { name: "Disclaimer policy", path: "/disclaimer" },
];

export default function Footer({ onNavigate, currentPath = "" }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const isPharma = currentPath === "/pharma" || currentPath.startsWith("/pharma/");

  const linkButtonClass = isPharma
    ? "inline-flex items-center py-1.5 text-sm text-wise-sage/80 hover:text-wise-green transition-colors cursor-pointer text-left"
    : "inline-flex items-center py-1.5 text-sm text-zinc-600 dark:text-sentry-muted hover:text-sentry-ink dark:hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer text-left";

  const headingClass = isPharma
    ? "text-xs font-semibold uppercase tracking-[0.12em] text-wise-sage/60 mb-4"
    : "font-code text-[11px] font-semibold uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-4";

  const columns = (
    <>
      {/* Brand */}
      <div className="space-y-4">
        {isPharma ? (
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="flex items-center gap-2 cursor-pointer"
            aria-label="BMJ Tech Pharma home"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-wise-green text-wise-ink">
              <Terminal size={17} strokeWidth={2.5} />
            </span>
            <span className="font-display font-black tracking-[-0.02em] text-lg text-wise-sage">
              BMJ<span className="text-wise-green">.Tech</span>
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
          <Mail size={isPharma ? 16 : 16} />
          {isPharma && "bmjapps.in@gmail.com"}
        </a>
      </div>

      {/* Column 2: theme primary links */}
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

      {/* Column 3: cross-section links */}
      <div>
        <h3 className={headingClass}>{isPharma ? "Tech & guides" : "Pharma & tools"}</h3>
        <ul className="space-y-1">
          {isPharma ? (
            <>
              <li>
                <button type="button" onClick={() => onNavigate("/")} className={linkButtonClass}>
                  Tech Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("/categories")} className={linkButtonClass}>
                  Categories
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("/about")} className={linkButtonClass}>
                  About tech.bmjapps.in
                </button>
              </li>
            </>
          ) : (
            PHARMA_LINKS.map((link) => (
              <li key={link.name}>
                <button type="button" onClick={() => onNavigate(link.path)} className={linkButtonClass}>
                  {link.name}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Column 4: site links */}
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
    </>
  );

  if (isPharma) {
    return (
      <footer id="app-footer" aria-label="Footer" className="bg-wise-ink text-wise-sage font-sans">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">{columns}</div>

          <div className="mt-10 pt-6 border-t border-wise-sage/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-wise-sage/60">
            <div>&copy; {currentYear} tech.bmjapps.in. All rights reserved.</div>
            <div className="flex items-center gap-1">
              Made for learning and safer healthcare.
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

        <div className="mt-10 pt-6 border-t border-sentry-cloud dark:border-sentry-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-zinc-500 dark:text-sentry-muted">
          <div>&copy; {currentYear} tech.bmjapps.in. All rights reserved.</div>
          <div className="flex items-center gap-1.5">
            Built with
            <Heart size={12} className="text-sentry-pink fill-current" />
            for the modern dev ecosystem.
          </div>
        </div>
      </div>
    </footer>
  );
}
