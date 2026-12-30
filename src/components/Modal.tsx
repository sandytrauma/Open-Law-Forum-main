"use client";

import React, { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";

interface ModalProps {
  onClose: () => void;
  policyContent: string;
  title?: string;
}

const Modal: React.FC<ModalProps> = ({
  onClose,
  policyContent,
  title = "Open Law Forum Policy & User Agreement",
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[82vh] glass-card rounded-3xl overflow-hidden flex flex-col shadow-2xl animate-fade-up"
      >
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-card">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h2 className="font-serif font-bold text-base sm:text-lg text-foreground">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close policy modal"
            className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto thin-scroll text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
          {policyContent}
        </div>

        <div className="px-6 py-3.5 border-t border-border bg-muted/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
