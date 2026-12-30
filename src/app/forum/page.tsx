"use client";

import React, { useEffect, useState } from "react";
import {
  Loader2,
  MessageSquare,
  Plus,
  Send,
  User,
  X,
} from "lucide-react";

interface Comment {
  id: number;
  content: string;
  commenter: string;
  timestamp: string;
}

interface ForumPost {
  id: number;
  post_title: string;
  content: string;
  post_author: string;
  timestamp: string;
  comments?: Comment[];
}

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

export default function ForumPage() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const [showComposer, setShowComposer] = useState(false);
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commenter, setCommenter] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [loadingComment, setLoadingComment] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = window.localStorage.getItem("commenterName") || "";
      setCommenter(stored);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoadingPosts(true);
      const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
      try {
        const res = await fetch(`${base}/posts`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: unknown = await res.json();
        setPosts(Array.isArray(data) ? (data as ForumPost[]) : []);
        setApiNotice(null);
      } catch {
        setApiNotice(
          "Community backend is currently offline or unreachable. Connect your PostgreSQL/API URL (NEXT_PUBLIC_FORUM_URL) to enable live threads."
        );
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, []);

  useEffect(() => {
    if (!selectedPost) {
      setComments([]);
      setCommentError(null);
      return;
    }

    let cancelled = false;
    setLoadingComments(true);
    setCommentError(null);
    setComments([]);

    const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
    fetch(`${base}/comments?postId=${selectedPost.id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d: unknown) => {
        if (!cancelled) {
          setComments(Array.isArray(d) ? (d as Comment[]) : []);
        }
      })
      .catch(() => {
        if (!cancelled) setComments([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingComments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedPost]);

  // Lock background scroll and allow Escape to close the thread modal
  useEffect(() => {
    if (!selectedPost) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPost(null);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPost]);

  const handleAddPost = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !content.trim()) return;
    setSubmitting(true);
    setApiNotice(null);
    const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
    try {
      const res = await fetch(`${base}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_title: title.trim(),
          content: content.trim(),
          post_author: author.trim(),
        }),
      });
      const payload: { error?: string } & Partial<ForumPost> = await res
        .json()
        .catch(() => ({}));
      if (!res.ok) {
        setApiNotice(
          payload.error ||
            "Could not publish post right now. Please check your connection or API config."
        );
        return;
      }
      setPosts((prev) => [payload as ForumPost, ...prev]);
      setSelectedPost(payload as ForumPost);
      setTitle("");
      setContent("");
      setShowComposer(false);
    } catch {
      setApiNotice(
        "Could not publish post right now. Please check your connection or API config."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedPost || !commentText.trim()) return;
    const name = commenter.trim() || "Anonymous";
    try {
      window.localStorage.setItem("commenterName", name);
    } catch {
      // Ignore storage access errors
    }
    setCommenter(name);
    setCommentError(null);
    setLoadingComment(true);
    const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
    try {
      const res = await fetch(`${base}/comments?postId=${selectedPost.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim(), commenter: name }),
      });
      const payload: { error?: string } & Partial<Comment> = await res
        .json()
        .catch(() => ({}));
      if (!res.ok) {
        setCommentError(payload.error || "Unable to post reply right now.");
        return;
      }
      setComments((prev) => [...prev, payload as Comment]);
      setCommentText("");
    } catch {
      setCommentError("Unable to post reply right now.");
    } finally {
      setLoadingComment(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-400 font-semibold mb-3">
            <MessageSquare className="w-3.5 h-3.5" /> Civic Discussions
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            Public Legal Forum
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Share case questions, statutory interpretations, and study notes with the community.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((p) => !p)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-md hover:opacity-95 transition shrink-0 w-full sm:w-auto"
        >
          {showComposer ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showComposer ? "Cancel" : "New Discussion"}
        </button>
      </div>

      {apiNotice && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-800 dark:text-amber-200 break-words"
        >
          {apiNotice}
        </div>
      )}

      {/* Composer */}
      {showComposer && (
        <form
          onSubmit={handleAddPost}
          className="glass-card rounded-3xl p-4 sm:p-6 mb-8 space-y-3 animate-fade-up"
        >
          <h2 className="font-serif text-lg font-bold text-foreground">
            Start a Discussion
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              maxLength={80}
              placeholder="Your name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full min-w-0 px-4 py-2.5 rounded-xl bg-background border border-border text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <input
              type="text"
              required
              maxLength={200}
              placeholder="Discussion title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-w-0 px-4 py-2.5 rounded-xl bg-background border border-border text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <textarea
            required
            rows={4}
            maxLength={10000}
            placeholder="Write your legal question, topic, or case note…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Publish Post
            </button>
          </div>
        </form>
      )}

      {/* Feed */}
      {loadingPosts ? (
        <div className="glass-card rounded-3xl p-12 flex items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-primary" /> Loading discussions…
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 sm:p-12 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-muted-foreground/50 mx-auto" />
          <p className="font-serif text-lg font-bold text-foreground">
            No discussions yet
          </p>
          <p className="text-sm text-muted-foreground">
            Be the first to start a conversation on Indian law or statutory interpretation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="glass-card rounded-2xl p-4 sm:p-6 cursor-pointer hover:border-primary/40 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground break-words min-w-0">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{post.post_author}</span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                  {mounted ? formatTimestamp(post.timestamp) : post.timestamp}
                </span>
              </div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-foreground mb-1.5 break-words">
                {post.post_title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-3 break-words">
                {post.content}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Responsive Thread & Comments Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedPost(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="thread-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[85dvh] bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
          >
            {/* Mobile drag handle indicator */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
              <div className="h-1 w-10 rounded-full bg-border" />
            </div>

            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2
                  id="thread-modal-title"
                  className="font-serif text-base sm:text-lg font-bold text-foreground leading-snug line-clamp-2 break-words"
                >
                  {selectedPost.post_title}
                </h2>
                <p className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="break-words font-medium">
                    By {selectedPost.post_author}
                  </span>
                  <span aria-hidden="true">•</span>
                  <span className="font-mono text-[11px]">
                    {mounted
                      ? formatTimestamp(selectedPost.timestamp)
                      : selectedPost.timestamp}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-secondary text-muted-foreground transition"
                aria-label="Close discussion"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Post Body & Replies */}
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain thin-scroll flex-1 space-y-5">
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words">
                {selectedPost.content}
              </p>

              <section aria-label="Replies" className="border-t border-border pt-4 space-y-3">
                <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                  Replies ({comments.length})
                </p>

                {loadingComments ? (
                  <div className="flex items-center gap-2 py-4 text-xs sm:text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                    Loading replies…
                  </div>
                ) : comments.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-border bg-muted/20 text-center">
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      No replies yet. Add your perspective below.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {comments.map((c) => (
                      <article
                        key={c.id}
                        className="p-3.5 sm:p-4 rounded-xl bg-background border border-border"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground break-words min-w-0">
                            <User className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                            <span className="break-words">{c.commenter}</span>
                          </span>
                          <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                            {mounted ? formatTimestamp(c.timestamp) : c.timestamp}
                          </span>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                          {c.content}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Responsive Reply Composer */}
            <form
              onSubmit={handleAddComment}
              className="p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-4 border-t border-border bg-muted/30 space-y-2"
            >
              {commentError && (
                <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
                  {commentError}
                </p>
              )}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Your name"
                  aria-label="Your name"
                  value={commenter}
                  onChange={(e) => setCommenter(e.target.value)}
                  className="w-full sm:w-36 md:w-40 min-w-0 px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <input
                  type="text"
                  required
                  maxLength={5000}
                  placeholder="Write a reply…"
                  aria-label="Write a reply"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full sm:flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-background border border-border text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <button
                  type="submit"
                  disabled={loadingComment || !commentText.trim()}
                  className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm sm:text-xs font-semibold hover:opacity-95 disabled:opacity-50 transition"
                >
                  {loadingComment ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Reply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}