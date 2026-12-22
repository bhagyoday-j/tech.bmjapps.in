import React, { useState } from "react";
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
      onNavigate("/");
      setSearchOpen(false);
    }
  };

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

  const isLinkActive = (path: string) =>
    path === "/pharma"
      ? currentPath === "/pharma"
      : path === "/"
      ? currentPath === "/"
      : currentPath === path || currentPath.startsWith(`${path}/`);

  const iconButtonClass = isPharma
    ? "p-2.5 rounded-full text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer"
    : "p-2 rounded-[8px] text-sentry-muted hover:text-white hover:bg-white/10 transition-colors cursor-pointer";

  return (
    <nav
      id="app-navbar"
      className={
        isPharma
          ? "sticky top-0 z-50 w-full bg-wise-canvas border-b border-wise-ink/10 font-sans"
          : "sticky top-0 z-50 w-full border-b border-sentry-hairline bg-sentry-night/95 backdrop-blur-md font-ui text-white"
      }
    >
      <div
        className={
          isPharma
            ? "max-w-[1200px] mx-auto px-5 sm:px-8"
            : "max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8"
        }
      >
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          {isPharma ? (
            <button
              type="button"
              onClick={() => onNavigate("/pharma")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-wise-green text-wise-ink">
                <Terminal size={18} strokeWidth={2.5} />
              </span>
              <span className="font-display font-black tracking-[-0.02em] text-xl text-wise-ink">
                BMJ<span className="font-semibold text-wise-ink-deep">.Tech</span>
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-white text-sentry-night">
                <Terminal size={18} strokeWidth={2.5} />
              </span>
              <span className="font-hero font-bold tracking-[-0.01em] text-xl text-white">
                BMJ<span className="text-sentry-lime">.Tech</span>
              </span>
            </button>
          )}

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = isLinkActive(link.path);
              return (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className={
                    isPharma
                      ? `px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? "bg-wise-green-pale text-wise-ink-deep"
                            : "text-wise-ink hover:bg-wise-green-pale/70"
                        }`
                      : `px-3 py-2 rounded-[8px] text-[13px] font-medium uppercase tracking-[0.2px] transition-colors cursor-pointer ${
                          isActive
                            ? "bg-white/10 text-white"
                            : "text-sentry-muted hover:text-white hover:bg-white/5"
                        }`
                  }
                >
                  {link.name}
                </button>
              );
            })}
          </div>

          {/* Utilities */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className={iconButtonClass}
              aria-label="Search posts"
            >
              <Search size={20} />
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className={iconButtonClass}
              aria-label="Toggle themes"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden ${iconButtonClass}`}
              aria-label="Toggle mobile menu"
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
              ? "absolute top-16 left-0 w-full bg-wise-canvas border-b border-wise-ink/10 p-4 font-sans"
              : "absolute top-16 left-0 w-full bg-sentry-night border-b border-sentry-hairline p-4 shadow-xl"
          }
        >
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              placeholder={
                isPharma
                  ? "Search pharma guides..."
                  : "Search articles, topics, or tags..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={
                isPharma
                  ? "flex-1 px-4 py-3 rounded-[12px] border border-wise-ink bg-wise-canvas text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 transition"
                  : "flex-1 px-3 py-2 rounded-[6px] border border-sentry-hairline bg-sentry-ink text-white placeholder:text-sentry-muted focus:outline-none focus:ring-2 focus:ring-[#9dc1f5] transition"
              }
              autoFocus
            />
            <button
              type="submit"
              className={
                isPharma
                  ? "px-6 py-3 rounded-[24px] bg-wise-green text-wise-ink text-base font-semibold hover:bg-wise-green-active transition cursor-pointer min-h-[48px]"
                  : "px-4 py-2 rounded-[6px] bg-white text-sentry-ink text-[13px] font-bold uppercase tracking-[0.2px] hover:bg-sentry-press transition cursor-pointer"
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
              ? "md:hidden bg-wise-canvas border-b border-wise-ink/10 px-5 pt-2 pb-4 space-y-1 font-sans"
              : "md:hidden bg-sentry-night border-b border-sentry-hairline px-4 pt-2 pb-4 space-y-1"
          }
        >
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.path);
            return (
              <button
                key={link.name}
                type="button"
                onClick={() => {
                  onNavigate(link.path);
                  setMobileMenuOpen(false);
                }}
                className={
                  isPharma
                    ? `block w-full text-left px-4 py-2.5 rounded-full text-base font-semibold transition cursor-pointer ${
                        isActive
                          ? "bg-wise-green-pale text-wise-ink-deep"
                          : "text-wise-ink hover:bg-wise-green-pale/70"
                      }`
                    : `block w-full text-left px-3 py-2.5 rounded-[8px] text-sm font-medium uppercase tracking-[0.2px] transition cursor-pointer ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-sentry-muted hover:text-white hover:bg-white/5"
                      }`
                }
              >
                {link.name}
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}
