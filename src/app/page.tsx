"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  FileSearch,
  Landmark,
  MessageSquare,
  Scale,
  ShieldCheck,
  Sparkles,
  WifiOff,
  ChevronRight,
} from "lucide-react";
import Modal from "@/components/Modal";
import {
  Central_ActsLink,
  DocAnalyzerLink,
  constitutionLink,
  forumLink,
  savedLink,
  sectionSublinks,
} from "@/constants/navLinks";
import { BOOKMARKS_EVENT, getBookmarks } from "@/lib/bookmarks";
import type { BookmarkItem } from "@/constants/types";

const PRIVACY_POLICY = `At Open Law Forum, we respect and value your privacy. This platform provides general legal awareness and educational access to the Constitution of India, 858 Central Acts, and major statutory codes.

1. Local-First Data
Bookmarks, theme preferences, and offline caches are stored locally on your device via browser localStorage and Service Worker Cache Storage. We do not collect sensitive personal identifiers.

2. AI Features
When you submit a query to LegalTai AI or the Legal Doc Analyzer, the text you enter is sent to the configured AI endpoint solely to generate your summary or educational response. Do not paste confidential or privileged client documents.

3. Contact
Questions or feedback: sksandeep443@gmail.com`;

const CONTENT_POLICY = `Welcome to Open Law Forum. All materials on this platform are offered free of charge for general educational and informational reference only.

1. Not Legal Advice
Nothing on this portal constitutes legal advice or creates an advocate-client relationship. Always verify current amendments through official Gazette publications and consult a qualified advocate for specific legal matters.

2. Accuracy
While we strive to keep statutory texts readable and accurate, laws are amended periodically. Users are responsible for verifying authoritative text from official government sources.

3. Jurisdiction
This platform operates under the laws of India, with exclusive jurisdiction in New Delhi.`;

const CATEGORY_BADGES: Record<string, string> = {
  criminal: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
  civil: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
  family: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20",
  commercial: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  transport: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
};

const STATS = [
  { label: "Constitutional Articles", value: "465", icon: Landmark },
  { label: "Central Acts Archive", value: "858", icon: BookOpen },
  { label: "Major Coded Sections", value: "1,585+", icon: Scale },
  { label: "Offline-Ready PWA", value: "100%", icon: WifiOff },
];

