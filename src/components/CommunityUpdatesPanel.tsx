"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpenCheck,
  ExternalLink,
  Loader2,
  Plus,
  Send,
  User,
  X,
} from "lucide-react";

export type ContributionTargetType = "constitution" | "central_act" | "section";
export type ContributionUpdateType =
  | "amendment"
  | "case_note"
  | "correction"
  | "new_section";

interface LegalContribution {
  id: number;
  target_type: ContributionTargetType;
  target_id: string;
  section_ref: string;
  update_type: ContributionUpdateType;
  content: string;
  source_url: string | null;
  contributor: string;
  status: string;
  timestamp: string;
}

interface CommunityUpdatesPanelProps {
  targetType: ContributionTargetType;
  targetId: string;
  defaultSectionRef?: string;
  heading?: string;
}

const UPDATE_TYPE_LABELS: Record<ContributionUpdateType, string> = {
  amendment: "Amendment",
  case_note: "Case Note",
  correction: "Correction",
  new_section: "New Section",
};

const UPDATE_TYPE_STYLES: Record<ContributionUpdateType, string> = {
  amendment: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
  case_note: "bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30",
  correction: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30",
  new_section: "bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/30",
};

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CommunityUpdatesPanel({
  targetType,
  targetId,
  defaultSectionRef = "",
  heading = "Community Updates & Amendments",
}: CommunityUpdatesPanelProps) {
  const [updates, setUpdates] = useState<LegalContribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [sectionRef, setSectionRef] = useState(defaultSectionRef);
  const [updateType, setUpdateType] =
    useState<ContributionUpdateType>("amendment");
  const [contributor, setContributor] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem("commenterName") || "";
      if (saved) setContributor(saved);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    setSectionRef(defaultSectionRef);
  }, [defaultSectionRef]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      targetType,
      targetId,
    });
    if (defaultSectionRef.trim()) {
      params.set("sectionRef", defaultSectionRef.trim());
    }

    fetch(`/api/contributions?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        if (!cancelled) {
          setUpdates(Array.isArray(data) ? (data as LegalContribution[]) : []);
        }
      })
      .catch(() => {
        if (!cancelled) setUpdates([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [targetType, targetId, defaultSectionRef]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    if (!sectionRef.trim() || !contributor.trim() || !content.trim()) {
      setError("Please fill in the section reference, your name, and the update text.");
      return;
    }

    setSubmitting(true);
    try {
      window.localStorage.setItem("commenterName", contributor.trim());
    } catch {
      // Ignore storage access errors
    }

    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_type: targetType,
          target_id: targetId,
          section_ref: sectionRef.trim(),
          update_type: updateType,
          content: content.trim(),
          source_url: sourceUrl.trim() || undefined,
          contributor: contributor.trim(),
        }),
      });

      const payload: { error?: string } & Partial<LegalContribution> =
        await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(payload.error || "Unable to publish update right now.");
        return;
      }

      // Immediately show the newly submitted update on the page
      setUpdates((prev) => [payload as LegalContribution, ...prev]);
      setContent("");
      setSourceUrl("");
      setShowForm(false);
      setSuccessNotice("Your update is now live on this page.");
    } catch {
      setError("Network error while publishing update. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={heading}
      className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 mt-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
            <span className="truncate">{heading}</span>
            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
              {updates.length}
            </span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Community-contributed notes and amendments appear immediately alongside the base statutory text.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((p) => !p);
            setError(null);
            setSuccessNotice(null);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-95 transition w-full sm:w-auto shrink-0"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Add Update"}
        </button>
      </div>

      {successNotice && (
        <div
          role="status"
          className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200"
        >
          {successNotice}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-background/80 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Section / Article (e.g. Article 21)"
              value={sectionRef}
              onChange={(e) => setSectionRef(e.target.value)}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <select
              value={updateType}
              onChange={(e) =>
                setUpdateType(e.target.value as ContributionUpdateType)
              }
              aria-label="Update type"
              className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="amendment">Amendment</option>
              <option value="case_note">Case Note</option>
              <option value="correction">Correction</option>
              <option value="new_section">New Section</option>
            </select>
            <input
              type="text"
              required
              maxLength={80}
              placeholder="Your name"
              value={contributor}
              onChange={(e) => setContributor(e.target.value)}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <textarea
            required
            rows={3}
            maxLength={5000}
            placeholder="Describe the amendment, recent Supreme Court ruling, correction, or newly inserted section…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
          />

          <input
            type="url"
            maxLength={500}
            placeholder="Optional source URL (e.g. https://www.indiacode.nic.in/...)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />

          {error && (
            <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-95 disabled:opacity-50 transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Publish Immediately
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
          Loading community updates…
        </div>
      ) : updates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center text-xs text-muted-foreground">
          No community updates added yet. Click &ldquo;Add Update&rdquo; to contribute an amendment, case note, or correction.
        </div>
      ) : (
        <div className="space-y-3">
          {updates.map((u) => (
            <article
              key={u.id}
              className="rounded-xl border border-border bg-background p-3.5 sm:p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className={`inline-flex items-center text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${
                      UPDATE_TYPE_STYLES[u.update_type] ||
                      "bg-secondary text-muted-foreground border-border"
                    }`}
                  >
                    {UPDATE_TYPE_LABELS[u.update_type] || u.update_type}
                  </span>
                  <span className="text-xs font-semibold text-foreground break-words">
                    {u.section_ref}
                  </span>
                </div>

                <span className="text-[11px] font-mono text-muted-foreground shrink-0">
                  {mounted ? formatTimestamp(u.timestamp) : u.timestamp}
                </span>
              </div>

              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                {u.content}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/60">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="break-words">{u.contributor}</span>
                </span>

                {u.source_url && (
                  <a
                    href={u.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Source <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}