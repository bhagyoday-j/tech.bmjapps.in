import React, { useEffect, useState } from "react";
import { Search, Sun, Moon, Menu, X, Terminal, Pill, LogOut } from "lucide-react";
import { AuthUser } from "../lib/api";
import { LOGIN_ENABLED } from "../lib/featureFlags";

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onSearch: (query: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export default function Navbar({
  currentPath,
  onNavigate,
  onSearch,
  darkMode,
  onToggleDarkMode,
  user = null,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isPharma = currentPath === "/pharma" || currentPath.startsWith("/pharma/");
  // The Arogya Kundali page has a dark theme; apply dark navbar styles only there.
  const isArogyaPage = currentPath === "/pharma/arogya-kundali";

  // Tech and Pharma navigation are fully isolated from each other.
  const navLinks = isPharma
    ? [
        { name: "Pharma Hub", path: "/pharma" },
        { name: "Tools", path: "/pharma#pharma-tools" },
        { name: "Ayurvedic Arogya Kundali", path: "/pharma/arogya-kundali" },
        ...(user
          ? [
              {
                name: user.role === "admin" ? "Admin" : "Profile",
                path: user.role === "admin" ? "/pharma/admin" : "/pharma/prof/n-g-sutar",
              },
            ]
          : LOGIN_ENABLED
          ? [
              { name: "Login", path: "/pharma/login" },
              { name: "Sign Up", path: "/pharma/signup" },
            ]
          : []),
      ]
    : [
        { name: "Categories", path: "/categories" },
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
      setSearchOpen(false);
    }
  };

  const handleLinkClick = (path: string) => {
    if (path === "#logout") {
      onLogout?.();
      setMobileMenuOpen(false);
      return;
    }
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const isLinkActive = (path: string) => {
    if (path === "#logout") return false;
    if (path.includes("#")) {
      const base = path.split("#")[0];
      const isToolPage =
        currentPath === "/pharma/cone-angle-calculator" ||
        (currentPath.startsWith("/pharma/") &&
          currentPath !== "/pharma/prof/n-g-sutar" &&
          currentPath !== "/pharma/login" &&
          currentPath !== "/pharma/signup" &&
          currentPath !== "/pharma/admin" &&
          currentPath !== "/pharma/arogya-kundali" &&
          currentPath.split("/").filter(Boolean).length === 2);
      return base === "/pharma" ? isToolPage : false;
    }
    if (path === "/pharma") return currentPath === "/pharma";
    if (path === "/") return currentPath === "/";
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const iconButtonClass = isPharma
    ? `inline-flex h-10 w-10 items-center justify-center rounded-full text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer ${
        isArogyaPage ? "dark:text-[#dbe7dc] dark:hover:bg-[#1f332a]" : ""
      }`
    : "inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-sentry-muted hover:text-white hover:bg-white/10 transition-colors cursor-pointer";

  const linkClass = (isActive: boolean) =>
    isPharma
      ? `px-4 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
          isActive
            ? `bg-wise-green-pale text-wise-ink-deep ${
                isArogyaPage ? "dark:bg-[#243f33] dark:text-[#d7ecd9]" : ""
              }`
            : `text-wise-ink hover:bg-wise-green-pale/70 ${
                isArogyaPage ? "dark:text-[#c7d6ca] dark:hover:bg-[#1f332a]" : ""
              }`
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
            ? `bg-wise-green-pale text-wise-ink-deep ${
                isArogyaPage ? "dark:bg-[#243f33] dark:text-[#d7ecd9]" : ""
              }`
            : `text-wise-ink hover:bg-wise-green-pale/70 ${
                isArogyaPage ? "dark:text-[#c7d6ca] dark:hover:bg-[#1f332a]" : ""
              }`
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
          ? `sticky top-0 z-50 w-full bg-wise-canvas border-b border-wise-ink/10 font-sans ${
              isArogyaPage ? "dark:bg-[#101a15] dark:border-[#2c3e33]" : ""
            }`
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
              aria-label="Pharma home"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-wise-green text-wise-ink">
                <Pill size={18} strokeWidth={2.5} />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="flex shrink-0 items-center gap-2 cursor-pointer"
              aria-label="Home"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-white text-sentry-night">
                <Terminal size={18} strokeWidth={2.5} />
              </span>
            </button>
          )}

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.name}
                type="button"
                onClick={() => handleLinkClick(link.path)}
                aria-current={isLinkActive(link.path) ? "page" : undefined}
                className={linkClass(isLinkActive(link.path))}
              >
                {link.name}
              </button>
            ))}
            {isPharma && user && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className={linkClass(false)}
                aria-label="Log out"
              >
                <span className="inline-flex items-center gap-1.5">
                  <LogOut size={15} /> Logout
                </span>
              </button>
            )}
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
              ? `absolute top-16 left-0 w-full bg-wise-canvas border-b border-wise-ink/10 px-4 sm:px-8 py-4 font-sans ${
                  isArogyaPage ? "dark:bg-[#101a15] dark:border-[#2c3e33]" : ""
                }`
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
                  ? `flex-1 min-w-0 px-4 py-3 rounded-[12px] border border-wise-ink bg-wise-canvas text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 transition ${
                      isArogyaPage
                        ? "dark:border-[#3a5044] dark:bg-[#17241e] dark:text-[#e4efe5] dark:placeholder:text-[#8fa095]"
                        : ""
                    }`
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
              ? `md:hidden bg-wise-canvas border-b border-wise-ink/10 px-4 sm:px-8 pt-2 pb-4 space-y-1 font-sans ${
                  isArogyaPage ? "dark:bg-[#101a15] dark:border-[#2c3e33]" : ""
                }`
              : "md:hidden bg-sentry-night border-b border-sentry-hairline px-4 sm:px-6 pt-2 pb-4 space-y-1"
          }
        >
          {navLinks.map((link) => (
            <button
              key={link.name}
              type="button"
              onClick={() => handleLinkClick(link.path)}
              aria-current={isLinkActive(link.path) ? "page" : undefined}
              className={mobileLinkClass(isLinkActive(link.path))}
            >
              {link.name}
            </button>
          ))}
          {isPharma && user && onLogout && (
            <button
              type="button"
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              className={mobileLinkClass(false)}
            >
              <span className="inline-flex items-center gap-2">
                <LogOut size={16} /> Logout
              </span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
