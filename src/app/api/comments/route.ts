import { db } from "@/db";
import { commentsSchema } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rateLimit";

interface CreateCommentBody {
  content?: unknown;
  commenter?: unknown;
}

const COMMENT_RATE_LIMIT = {
  namespace: "forum-comments-create",
  limit: 20,
  windowMs: 10 * 60 * 1000, // 20 replies per 10 minutes per IP
};

function parsePostId(req: Request): number | null {
  const url = new URL(req.url);
  const raw = url.searchParams.get("postId");
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export async function GET(req: Request) {
  const postId = parsePostId(req);
  if (!postId) {
    return NextResponse.json(
      { error: "Invalid or missing postId." },
      { status: 400 }
    );
  }

  try {
    const comments = await db
      .select()
      .from(commentsSchema)
      .where(eq(commentsSchema.forum_id, postId))
      .orderBy(asc(commentsSchema.id))
      .execute();

    return NextResponse.json(comments, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/comments:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, COMMENT_RATE_LIMIT);
  const rlHeaders = buildRateLimitHeaders(rl);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `You're replying too fast. Please wait ${rl.retryAfterSeconds} seconds before posting another reply.`,
      },
      { status: 429, headers: rlHeaders }
    );
  }

  const postId = parsePostId(req);
  if (!postId) {
    return NextResponse.json(
      { error: "Invalid or missing postId." },
      { status: 400, headers: rlHeaders }
    );
  }

  try {
    const body: CreateCommentBody = await req.json().catch(() => ({}));
    const content =
      typeof body.content === "string" ? body.content.trim() : "";
    const commenter =
      typeof body.commenter === "string" ? body.commenter.trim() : "";

    if (!content || !commenter) {
      return NextResponse.json(
        { error: "Content and commenter are required." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (commenter.length > 80) {
      return NextResponse.json(
        { error: "Name must be 80 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (content.length > 5000) {
      return NextResponse.json(
        { error: "Reply must be 5,000 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    const newComment = await db
      .insert(commentsSchema)
      .values({
        forum_id: postId,
        content,
        commenter,
        timestamp: new Date().toISOString(),
      })
      .returning()
      .execute();

    return NextResponse.json(newComment[0], {
      status: 201,
      headers: rlHeaders,
    });
  } catch (error) {
    console.error("Error in POST /api/comments:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500, headers: rlHeaders }
    );
  }
}