import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";

export const forumSchema = pgTable('forum', {
    id: serial('id').primaryKey(),
    post_title: text('title').notNull(),
    content: text('content').notNull(),
    post_author: text('author').notNull(),
    timestamp: text('timestamp').notNull(),
});

export const commentsSchema = pgTable('comments', {
    id: serial('id').primaryKey(),
    forum_id: integer('forum_id').notNull().references(() => forumSchema.id),
    content: text('content').notNull(),
    commenter: text('commenter').notNull(),
    timestamp: text('timestamp').notNull(),
});

export const legalContributionsSchema = pgTable("legal_contributions", {
  id: serial("id").primaryKey(),
  target_type: text("target_type").notNull(), // "constitution" | "central_act" | "section"
  target_id: text("target_id").notNull(),     // e.g. "Constitution", "IPC", "1860-45"
  section_ref: text("section_ref").notNull(), // e.g. "Article 21", "Section 420"
  update_type: text("update_type").notNull(), // "amendment" | "case_note" | "correction" | "new_section"
  content: text("content").notNull(),
  source_url: text("source_url"),
  contributor: text("contributor").notNull(),
  status: text("status").notNull().default("live"),
  timestamp: text("timestamp").notNull(),
});