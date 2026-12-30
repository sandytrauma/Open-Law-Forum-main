"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, BookOpen, FileSearch, Home, Landmark } from "lucide-react";

const TABS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Constitution", href: "/constitution_articles", icon: Landmark },
  { label: "Acts", href: "/Central_Acts", icon: BookOpen },
  { label: "Analyzer", href: "/DocAnalyzer", icon: FileSearch },
  { label: "Saved", href: "/saved", icon: Bookmark },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-surface border-t border-border/80 safe-bottom"
    >
      <div className="grid grid-cols-5 h-15 pt-1.5 pb-1 px-1">
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition ${
                active
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full transition ${
                  active ? "bg-primary/12 dark:bg-primary/20" : ""
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[10px] leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
