"use client";

import React, { useEffect, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Settings2, ShieldCheck, Trash2 } from "lucide-react";
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODEL_PRESETS,
  GEMINI_SETTINGS_EVENT,
  clearGeminiSettings,
  getGeminiSettings,
  saveGeminiSettings,
} from "@/lib/geminiSettings";

interface GeminiKeyPanelProps {
  compact?: boolean;
  defaultOpen?: boolean;
}

export default function GeminiKeyPanel({
  compact = false,
  defaultOpen = false,
}: GeminiKeyPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_GEMINI_MODEL);
  const [showKey, setShowKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [hasCustomKey, setHasCustomKey] = useState(false);

  useEffect(() => {
    const sync = () => {
      const s = getGeminiSettings();
      setApiKey(s.apiKey);
      setModel(s.model);
      setHasCustomKey(Boolean(s.apiKey));
    };
    sync();
    window.addEventListener(GEMINI_SETTINGS_EVENT, sync);
    return () => window.removeEventListener(GEMINI_SETTINGS_EVENT, sync);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveGeminiSettings({ apiKey, model });
    setHasCustomKey(Boolean(apiKey.trim()));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
    if (compact) setOpen(false);
  };

  const handleClear = () => {
    clearGeminiSettings();
    setApiKey("");
    setModel(DEFAULT_GEMINI_MODEL);
    setHasCustomKey(false);
  };

  return (
    <div className={compact ? "w-full space-y-2" : "glass-card rounded-2xl p-4 mb-5 space-y-3"}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:opacity-80 transition"
        >
          <Settings2 className="w-3.5 h-3.5 text-primary" />
          <span>{compact ? "AI Key & Model" : "Gemini API Settings (Optional — Use Your Own Key)"}</span>
          <span
            className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
              hasCustomKey
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-secondary text-muted-foreground"
            }`}
          >
            {hasCustomKey ? "Your Key Active" : "Site Default"}
          </span>
        </button>

        {!compact && (
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            Get free Gemini key →
          </a>
        )}
      </div>

      {/* Prominent Privacy & Optional Notice */}
      <div
        className={`flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 ${
          compact ? "px-2.5 py-2 text-[11px] leading-snug" : "px-3.5 py-2.5 text-xs leading-relaxed"
        }`}
      >
        <ShieldCheck className={`shrink-0 text-emerald-600 dark:text-emerald-400 ${compact ? "w-3.5 h-3.5 mt-0.5" : "w-4 h-4 mt-0.5"}`} />
        <p>
          <strong>Privacy Guarantee:</strong> This site <strong>does NOT store or save your API key</strong> on our servers. Providing your own key is <strong>100% optional</strong> — it is only for users who want to keep their legal research private and limited to their own browser and account. Otherwise, the site automatically uses our default AI key.
        </p>
      </div>

      {open && (
        <form
          onSubmit={handleSave}
          className={`pt-2 border-t border-border space-y-2.5 ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          <div className="relative">
            <KeyRound className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Optional: paste your Gemini key (leave blank for site default)"
              autoComplete="off"
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              type="button"
              onClick={() => setShowKey((p) => !p)}
              aria-label={showKey ? "Hide API key" : "Show API key"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={
                GEMINI_MODEL_PRESETS.some((m) => m.id === model) ? model : "custom"
              }
              onChange={(e) => {
                if (e.target.value !== "custom") setModel(e.target.value);
              }}
              aria-label="Select Gemini model"
              className="px-3 py-2 rounded-xl bg-background border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {GEMINI_MODEL_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
              <option value="custom">Custom Model ID</option>
            </select>

            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. gemini-2.5-flash-lite"
              aria-label="Custom Gemini model ID"
              className="px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-[10px] text-muted-foreground leading-snug">
              Kept strictly in your browser&apos;s local storage — clear anytime.
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              {hasCustomKey && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                >
                  <Trash2 className="w-3 h-3" /> Reset to Default
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-3 h-3" /> Saved
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}