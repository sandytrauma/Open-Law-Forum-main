"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  ChevronDown,
  Menu,
  Moon,
  Scale,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  Central_ActsLink,
  DocAnalyzerLink,
  constitutionLink,
  forumLink,
  homeLink,
  savedLink,
  sectionSublinks,
} from "@/constants/navLinks";
import { useTheme } from "@/components/ThemeProvider";
import { BOOKMARKS_EVENT, getBookmarks } from "@/lib/bookmarks";
import CommandPalette from "@/components/CommandPalette";

const Header: React.FC = () => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setBookmarkCount(getBookmarks().length);
    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<unknown[]>;
      setBookmarkCount(
        Array.isArray(custom.detail) ? custom.detail.length : getBookmarks().length
      );
    };
    window.addEventListener(BOOKMARKS_EVENT, onUpdate);
    return () => window.removeEventListener(BOOKMARKS_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname?.startsWith(path);

  const isAnySectionActive = sectionSublinks.some((s) => pathname?.startsWith(s.path));

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? "glass-surface shadow-sm"
            : "bg-background/85 backdrop-blur-md border-b border-border/60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <Scale className="w-5 h-5" />
            </span>
            <div className="leading-none min-w-0">
              <span className="font-serif font-bold text-sm sm:text-base lg:text-lg tracking-tight text-foreground block truncate">
                Open Law Forum
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground hidden sm:block">
                Indian Legal PWA
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {[homeLink, constitutionLink, Central_ActsLink, DocAnalyzerLink, forumLink].map(
              (item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] xl:text-sm font-medium whitespace-nowrap transition ${
                    isActive(item.path)
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/80 hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {item.shortName || item.name}
                </Link>
              )
            )}

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((p) => !p)}
                className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] xl:text-sm font-medium whitespace-nowrap transition ${
                  isAnySectionActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/80 hover:text-foreground hover:bg-secondary"
                }`}
                aria-expanded={dropdownOpen}
              >
                Codes
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-[420px] xl:w-[460px] glass-card rounded-2xl p-3 shadow-2xl grid grid-cols-2 gap-1.5 animate-fade-up">
                  {sectionSublinks.map((sub) => (
                    <Link
                      key={sub.path}
                      href={sub.path}
                      className={`p-2.5 rounded-xl transition flex flex-col gap-0.5 ${
                        isActive(sub.path)
                          ? "bg-primary/10 border border-primary/30"
                          : "hover:bg-secondary"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {sub.code}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {sub.countLabel}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-foreground leading-snug">
                        {sub.name}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/80 hover:bg-secondary text-muted-foreground text-xs font-medium border border-border transition"
              aria-label="Quick search"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Quick jump</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-background border border-border">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => setPaletteOpen(true)}
              className="sm:hidden p-2 rounded-full hover:bg-secondary text-foreground transition"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href={savedLink.path}
              className={`relative p-2 rounded-full transition ${
                isActive(savedLink.path)
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-secondary text-foreground"
              }`}
              aria-label="Saved bookmarks"
            >
              <Bookmark className="w-4 h-4" />
              {bookmarkCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                  {bookmarkCount > 99 ? "99+" : bookmarkCount}
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-secondary text-foreground transition"
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden p-2 rounded-full hover:bg-secondary text-foreground transition"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl px-4 py-4 space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto thin-scroll animate-fade-up safe-bottom">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[homeLink, constitutionLink, Central_ActsLink, DocAnalyzerLink, forumLink, savedLink].map(
                (item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition ${
                      isActive(item.path)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              )}
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-2 px-1">
                Major Codes &amp; Acts
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {sectionSublinks.map((sub) => (
                  <Link
                    key={sub.path}
                    href={sub.path}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      isActive(sub.path)
                        ? "bg-primary/10 border-primary/40"
                        : "bg-card border-border hover:bg-secondary"
                    }`}
                  >
                    <span className="font-mono text-xs font-bold text-primary block">
                      {sub.code}
                    </span>
                    <span className="text-xs text-foreground line-clamp-1">{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
};

export default Header;