import React from "react";
import Link from "next/link";
import { Scale } from "lucide-react";
import {
  Central_ActsLink,
  DocAnalyzerLink,
  constitutionLink,
  forumLink,
  savedLink,
  sectionSublinks,
} from "@/constants/navLinks";

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-card/60 mt-16 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </span>
              <span className="font-serif font-bold text-base text-foreground">
                Open Law Forum
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Free, open civic portal for the Constitution of India, Central Acts, and major statutory codes. Designed for educational reference and offline PWA reading.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-foreground mb-3">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href={constitutionLink.path} className="hover:text-foreground transition">
                  Constitution of India
                </Link>
              </li>
              <li>
                <Link href={Central_ActsLink.path} className="hover:text-foreground transition">
                  858 Central Acts
                </Link>
              </li>
              <li>
                <Link href={DocAnalyzerLink.path} className="hover:text-foreground transition">
                  AI Doc Analyzer
                </Link>
              </li>
              <li>
                <Link href={forumLink.path} className="hover:text-foreground transition">
                  Public Forum
                </Link>
              </li>
              <li>
                <Link href={savedLink.path} className="hover:text-foreground transition">
                  Saved Bookmarks
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-foreground mb-3">
              Major Codes &amp; Statutes
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {sectionSublinks.map((sub) => (
                <Link
                  key={sub.path}
                  href={sub.path}
                  className="px-3 py-2 rounded-lg border border-border bg-background/60 hover:bg-secondary text-xs font-medium text-foreground transition flex items-center justify-between"
                >
                  <span className="font-mono font-bold text-primary">{sub.code}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p suppressHydrationWarning>
            &copy; {new Date().getFullYear()} Open Law Forum by{" "}
            <a
              href="https://github.com/sandytrauma/Open-Law-Forum"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:underline"
            >
              SandyTrauma
            </a>
            . General educational information only — not legal advice.
          </p>
          <p className="font-mono text-[11px]">Press ⌘K anywhere to quick-jump</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;