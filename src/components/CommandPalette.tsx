"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Bookmark,
  FileSearch,
  Landmark,
  MessageSquare,
  Moon,
  Scale,
  Search,
  Sun,
  Home,
  ArrowRight,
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

interface CommandItem {
  id: string;
  label: string;
  description: string;
  group: string;
  badge?: string;
  href?: string;
  action?: () => void;
  icon: React.ReactNode;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "home",
        label: homeLink.name,
        description: "Dashboard, featured codes & quick search",
        group: "Core",
        href: homeLink.path,
        icon: <Home className="w-4 h-4" />,
      },
      {
        id: "constitution",
        label: "Constitution of India",
        description: constitutionLink.description || "",
        group: "Core",
        badge: constitutionLink.countLabel,
        href: constitutionLink.path,
        icon: <Landmark className="w-4 h-4" />,
      },
      {
        id: "central-acts",
        label: "Central Acts Explorer",
        description: Central_ActsLink.description || "",
        group: "Core",
        badge: Central_ActsLink.countLabel,
        href: Central_ActsLink.path,
        icon: <BookOpen className="w-4 h-4" />,
      },
      {
        id: "doc-analyzer",
        label: "Legal Doc Analyzer",
        description: DocAnalyzerLink.description || "",
        group: "Tools",
        badge: "AI",
        href: DocAnalyzerLink.path,
        icon: <FileSearch className="w-4 h-4" />,
      },
      {
        id: "forum",
        label: "Public Legal Forum",
        description: forumLink.description || "",
        group: "Tools",
        href: forumLink.path,
        icon: <MessageSquare className="w-4 h-4" />,
      },
      {
        id: "saved",
        label: "Saved Bookmarks",
        description: savedLink.description || "",
        group: "Tools",
        badge: "Offline",
        href: savedLink.path,
        icon: <Bookmark className="w-4 h-4" />,
      },
      ...sectionSublinks.map((sub) => ({
        id: sub.code.toLowerCase(),
        label: sub.name,
        description: sub.description,
        group: "Major Codes & Acts",
        badge: sub.code,
        href: sub.path,
        icon: <Scale className="w-4 h-4" />,
      })),
      {
        id: "toggle-theme",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        description: "Toggle between editorial ivory paper and obsidian dark mode",
        group: "Preferences",
        action: toggleTheme,
        icon: theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      },
    ],
    [theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        (i.badge && i.badge.toLowerCase().includes(q)) ||
        i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((item) => {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  const runItem = (item: CommandItem) => {
    onClose();
    if (item.action) {
      item.action();
    } else if (item.href) {
      router.push(item.href);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl glass-card rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Constitution, IPC, CrPC, Central Acts, Analyzer…"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto thin-scroll p-2">
          {groups.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No matching legal pages found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-3 last:mb-0">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {groupName}
                </p>
                <div className="space-y-0.5">
                  {groupItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => runItem(item)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-secondary/80 transition group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-primary/10 dark:bg-primary/15 text-primary flex items-center justify-center shrink-0">
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground truncate">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.description}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-border bg-muted/40 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Navigate instantly across Open Law Forum</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
