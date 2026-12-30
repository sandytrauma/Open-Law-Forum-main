"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import type { ActSections } from "@/constants/types";
import {
  BOOKMARKS_EVENT,
  getBookmarks,
  highlightSafe,
  stripHtml,
  toggleBookmark,
} from "@/lib/bookmarks";
import CommunityUpdatesPanel from "./CommunityUpdatesPanel";

const useDebounce = (value: string, delay: number): string => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

type ViewMode = "grid" | "list" | "feed";
type FontScale = "sm" | "base" | "lg";

interface PartFilter {
  id: string;
  label: string;
  match: (artNum: number | null) => boolean;
}

const PART_FILTERS: PartFilter[] = [
  { id: "all", label: "All Articles", match: () => true },
  { id: "preamble", label: "Preamble", match: (n) => n === 0 },
  { id: "union", label: "Union (1–4)", match: (n) => n !== null && n >= 1 && n <= 4 },
  { id: "citizenship", label: "Citizenship (5–11)", match: (n) => n !== null && n >= 5 && n <= 11 },
  { id: "rights", label: "Fundamental Rights (12–35)", match: (n) => n !== null && n >= 12 && n <= 35 },
  { id: "dpsp", label: "Directive Principles (36–51)", match: (n) => n !== null && n >= 36 && n <= 51 },
  { id: "union-gov", label: "Union Govt (52–151)", match: (n) => n !== null && n >= 52 && n <= 151 },
  { id: "states", label: "States (152–237)", match: (n) => n !== null && n >= 152 && n <= 237 },
  { id: "amend", label: "Amendments (368+)", match: (n) => n !== null && n >= 368 },
];

const parseArticleNumber = (val: string | number | undefined): number | null => {
  if (val === undefined || val === null) return null;
  const match = String(val).match(/^\d+/);
  return match ? Number(match[0]) : null;
};

type ConstitutionContentProps = {
  data: ActSections;
};

