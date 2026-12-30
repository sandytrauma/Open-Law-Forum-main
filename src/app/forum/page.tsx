"use client";

import React, { useEffect, useState } from "react";
import {
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Trash2,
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

export default function ForumPage() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const [showComposer, setShowComposer] = useState(false);
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commenter, setCommenter] = useState("");
  const [commentText, setCommentText] = useState("");
  const [loadingComment, setLoadingComment] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("commenterName") || "";
    setCommenter(stored);
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoadingPosts(true);
      const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
      try {
        const res = await fetch(`${base}/posts`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setPosts(Array.isArray(data) ? data : []);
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
    if (!selectedPost) return;
    const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
    fetch(`${base}/comments?postId=${selectedPost.id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setComments(Array.isArray(d) ? d : []))
      .catch(() => setComments([]));
  }, [selectedPost]);

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !content.trim()) return;
    setSubmitting(true);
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
      if (!res.ok) throw new Error("Failed");
      const created: ForumPost = await res.json();
      setPosts((prev) => [created, ...prev]);
      setSelectedPost(created);
      setTitle("");
      setContent("");
      setShowComposer(false);
    } catch {
      setApiNotice("Could not publish post right now. Please check your connection or API config.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !commentText.trim()) return;
    const name = commenter.trim() || "Anonymous";
    window.localStorage.setItem("commenterName", name);
    setCommenter(name);
    setLoadingComment(true);
    const base = process.env.NEXT_PUBLIC_FORUM_URL || "/api";
    try {
      const res = await fetch(`${base}/comments?postId=${selectedPost.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim(), commenter: name }),
      });
      if (!res.ok) throw new Error("Failed");
      const created: Comment = await res.json();
      setComments((prev) => [...prev, created]);
      setCommentText("");
    } catch {
      setApiNotice("Unable to post comment right now.");
    } finally {
      setLoadingComment(false);
    }
  };

  const handleDeletePost = async (postId: number) => {
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        setSelectedPost(null);
      }
    } catch {
      // Ignore delete failure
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
          onClick={() => setShowComposer((p) => !p)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-md hover:opacity-95 transition shrink-0"
        >
          {showComposer ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showComposer ? "Cancel" : "New Discussion"}
        </button>
      </div>

      {apiNotice && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          {apiNotice}
        </div>
      )}

      {/* Composer */}
      {showComposer && (
        <form
          onSubmit={handleAddPost}
          className="glass-card rounded-3xl p-5 sm:p-6 mb-8 space-y-3 animate-fade-up"
        >
          <h2 className="font-serif text-lg font-bold text-foreground">Start a Discussion</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Your name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <input
              type="text"
              required
              placeholder="Discussion title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <textarea
            required
            rows={4}
            placeholder="Write your legal question, topic, or case note…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 transition"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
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
        <div className="glass-card rounded-3xl p-12 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-muted-foreground/50 mx-auto" />
          <p className="font-serif text-lg font-bold text-foreground">No discussions yet</p>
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
              className="glass-card rounded-2xl p-5 sm:p-6 cursor-pointer hover:border-primary/40 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <User className="w-3.5 h-3.5" /> {post.post_author}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{post.timestamp}</span>
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground mb-1.5">
                {post.post_title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-3">{post.content}</p>
            </article>
          ))}
        </div>
      )}

      {/* Thread Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl max-h-[88vh] bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold text-foreground truncate">
                  {selectedPost.post_title}
                </h2>
                <p className="text-xs text-muted-foreground">
                  By {selectedPost.post_author} • {selectedPost.timestamp}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {selectedPost.post_author === commenter && (
                  <button
                    onClick={() => handleDeletePost(selectedPost.id)}
                    className="p-2 rounded-full text-destructive hover:bg-destructive/10 transition"
                    aria-label="Delete post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedPost(null)}
                  className="p-2 rounded-full hover:bg-secondary text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto thin-scroll flex-1 space-y-5">
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                {selectedPost.content}
              </p>

              <div className="border-t border-border pt-4 space-y-3">
                <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                  Replies ({comments.length})
                </p>
                {comments.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No replies yet. Add your perspective below.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-xl bg-background border border-border">
                      <p className="text-sm text-foreground">{c.content}</p>
                      <p className="text-[11px] text-muted-foreground mt-1.5 font-mono">
                        {c.commenter} • {c.timestamp}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleAddComment}
              className="p-4 border-t border-border bg-muted/30 space-y-2"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Your name"
                  value={commenter}
                  onChange={(e) => setCommenter(e.target.value)}
                  className="w-32 sm:w-40 px-3 py-2 rounded-xl bg-background border border-border text-xs text-foreground focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Write a reply…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-background border border-border text-xs text-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loadingComment}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50"
                >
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
