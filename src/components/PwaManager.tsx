"use client";

import React, { useEffect, useState } from "react";
import { Download, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // Service worker registration skipped in unsupported environments
        });
    }

    // Detect standalone installed mode
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    // Track online/offline status
    setIsOffline(!navigator.onLine);
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // Capture install prompt
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      const dismissed = window.sessionStorage.getItem("openlaw_install_dismissed");
      if (!dismissed && !standalone) {
        setShowBanner(true);
      }
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setShowBanner(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    window.sessionStorage.setItem("openlaw_install_dismissed", "1");
  };

  return (
    <>
      {isOffline && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500 text-slate-950 text-xs font-semibold shadow-lg animate-fade-up"
        >
          <WifiOff className="w-3.5 h-3.5" />
          Offline Mode — Cached laws &amp; saved clauses remain available
        </div>
      )}

      {showBanner && !isInstalled && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-24 md:max-w-sm z-40 glass-card rounded-2xl p-4 flex items-center gap-3 animate-slide-up">
          <img
            src="/icons/icon-192.png"
            alt="Open Law Forum App Icon"
            className="w-11 h-11 rounded-xl shrink-0 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground leading-tight">
              Install Open Law Forum
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              Fast offline access like a native app
            </p>
          </div>
          <button
            onClick={handleInstall}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Install
          </button>
          <button
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="shrink-0 p-1 rounded-full text-muted-foreground hover:bg-muted transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
