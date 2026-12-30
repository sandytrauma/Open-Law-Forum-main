"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { CentralActIndexItem } from "@/constants/types";
import { stripHtml } from "@/lib/bookmarks";
import CommunityUpdatesPanel from "@/components/CommunityUpdatesPanel";

interface ParagraphObj {
  text?: string;
  contains?: Array<string | ParagraphObj>;
  [key: string]: unknown;
}

interface ActDetail {
  "Act Title"?: string;
  "Act ID"?: string;
  "Enactment Date"?: string;
  "Act Definition"?: string | { text?: string; [key: string]: unknown } | Array<string | { text?: string }>;
  Chapters?: Record<
    string,
    {
      ID?: string;
      Name?: string;
      Sections?: Record<
        string,
        {
          heading?: string;
          paragraphs?: Record<string, string | ParagraphObj>;
        }
      >;
    }
  >;
}

const ERA_FILTERS = [
  { id: "all", label: "All Eras", match: () => true },
  { id: "pre1950", label: "Pre-1950", match: (y: number | null) => y !== null && y < 1950 },
  { id: "1950-1979", label: "1950–1979", match: (y: number | null) => y !== null && y >= 1950 && y <= 1979 },
  { id: "1980-1999", label: "1980–1999", match: (y: number | null) => y !== null && y >= 1980 && y <= 1999 },
  { id: "2000plus", label: "2000–Present", match: (y: number | null) => y !== null && y >= 2000 },
];

type SortMode = "newest" | "oldest" | "az";

function extractDefinition(def: ActDetail["Act Definition"]): string {
  if (!def) return "";
  if (typeof def === "string") return stripHtml(def);
  if (Array.isArray(def)) {
    return def
      .map((item) => (typeof item === "string" ? item : item?.text || ""))
      .filter(Boolean)
      .join(" ");
  }
  if (typeof def === "object" && typeof def.text === "string") {
    return stripHtml(def.text);
  }
  return "";
}

function renderParagraphNode(node: string | ParagraphObj, keyPrefix: string): React.ReactNode {
  if (typeof node === "string") {
    return (
      <p key={keyPrefix} className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
        {stripHtml(node)}
      </p>
    );
  }
  return (
    <div key={keyPrefix} className="space-y-2">
      {node.text && (
        <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
          {stripHtml(String(node.text))}
        </p>
      )}
      {Array.isArray(node.contains) && node.contains.length > 0 && (
        <div className="pl-4 border-l-2 border-primary/20 space-y-2 mt-2">
          {node.contains.map((child, idx) =>
            renderParagraphNode(child, `${keyPrefix}-${idx}`)
          )}
        </div>
      )}
    </div>
  );
}

export default function CentralActsPage() {
  const [index, setIndex] = useState<CentralActIndexItem[]>([]);
  const [loadingIndex, setLoadingIndex] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [era, setEra] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedMeta, setSelectedMeta] = useState<CentralActIndexItem | null>(null);
  const [selectedAct, setSelectedAct] = useState<ActDetail | null>(null);
  const [loadingAct, setLoadingAct] = useState(false);
  const [openChapterKey, setOpenChapterKey] = useState<string | null>(null);

  const itemsPerPage = 24;

  useEffect(() => {
    const loadIndex = async () => {
      try {
        setLoadingIndex(true);
        const res = await fetch("/data/central_acts_index.json");
        if (!res.ok) throw new Error("Could not load Central Acts index.");
        const data: CentralActIndexItem[] = await res.json();
        setIndex(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load acts.");
      } finally {
        setLoadingIndex(false);
      }
    };
    loadIndex();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, era, sortMode]);

  const filtered = useMemo(() => {
    const eraFilter = ERA_FILTERS.find((e) => e.id === era) || ERA_FILTERS[0];
    const q = searchQuery.trim().toLowerCase();

    const list = index.filter((item) => {
      if (!eraFilter.match(item.year)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortMode === "az") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortMode === "oldest") {
      sorted.sort((a, b) => (a.year || 9999) - (b.year || 9999));
    } else {
      sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
    }
    return sorted;
  }, [index, searchQuery, era, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const openAct = async (meta: CentralActIndexItem) => {
    setSelectedMeta(meta);
    setSelectedAct(null);
    setOpenChapterKey(null);
    setLoadingAct(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const res = await fetch(`/data/annotatedcentralacts_data/${meta.file}`);
      if (!res.ok) throw new Error("Failed to fetch act text.");
      const data: ActDetail = await res.json();
      setSelectedAct(data);
      const firstKey = data.Chapters ? Object.keys(data.Chapters)[0] : null;
      if (firstKey) setOpenChapterKey(firstKey);
    } catch {
      setSelectedAct(null);
    } finally {
      setLoadingAct(false);
    }
  };

  if (selectedMeta) {
    const chapters = selectedAct?.Chapters ? Object.entries(selectedAct.Chapters) : [];
    const defText = selectedAct ? extractDefinition(selectedAct["Act Definition"]) : "";

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-16">
        <button
          onClick={() => {
            setSelectedMeta(null);
            setSelectedAct(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border text-xs font-semibold text-foreground hover:bg-secondary transition mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Central Acts
        </button>

    

        <div className="glass-card rounded-3xl p-6 sm:p-8 mb-6">
          
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-primary text-primary-foreground">
              Act ID: {selectedMeta.id}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs px-3 py-1 rounded-full bg-secondary text-secondary-foreground">
              <Calendar className="w-3 h-3" /> {selectedMeta.date}
            </span>
          </div>
          
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-foreground leading-tight">
            {selectedMeta.title}
          </h1>
          {defText && (
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
              {defText}
            </p>
          )}
        </div>

           <CommunityUpdatesPanel
  targetType="central_act"
  targetId={selectedMeta.file}
/>

        {loadingAct ? (
          <div className="glass-card rounded-3xl p-14 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <p className="text-sm font-medium">Loading full Act chapters…</p>
          </div>
        ) : chapters.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-3">
            <Sparkles className="w-7 h-7 text-amber-500 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-foreground">
              Detailed chapters are not indexed yet
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Ask our floating <strong className="text-foreground">LegalTai AI</strong> assistant about specific provisions of {selectedMeta.title}.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {chapters.map(([key, chapter]) => {
              const isExpanded = openChapterKey === key;
              const sections = chapter.Sections ? Object.entries(chapter.Sections) : [];
              return (
                <div key={key} className="glass-card rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setOpenChapterKey(isExpanded ? null : key)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-secondary/50 transition"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold block">
                        Chapter {chapter.ID || key}
                      </span>
                      <h2 className="font-serif text-base sm:text-lg font-bold text-foreground">
                        {chapter.Name || `Chapter ${key}`}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
                        {sections.length} {sections.length === 1 ? "section" : "sections"}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 border-t border-border space-y-4 bg-background/50">
                      {sections.map(([sKey, section]) => (
                        <div
                          key={sKey}
                          className="p-4 rounded-xl bg-card border border-border space-y-2.5"
                        >
                          <h3 className="font-serif font-bold text-sm sm:text-base text-primary">
                            {section.heading || `Section ${sKey}`}
                          </h3>
                          <div className="space-y-2">
                            {section.paragraphs &&
                              Object.entries(section.paragraphs).map(([pKey, pVal]) =>
                                renderParagraphNode(pVal, `${sKey}-${pKey}`)
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-16">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5" /> Instant Archive Index
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            Central Acts Explorer
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Fast, searchable access to {index.length || 858} Indian Central Acts — full text loads on demand and caches offline.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-card rounded-2xl p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Act name, year, or Act ID…"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort acts"
            className="px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="az">Alphabetical (A–Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {ERA_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setEra(f.id)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition ${
                  era === f.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {filtered.length} acts found
          </span>
        </div>
      </div>

      {error ? (
        <div className="glass-card rounded-2xl p-10 text-center text-destructive text-sm">
          {error}
        </div>
      ) : loadingIndex ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 h-36 animate-pulse-soft" />
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-muted-foreground">
          No Central Acts match your current search and era filter.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginated.map((item) => (
              <button
                key={item.file}
                onClick={() => openAct(item)}
                className="group text-left glass-card rounded-2xl p-5 flex flex-col justify-between hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                      {item.year || "Act"}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground truncate">
                      {item.id}
                    </span>
                  </div>
                  <h2 className="font-serif text-base font-bold text-foreground leading-snug line-clamp-2 mb-2">
                    {item.title}
                  </h2>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" /> {item.date}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {item.chapterCount > 0 ? `${item.chapterCount} chapters` : "Metadata indexed"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Read <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium disabled:opacity-40 hover:bg-secondary transition"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="font-mono text-xs text-muted-foreground">
                Page {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium disabled:opacity-40 hover:bg-secondary transition"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
