import { db } from "@/db";
import { forumSchema } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rateLimit";

interface CreatePostBody {
  post_title?: unknown;
  content?: unknown;
  post_author?: unknown;
}

const POST_RATE_LIMIT = {
  namespace: "forum-posts-create",
  limit: 5,
  windowMs: 15 * 60 * 1000, // 5 new discussions per 15 minutes per IP
};

export async function GET() {
  try {
    const posts = await db
      .select()
      .from(forumSchema)
      .orderBy(desc(forumSchema.id))
      .execute();

    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/posts:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, POST_RATE_LIMIT);
  const rlHeaders = buildRateLimitHeaders(rl);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `You're posting too fast. Please wait ${rl.retryAfterSeconds} seconds before starting another discussion.`,
      },
      { status: 429, headers: rlHeaders }
    );
  }

  try {
    const body: CreatePostBody = await req.json().catch(() => ({}));
    const post_title =
      typeof body.post_title === "string" ? body.post_title.trim() : "";
    const content =
      typeof body.content === "string" ? body.content.trim() : "";
    const post_author =
      typeof body.post_author === "string" ? body.post_author.trim() : "";

    if (!post_title || !content || !post_author) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (post_author.length > 80) {
      return NextResponse.json(
        { error: "Name must be 80 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (post_title.length > 200) {
      return NextResponse.json(
        { error: "Title must be 200 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (content.length > 10000) {
      return NextResponse.json(
        { error: "Post content must be 10,000 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    const newPost = await db
      .insert(forumSchema)
      .values({
        post_title,
        content,
        post_author,
        timestamp: new Date().toISOString(),
      })
      .returning()
      .execute();

    return NextResponse.json(newPost[0], { status: 201, headers: rlHeaders });
  } catch (error) {
    console.error("Error in POST /api/posts:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500, headers: rlHeaders }
    );
  }
}