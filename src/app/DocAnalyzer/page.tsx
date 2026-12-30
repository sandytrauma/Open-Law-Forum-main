"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  FileSearch,
  Loader2,
  ScrollText,
  Sparkles,
  Trash2,
} from "lucide-react";
import GeminiKeyPanel from "@/components/GeminiKeyPanel";
import { buildGeminiHeaders } from "@/lib/geminiSettings";

const SAMPLE_CLAUSES = [
  {
    label: "Tenancy Notice",
    text: "The Lessee shall pay a monthly rent of Rs. 25,000 on or before the 5th day of each calendar month. Either party may terminate this agreement by giving two months' prior written notice. Security deposit of Rs. 50,000 shall be refunded within 30 days of vacating, subject to deductions for damages beyond normal wear and tear.",
  },
  {
    label: "Cheque Dishonour",
    text: "Whereas the drawer issued Cheque No. 482910 dated 12.11.2026 for Rs. 1,80,000 towards legally enforceable debt, which was returned unpaid due to 'Insufficient Funds'. This notice demands payment within 15 days from receipt under Section 138 of the Negotiable Instruments Act, 1881.",
  },
  {
    label: "Indemnity Clause",
    text: "The Vendor agrees to indemnify, defend, and hold harmless the Company against all claims, damages, losses, and legal expenses arising out of any breach of representations, intellectual property infringement, or statutory non-compliance.",
  },
];

export default function DocAnalyzerPage() {
  const [documentText, setDocumentText] = useState("");
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = documentText.trim() ? documentText.trim().split(/\s+/).length : 0;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentText.trim()) {
      setError("Please paste a legal document or clause to analyze.");
      return;
    }

    setIsLoading(true);
    setError("");
    setAnalysisResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: buildGeminiHeaders(),
        body: JSON.stringify({ documentText }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.error || `Analysis request failed (${response.status}).`);
      }

      if (typeof result?.analysis === "string" && result.analysis) {
        setAnalysisResult(result.analysis);
      } else {
        setError("Analysis completed, but no text was returned. Please try again.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred while analyzing the document."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!analysisResult) return;
    try {
      await navigator.clipboard.writeText(analysisResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore copy error
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Gemini-Powered Workbench
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
          Legal Doc Analyzer
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          Paste any contract, legal notice, lease agreement, or statutory extract to receive a plain-language breakdown of clauses, applicable Indian laws, and risks.
        </p>
      </div>

      {/* BYOK Settings Bar */}
      <GeminiKeyPanel />

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-mono text-muted-foreground mr-1">Try sample:</span>
        {SAMPLE_CLAUSES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setDocumentText(sample.text);
              setError("");
            }}
            className="px-3 py-1.5 rounded-full bg-card border border-border hover:bg-secondary text-xs font-medium text-foreground transition"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAnalyze} className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-primary" /> Document Input
            </h2>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                {wordCount} words
              </span>
              {documentText && (
                <button
                  type="button"
                  onClick={() => {
                    setDocumentText("");
                    setAnalysisResult(null);
                    setError("");
                  }}
                  aria-label="Clear text"
                  className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <textarea
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            placeholder="Paste your legal notice, agreement clause, or statutory text here…"
            rows={14}
            className="flex-1 w-full p-4 rounded-2xl bg-background border border-border text-sm leading-relaxed text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 thin-scroll"
          />

          <button
            type="submit"
            disabled={isLoading || !documentText.trim()}
            className="mt-4 w-full py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-45 transition inline-flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Document…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400 dark:text-slate-900" /> Analyze with Gemini
              </>
            )}
          </button>
        </form>

        <div className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col min-h-[420px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Analysis Summary
            </h2>
            {analysisResult && (
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 text-xs font-semibold text-foreground transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 rounded-2xl bg-background border border-border p-4 sm:p-5 overflow-y-auto thin-scroll max-h-[520px]">
            {isLoading && (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="w-7 h-7 animate-spin text-primary" />
                <p className="text-sm font-medium">Reviewing clauses &amp; statutory references…</p>
              </div>
            )}

            {error && !isLoading && (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-3 text-center px-4">
                <AlertCircle className="w-8 h-8 text-amber-500" />
                <p className="text-sm text-foreground font-medium">{error}</p>
              </div>
            )}

            {analysisResult && !isLoading && (
              <div className="text-sm leading-7 text-foreground/90 whitespace-pre-wrap">
                {analysisResult}
              </div>
            )}

            {!analysisResult && !isLoading && !error && (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center text-muted-foreground gap-2 px-6">
                <ScrollText className="w-8 h-8 opacity-40" />
                <p className="text-sm font-medium text-foreground">Ready to analyze</p>
                <p className="text-xs max-w-xs">
                  Add your Gemini API key above, paste text on the left, or pick a sample clause to generate a structured summary.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}