export default function HomePage() {
  const [policyType, setPolicyType] = useState<"privacy" | "content" | null>(null);
  const [recentBookmarks, setRecentBookmarks] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    const sync = () => setRecentBookmarks(getBookmarks().slice(0, 3));
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-mesh border-b border-border/60">
        <div className="absolute inset-0 subtle-grid opacity-70 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-20 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-surface text-xs font-semibold text-foreground shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Installable Indian Legal Reference &amp; AI Assistant</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-foreground leading-[1.08]">
              Indian Law,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-600 to-emerald-600 dark:from-amber-300 dark:via-amber-500 dark:to-sky-400">
                Reimagined
              </span>{" "}
              for Instant Clarity
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Read the Constitution of India, browse 858 Central Acts, jump to any IPC, CrPC, or CPC section, bookmark clauses offline, and simplify complex legal drafts with AI.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={constitutionLink.path}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-lg hover:opacity-95 hover:-translate-y-0.5 transition"
              >
                <Landmark className="w-4 h-4" />
                Explore Constitution
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={Central_ActsLink.path}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass-card text-foreground text-sm font-semibold hover:bg-secondary hover:-translate-y-0.5 transition"
              >
                <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Browse 858 Central Acts
              </Link>
              <Link
                href={DocAnalyzerLink.path}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border bg-card/70 text-foreground text-sm font-semibold hover:bg-secondary transition"
              >
                <FileSearch className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                AI Doc Analyzer
              </Link>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="glass-card rounded-2xl p-4 sm:p-5 flex items-center gap-3.5"
              >
                <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-foreground leading-none">
                    {value}
                  </p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-1">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Constitution Spotlight + Tools Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Preamble Card */}
          <Link
            href={constitutionLink.path}
            className="lg:col-span-2 group relative overflow-hidden rounded-3xl p-7 sm:p-9 bg-primary text-primary-foreground shadow-xl flex flex-col justify-between min-h-[260px]"
          >
            <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-amber-200 mb-4">
                <Landmark className="w-3.5 h-3.5" /> Supreme Law of India
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight mb-3">
                The Constitution of India
              </h2>
              <p className="font-serif italic text-sm sm:text-base opacity-90 leading-relaxed max-w-2xl">
                &ldquo;We, the People of India, having solemnly resolved to constitute India into a Sovereign Socialist Secular Democratic Republic and to secure to all its citizens: Justice, Liberty, Equality and Fraternity…&rdquo;
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-amber-300">
              <span>Read Preamble &amp; all 465 Articles</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Stacked Quick Tools */}
          <div className="flex flex-col gap-5">
            <Link
              href={DocAnalyzerLink.path}
              className="group glass-card rounded-3xl p-6 flex-1 flex flex-col justify-between hover:border-emerald-500/40 transition"
            >
              <div>
                <span className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <FileSearch className="w-5 h-5" />
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground mb-1">
                  Legal Doc Analyzer
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Paste contracts, notices, or agreements to extract clauses, cited acts, and plain-language risks.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Open analyzer <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>

            <Link
              href={forumLink.path}
              className="group glass-card rounded-3xl p-6 flex-1 flex flex-col justify-between hover:border-amber-500/40 transition"
            >
              <div>
                <span className="w-10 h-10 rounded-xl bg-amber-500/12 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
                  <MessageSquare className="w-5 h-5" />
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground mb-1">
                  Public Legal Forum
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Discuss statutes, share interpretations, and collaborate with learners and citizens.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                Join discussions <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Major Codes Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 font-semibold mb-1">
              Core Statutes
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
              Major Codes &amp; Acts
            </h2>
          </div>
          <Link
            href={Central_ActsLink.path}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all 858 Central Acts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sectionSublinks.map((sub) => (
            <Link
              key={sub.path}
              href={sub.path}
              className="group glass-card rounded-2xl p-5 flex flex-col justify-between hover:-translate-y-1 hover:border-primary/40 transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      CATEGORY_BADGES[sub.category] || ""
                    }`}
                  >
                    {sub.code}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {sub.countLabel}
                  </span>
                </div>
                <h3 className="font-serif text-base font-bold text-foreground leading-snug mb-1.5">
                  {sub.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {sub.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-primary">
                <span>Open code</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Bookmarked Shelf */}
      {recentBookmarks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
          <div className="flex items-end justify-between mb-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 font-semibold mb-1">
                Offline Library
              </p>
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Recently Saved Clauses
              </h2>
            </div>
            <Link
              href={savedLink.path}
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Manage all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentBookmarks.map((b) => (
              <Link
                key={b.id}
                href={b.href}
                className="glass-card rounded-2xl p-5 hover:border-amber-500/40 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    {b.code} • {b.label}
                  </span>
                  <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-current" />
                </div>
                <p className="font-serif font-bold text-sm text-foreground line-clamp-1 mb-1">
                  {b.title}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {b.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Disclaimer & Policy Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground max-w-2xl">
              <strong className="text-foreground">Informational Notice:</strong> Open Law Forum is an educational portal covering the Constitution of India and Central Acts. It does not provide formal legal advice.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setPolicyType("privacy")}
              className="px-3.5 py-1.5 rounded-full border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setPolicyType("content")}
              className="px-3.5 py-1.5 rounded-full border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition"
            >
              Content Policy
            </button>
          </div>
        </div>
      </section>

      {policyType && (
        <Modal
          onClose={() => setPolicyType(null)}
          title={policyType === "privacy" ? "Privacy Policy" : "Content Policy"}
          policyContent={policyType === "privacy" ? PRIVACY_POLICY : CONTENT_POLICY}
        />
      )}
    </div>
  );
}
