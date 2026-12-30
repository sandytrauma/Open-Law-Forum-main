"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import GeminiKeyPanel from "@/components/GeminiKeyPanel";
import { buildGeminiHeaders } from "@/lib/geminiSettings";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Explain Article 21 in simple words",
  "Cheque bounce penalty under NIA Sec 138",
  "Difference between bailable & non-bailable offence",
  "What are Fundamental Rights under the Constitution?",
];

const ChatBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendQuery = async (textOverride?: string) => {
    const text = (textOverride ?? query).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/askai", {
        method: "POST",
        headers: buildGeminiHeaders(),
        body: JSON.stringify({ query: text }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      const answer =
        typeof data?.answer === "string"
          ? data.answer
          : "I couldn't generate a response right now. Please try again.";

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: answer },
      ]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to reach the legal assistant right now.";
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: `${message}\n\nTip: You can add your own Gemini API key using "AI Key & Model" above.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close LegalTai Assistant" : "Open LegalTai AI Assistant"}
        className={`fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 h-13 px-4 rounded-full shadow-xl flex items-center gap-2 font-semibold text-sm transition-all duration-200 ${
          isOpen
            ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
            : "bg-primary text-primary-foreground hover:scale-105"
        }`}
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Close</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-amber-400 dark:text-slate-900" />
            <span>LegalTai AI</span>
          </>
        )}
      </button>

      {isOpen && (
        <div className="fixed bottom-36 md:bottom-22 right-4 left-4 sm:left-auto sm:w-[410px] h-[72vh] max-h-[620px] z-50 glass-card rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up border border-border">
          <div className="px-4 py-3.5 border-b border-border bg-primary text-primary-foreground flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <MessageSquareText className="w-4 h-4 text-amber-300" />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">LegalTai Assistant</p>
                <p className="text-[11px] opacity-80">Indian Law Q&amp;A • BYOK Gemini</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  onClick={() => setMessages([])}
                  title="Clear chat"
                  className="p-2 rounded-full hover:bg-white/15 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-2 rounded-full hover:bg-white/15 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Inline BYOK Settings */}
          <div className="px-3 py-2 border-b border-border bg-card">
            <GeminiKeyPanel compact />
          </div>

          <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-3 bg-background/60">
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="p-3.5 rounded-2xl bg-card border border-border text-xs leading-relaxed text-muted-foreground">
                  Ask anything about the <strong className="text-foreground">Constitution of India</strong>, IPC, CrPC, CPC, HMA, IEA, MVA, NIA, or Central Acts.
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground px-1">
                    Try asking
                  </p>
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendQuery(prompt)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-card hover:bg-secondary border border-border text-xs font-medium text-foreground transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-card border border-border text-foreground rounded-bl-sm shadow-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === "assistant" && (
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="mt-1 px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-card border border-border w-fit text-xs text-muted-foreground">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                Researching statutes…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery();
            }}
            className="p-3 border-t border-border bg-card flex items-end gap-2"
          >
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendQuery();
                }
              }}
              rows={2}
              placeholder="Ask a legal question or paste a clause…"
              className="flex-1 resize-none rounded-xl bg-background border border-border px-3 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              aria-label="Send query"
              className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-40 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBar;