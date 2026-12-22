import React, { useEffect, useState } from "react";
import { Search, Sun, Moon, Menu, X, Terminal } from "lucide-react";

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onSearch: (query: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Navbar({
  currentPath,
  onNavigate,
  onSearch,
  darkMode,
  onToggleDarkMode,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isPharma = currentPath === "/pharma" || currentPath.startsWith("/pharma/");

  const navLinks = isPharma
    ? [
        { name: "Pharma Hub", path: "/pharma" },
        { name: "Calculator", path: "/pharma/cone-angle-calculator" },
        { name: "Dr. N. G. Sutar", path: "/pharma/prof/n-g-sutar" },
        { name: "Tech Home", path: "/" },
      ]
    : [
        { name: "Categories", path: "/categories" },
        { name: "Pharma", path: "/pharma" },
        { name: "About", path: "/about" },
        { name: "Contact", path: "/contact" },
      ];

  // Close the mobile menu and search when the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [currentPath]);

  // Close the mobile menu and search on Escape.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      onNavigate("/");
      setSearchOpen(false);
    }
  };

  const isLinkActive = (path: string) =>
    path === "/pharma"
      ? currentPath === "/pharma"
      : path === "/"
      ? currentPath === "/"
      : currentPath === path || currentPath.startsWith(`${path}/`);

  const iconButtonClass = isPharma
    ? "inline-flex h-10 w-10 items-center justify-center rounded-full text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer"
    : "inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-sentry-muted hover:text-white hover:bg-white/10 transition-colors cursor-pointer";

  const linkClass = (isActive: boolean) =>
    isPharma
      ? `px-4 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
          isActive
            ? "bg-wise-green-pale text-wise-ink-deep"
            : "text-wise-ink hover:bg-wise-green-pale/70"
        }`
      : `px-3 py-2.5 rounded-[8px] text-[13px] font-medium uppercase tracking-[0.2px] transition-colors cursor-pointer min-h-[40px] ${
          isActive
            ? "bg-white/10 text-white"
            : "text-sentry-muted hover:text-white hover:bg-white/5"
        }`;

  const mobileLinkClass = (isActive: boolean) =>
    isPharma
      ? `flex w-full items-center text-left px-4 py-3 rounded-full text-base font-semibold transition cursor-pointer min-h-[44px] ${
          isActive
            ? "bg-wise-green-pale text-wise-ink-deep"
            : "text-wise-ink hover:bg-wise-green-pale/70"
        }`
      : `flex w-full items-center text-left px-3 py-3 rounded-[8px] text-sm font-medium uppercase tracking-[0.2px] transition cursor-pointer min-h-[44px] ${
          isActive
            ? "bg-white/10 text-white"
            : "text-sentry-muted hover:text-white hover:bg-white/5"
        }`;

  return (
    <nav
      id="app-navbar"
      aria-label="Main navigation"
      className={
        isPharma
          ? "sticky top-0 z-50 w-full bg-wise-canvas border-b border-wise-ink/10 font-sans"
          : "sticky top-0 z-50 w-full border-b border-sentry-hairline bg-sentry-night/95 backdrop-blur-md font-ui text-white"
      }
    >
      <div
        className={
          isPharma
            ? "max-w-[1200px] mx-auto px-4 sm:px-8"
            : "max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8"
        }
      >
        <div className="flex items-center justify-between gap-2 h-16">
          {/* Logo */}
          {isPharma ? (
            <button
              type="button"
              onClick={() => onNavigate("/pharma")}
              className="flex shrink-0 items-center gap-2 cursor-pointer"
              aria-label="BMJ Tech Pharma home"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-wise-green text-wise-ink">
                <Terminal size={18} strokeWidth={2.5} />
              </span>
              <span className="font-display font-black tracking-[-0.02em] text-lg sm:text-xl text-wise-ink">
                BMJ<span className="font-semibold text-wise-ink-deep">.Tech</span>
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="flex shrink-0 items-center gap-2 cursor-pointer"
              aria-label="BMJ Tech home"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-white text-sentry-night">
                <Terminal size={18} strokeWidth={2.5} />
              </span>
              <span className="font-hero font-bold tracking-[-0.01em] text-lg sm:text-xl text-white">
                BMJ<span className="text-sentry-lime">.Tech</span>
              </span>
            </button>
          )}

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.name}
                type="button"
                onClick={() => onNavigate(link.path)}
                aria-current={isLinkActive(link.path) ? "page" : undefined}
                className={linkClass(isLinkActive(link.path))}
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Utilities */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              className={iconButtonClass}
              aria-label={searchOpen ? "Close search" : "Search posts"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className={iconButtonClass}
              aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className={`md:hidden ${iconButtonClass}`}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Floating search overlay */}
      {searchOpen && (
        <div
          className={
            isPharma
              ? "absolute top-16 left-0 w-full bg-wise-canvas border-b border-wise-ink/10 px-4 sm:px-8 py-4 font-sans"
              : "absolute top-16 left-0 w-full bg-sentry-night border-b border-sentry-hairline px-4 sm:px-6 py-4 shadow-xl"
          }
        >
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
            <label htmlFor="navbar-search-input" className="sr-only">
              Search articles
            </label>
            <input
              id="navbar-search-input"
              type="text"
              placeholder={isPharma ? "Search pharma guides..." : "Search articles, topics, or tags..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={
                isPharma
                  ? "flex-1 min-w-0 px-4 py-3 rounded-[12px] border border-wise-ink bg-wise-canvas text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 transition"
                  : "flex-1 min-w-0 px-3 py-2.5 rounded-[6px] border border-sentry-hairline bg-sentry-ink text-white placeholder:text-sentry-muted focus:outline-none focus:ring-2 focus:ring-[#9dc1f5] transition"
              }
              autoFocus
            />
            <button
              type="submit"
              className={
                isPharma
                  ? "shrink-0 px-5 sm:px-6 py-3 rounded-[24px] bg-wise-green text-wise-ink text-base font-semibold hover:bg-wise-green-active transition cursor-pointer min-h-[48px]"
                  : "shrink-0 px-4 py-2.5 rounded-[6px] bg-white text-sentry-ink text-[13px] font-bold uppercase tracking-[0.2px] hover:bg-sentry-press transition cursor-pointer"
              }
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile drawer navigation */}
      {mobileMenuOpen && (
        <div
          className={
            isPharma
              ? "md:hidden bg-wise-canvas border-b border-wise-ink/10 px-4 sm:px-8 pt-2 pb-4 space-y-1 font-sans"
              : "md:hidden bg-sentry-night border-b border-sentry-hairline px-4 sm:px-6 pt-2 pb-4 space-y-1"
          }
        >
          {navLinks.map((link) => (
            <button
              key={link.name}
              type="button"
              onClick={() => {
                onNavigate(link.path);
                setMobileMenuOpen(false);
              }}
              aria-current={isLinkActive(link.path) ? "page" : undefined}
              className={mobileLinkClass(isLinkActive(link.path))}
            >
              {link.name}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