const ConstitutionContent: React.FC<ConstitutionContentProps> = ({ data }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [partId, setPartId] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [fontScale, setFontScale] = useState<FontScale>("base");
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const itemsPerPage = viewMode === "list" ? 40 : 24;
  const debouncedQuery = useDebounce(searchQuery, 200);

  const normalized = useMemo(
    () =>
      data.map((item, idx) => {
        const rawArt =
          item.article !== undefined && item.article !== null ? String(item.article) : String(idx);
        const artNum = parseArticleNumber(item.article);
        const isPreamble = artNum === 0 || String(item.title || "").toLowerCase() === "preamble";
        return {
          id: `coi-art-${rawArt}-${idx}`,
          articleLabel: isPreamble ? "Preamble" : `Article ${rawArt}`,
          shortBadge: isPreamble ? "Preamble" : `Art. ${rawArt}`,
          artNum,
          title: stripHtml(
            String(item.title || (isPreamble ? "Preamble to the Constitution" : `Article ${rawArt}`))
          ),
          description: stripHtml(String(item.description || "")).replace(/\n{3,}/g, "\n\n"),
        };
      }),
    [data]
  );

  useEffect(() => {
    const sync = () => setBookmarkedIds(new Set(getBookmarks().map((b) => b.id)));
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, partId, onlyBookmarked, viewMode]);

  const filtered = useMemo(() => {
    const activeFilter = PART_FILTERS.find((p) => p.id === partId) || PART_FILTERS[0];
    const q = debouncedQuery.trim().toLowerCase();
    const keywords = q.split(/\s+/).filter((w) => w.length >= 2);

    return normalized.filter((item) => {
      if (!activeFilter.match(item.artNum)) return false;
      if (onlyBookmarked && !bookmarkedIds.has(item.id)) return false;
      if (!q) return true;
      const haystack = `${item.articleLabel} ${item.title} ${item.description}`.toLowerCase();
      return keywords.every((kw) => haystack.includes(kw));
    });
  }, [normalized, partId, debouncedQuery, onlyBookmarked, bookmarkedIds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeIndex === null) return;
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev !== null && prev < filtered.length - 1 ? prev + 1 : prev
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, filtered.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const activeItem = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCopy = async (item: (typeof normalized)[number], e?: React.MouseEvent) => {
    e?.stopPropagation();
    const citation = `Constitution of India — ${item.articleLabel}: ${item.title}\n\n${item.description}`;
    try {
      await navigator.clipboard.writeText(citation);
      showToast(`Copied ${item.articleLabel}`);
    } catch {
      showToast("Copy failed");
    }
  };

  const handleBookmark = (item: (typeof normalized)[number], e?: React.MouseEvent) => {
    e?.stopPropagation();
    const added = toggleBookmark({
      id: item.id,
      source: "Constitution of India",
      code: "COI",
      label: item.articleLabel,
      title: item.title,
      description: item.description,
      href: "/constitution_articles",
    });
    showToast(added ? `Saved ${item.articleLabel}` : "Removed from Saved");
  };

  const fontSizeClass =
    fontScale === "sm"
      ? "text-sm leading-relaxed"
      : fontScale === "lg"
      ? "text-lg leading-loose"
      : "text-[15.5px] leading-7";

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 md:pb-12">
      <div className="glass-card rounded-2xl p-3 sm:p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          
          <div className="relative flex-1 min-w-0">
 
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Article number (e.g. 21, 32, 370) or keyword…"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              aria-label="Search articles"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          

          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            <button
              onClick={() => setOnlyBookmarked((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                onlyBookmarked
                  ? "bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300"
                  : "bg-background border-border text-foreground hover:bg-secondary"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? "fill-current" : ""}`} />
              Saved
            </button>

            <div className="inline-flex rounded-xl bg-background border border-border p-1">
              {(
                [
                  { mode: "grid" as ViewMode, icon: LayoutGrid, label: "Grid view" },
                  { mode: "list" as ViewMode, icon: List, label: "Compact list" },
                  { mode: "feed" as ViewMode, icon: BookOpen, label: "Reading feed" },
                ] as const
              ).map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  aria-label={label}
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === mode
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
                   <CommunityUpdatesPanel
  targetType="constitution"
  targetId="Constitution"
/>

        <div className="flex items-center gap-2 justify-between flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {PART_FILTERS.map((part) => (
              <button
                key={part.id}
                onClick={() => setPartId(part.id)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition ${
                  partId === part.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
                }`}
              >
                {part.label}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono text-muted-foreground ml-auto">
            {filtered.length.toLocaleString("en-IN")}{" "}
            {filtered.length === 1 ? "article" : "articles"}
          </p>
        </div>
      </div>

      {paginated.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 sm:p-12 text-center">
          <p className="font-serif text-lg font-bold text-foreground mb-1">
            No matching articles found
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Try switching to &ldquo;All Articles&rdquo; or searching another keyword.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setPartId("all");
              setOnlyBookmarked(false);
            }}
            className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
          {paginated.map((item, localIdx) => {
            const globalIdx = (currentPage - 1) * itemsPerPage + localIdx;
            const saved = bookmarkedIds.has(item.id);
            return (
              <article
                key={item.id}
                onClick={() => setActiveIndex(globalIdx)}
                className={`group glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer hover:-translate-y-0.5 hover:border-amber-500/50 transition-all duration-200 min-w-0 ${
                  item.artNum === 0
                    ? "sm:col-span-2 lg:col-span-3 2xl:col-span-4 border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/15"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        item.artNum === 0
                          ? "bg-amber-500 text-slate-950"
                          : "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {item.shortBadge}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => handleBookmark(item, e)}
                        aria-label="Bookmark article"
                        className={`p-1.5 rounded-lg transition ${
                          saved
                            ? "text-amber-500 bg-amber-500/10"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
                      </button>
                      <button
                        onClick={(e) => handleCopy(item, e)}
                        aria-label="Copy article"
                        className="p-1.5 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3
                    className={`font-serif font-bold text-foreground leading-snug mb-2 ${
                      item.artNum === 0 ? "text-xl" : "text-base line-clamp-2"
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: highlightSafe(item.title, debouncedQuery),
                    }}
                  />
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed text-muted-foreground ${
                      item.artNum === 0
                        ? "text-foreground/85 italic font-serif text-sm sm:text-base"
                        : "line-clamp-4"
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: highlightSafe(item.description, debouncedQuery),
                    }}
                  />
                </div>
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-primary">
                  <span>Read full article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </article>
            );
          })}
        </div>
      ) : viewMode === "list" ? (
        <div className="glass-card rounded-2xl divide-y divide-border overflow-hidden">
          {paginated.map((item, localIdx) => {
            const globalIdx = (currentPage - 1) * itemsPerPage + localIdx;
            const saved = bookmarkedIds.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => setActiveIndex(globalIdx)}
                className="px-3.5 sm:px-4 py-3.5 flex items-center gap-3 sm:gap-4 hover:bg-secondary/60 cursor-pointer transition"
              >
                <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 w-16 sm:w-20 shrink-0">
                  {item.shortBadge}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-semibold text-foreground truncate"
                    dangerouslySetInnerHTML={{
                      __html: highlightSafe(item.title, debouncedQuery),
                    }}
                  />
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => handleBookmark(item, e)}
                    className={`p-1.5 rounded-lg ${
                      saved ? "text-amber-500" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
                  </button>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-5">
          {paginated.map((item) => {
            const saved = bookmarkedIds.has(item.id);
            return (
              <article key={item.id} className="glass-card rounded-2xl p-5 sm:p-8">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400">
                    {item.articleLabel}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleBookmark(item, e)}
                      className={`p-2 rounded-lg transition ${
                        saved
                          ? "text-amber-500 bg-amber-500/10"
                          : "text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
                    </button>
                    <button
                      onClick={(e) => handleCopy(item, e)}
                      className="p-2 rounded-lg text-muted-foreground hover:bg-secondary transition"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3
                  className="font-serif text-lg sm:text-xl font-bold text-foreground mb-3"
                  dangerouslySetInnerHTML={{
                    __html: highlightSafe(item.title, debouncedQuery),
                  }}
                />
                <div
                  className="text-[14.5px] sm:text-[15.5px] leading-7 text-foreground/90 whitespace-pre-wrap break-words"
                  dangerouslySetInnerHTML={{
                    __html: highlightSafe(item.description, debouncedQuery),
                  }}
                />
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              setCurrentPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            disabled={currentPage === 1}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-card border border-border text-xs sm:text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40 transition"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="font-mono text-xs text-muted-foreground px-2">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            disabled={currentPage === totalPages}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-card border border-border text-xs sm:text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40 transition"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-3xl max-h-[90dvh] bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
          >
            <div className="px-4 sm:px-7 py-4 border-b border-border flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-primary text-primary-foreground">
                {activeItem.articleLabel}
              </span>
              <div className="flex items-center gap-1">
                <div className="hidden sm:inline-flex items-center rounded-full bg-secondary p-0.5 text-[11px] font-mono">
                  {(["sm", "base", "lg"] as FontScale[]).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontScale(sz)}
                      className={`px-2 py-1 rounded-full transition ${
                        fontScale === sz
                          ? "bg-card text-foreground shadow-sm font-bold"
                          : "text-muted-foreground"
                      }`}
                    >
                      {sz === "sm" ? "A-" : sz === "base" ? "A" : "A+"}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleBookmark(activeItem)}
                  className={`p-2 rounded-full transition ${
                    bookmarkedIds.has(activeItem.id)
                      ? "bg-amber-500/15 text-amber-500"
                      : "hover:bg-secondary text-muted-foreground"
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      bookmarkedIds.has(activeItem.id) ? "fill-current" : ""
                    }`}
                  />
                </button>
                <button
                  onClick={() => handleCopy(activeItem)}
                  className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveIndex(null)}
                  className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-8 overflow-y-auto thin-scroll flex-1">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">
                Constitution of India
              </p>
              <h2
                className="font-serif text-xl sm:text-3xl font-bold text-foreground leading-tight mb-5"
                dangerouslySetInnerHTML={{
                  __html: highlightSafe(activeItem.title, debouncedQuery),
                }}
              />
              <div
                className={`${fontSizeClass} text-foreground/90 whitespace-pre-wrap break-words`}
                dangerouslySetInnerHTML={{
                  __html: highlightSafe(activeItem.description, debouncedQuery),
                }}
              />
            </div>

            <div className="px-4 sm:px-7 py-3.5 border-t border-border bg-muted/40 flex items-center justify-between gap-2 safe-bottom">
              <button
                onClick={() => setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-card border border-border text-xs font-semibold text-foreground hover:bg-secondary disabled:opacity-40 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <span className="font-mono text-[11px] text-muted-foreground">
                {activeIndex + 1} / {filtered.length}
              </span>
              <button
                onClick={() =>
                  setActiveIndex((i) =>
                    i !== null && i < filtered.length - 1 ? i + 1 : i
                  )
                }
                disabled={activeIndex >= filtered.length - 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xl flex items-center gap-2 animate-fade-up">
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          {toast}
        </div>
      )}

      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-36 md:bottom-24 right-4 md:right-6 z-30 w-10 h-10 rounded-full glass-card flex items-center justify-center text-foreground hover:bg-secondary transition shadow-lg"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ConstitutionContent;