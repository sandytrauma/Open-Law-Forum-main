"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Trash2,
} from "lucide-react";
import {
  BOOKMARKS_EVENT,
  clearAllBookmarks,
  getBookmarks,
  removeBookmark,
} from "@/lib/bookmarks";
import type { BookmarkItem } from "@/constants/types";

export default function SavedPage() {
  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setItems(getBookmarks());
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleCopy = async (item: BookmarkItem) => {
    try {
      await navigator.clipboard.writeText(
        `${item.source} — ${item.label}: ${item.title}\n\n${item.description}`
      );
      notify(`Copied ${item.label}`);
    } catch {
      notify("Copy failed");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold mb-3">
            <Bookmark className="w-3.5 h-3.5 fill-current" /> Offline Library
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            Saved Articles &amp; Sections
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Stored locally in your browser — available anytime, even without an internet connection.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={() => {
              clearAllBookmarks();
              notify("Cleared all saved items");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-card hover:bg-destructive/10 hover:text-destructive text-xs font-semibold text-muted-foreground transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl p-14 text-center space-y-4">
          <Bookmark className="w-10 h-10 text-muted-foreground/40 mx-auto" />
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground">
              Your offline shelf is empty
            </h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Tap the bookmark icon on any Constitutional Article or statutory section to save it here for instant offline study.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/constitution_articles"
              className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold inline-flex items-center gap-2"
            >
              Browse Constitution <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/section_ipc"
              className="px-5 py-2.5 rounded-full bg-card border border-border text-foreground text-sm font-semibold hover:bg-secondary transition"
            >
              Browse IPC
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="glass-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                    {item.code} • {item.label}
                  </span>
                  <span className="text-xs text-muted-foreground">{item.source}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleCopy(item)}
                    className="p-2 rounded-lg hover:bg-secondary text-muted-foreground transition"
                    aria-label="Copy citation"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      removeBookmark(item.id);
                      notify("Removed bookmark");
                    }}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h2 className="font-serif text-lg font-bold text-foreground mb-2">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {item.description}
              </p>
              <div className="mt-4 pt-3 border-t border-border/60">
                <Link
                  href={item.href}
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  Open {item.code} reader <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xl flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          {toast}
        </div>
      )}
    </div>
  );
}
