import type { BookmarkItem } from "@/constants/types";

const STORAGE_KEY = "openlaw_bookmarks_v1";
export const BOOKMARKS_EVENT = "openlaw:bookmarks-updated";

export function getBookmarks(): BookmarkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isBookmarked(id: string): boolean {
  return getBookmarks().some((item) => item.id === id);
}

export function toggleBookmark(item: Omit<BookmarkItem, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const current = getBookmarks();
  const exists = current.some((b) => b.id === item.id);
  const next = exists
    ? current.filter((b) => b.id !== item.id)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
  return !exists;
}

export function removeBookmark(id: string): void {
  if (typeof window === "undefined") return;
  const next = getBookmarks().filter((b) => b.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllBookmarks(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: [] }));
  } catch {
    // Ignore storage quota errors
  }
}

/** Escape HTML special chars before applying safe search highlights. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Strip HTML tags for clean clipboard copy. */
export function stripHtml(input: string): string {
  return input.replace(/<\/?[^>]+>/gi, "").trim();
}

/** Highlight search keywords safely without XSS risk. */
export function highlightSafe(text: string, query: string): string {
  const safeText = escapeHtml(String(text || ""));
  const trimmed = query.trim();
  if (!trimmed) return safeText;

  const words = trimmed
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (words.length === 0) return safeText;

  const regex = new RegExp(`(${words.join("|")})`, "gi");
  return safeText.replace(regex, '<mark class="legal-highlight">$1</mark>');
}
