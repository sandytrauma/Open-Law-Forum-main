import { db } from "@/db";
import { legalContributionsSchema } from "@/db/schema";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rateLimit";

const ALLOWED_TARGET_TYPES = new Set([
  "constitution",
  "central_act",
  "section",
] as const);

const ALLOWED_UPDATE_TYPES = new Set([
  "amendment",
  "case_note",
  "correction",
  "new_section",
] as const);

const CONTRIBUTION_RATE_LIMIT = {
  namespace: "legal-contributions-create",
  limit: 8,
  windowMs: 15 * 60 * 1000, // 8 updates per 15 minutes per IP
};

interface CreateContributionBody {
  target_type?: unknown;
  target_id?: unknown;
  section_ref?: unknown;
  update_type?: unknown;
  content?: unknown;
  source_url?: unknown;
  contributor?: unknown;
}

function normalizeSafeUrl(raw: unknown): string | null | "INVALID" {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== "string") return "INVALID";
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) return "INVALID";

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "INVALID";
    }
    return parsed.toString();
  } catch {
    return "INVALID";
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const targetType = url.searchParams.get("targetType")?.trim() || "";
    const targetId = url.searchParams.get("targetId")?.trim() || "";
    const sectionRef = url.searchParams.get("sectionRef")?.trim() || "";

    if (
      !targetType ||
      !ALLOWED_TARGET_TYPES.has(
        targetType as "constitution" | "central_act" | "section"
      )
    ) {
      return NextResponse.json(
        { error: "Invalid or missing targetType." },
        { status: 400 }
      );
    }

    if (!targetId || targetId.length > 120) {
      return NextResponse.json(
        { error: "Invalid or missing targetId." },
        { status: 400 }
      );
    }

    const conditions: SQL[] = [
      eq(legalContributionsSchema.target_type, targetType),
      eq(legalContributionsSchema.target_id, targetId),
      eq(legalContributionsSchema.status, "live"),
    ];

    if (sectionRef) {
      conditions.push(eq(legalContributionsSchema.section_ref, sectionRef));
    }

    const rows = await db
      .select()
      .from(legalContributionsSchema)
      .where(and(...conditions))
      .orderBy(desc(legalContributionsSchema.id))
      .limit(100)
      .execute();

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/contributions:", error);
    return NextResponse.json(
      { error: "Failed to load community updates." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, CONTRIBUTION_RATE_LIMIT);
  const rlHeaders = buildRateLimitHeaders(rl);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `You're submitting updates too fast. Please wait ${rl.retryAfterSeconds} seconds before adding another update.`,
      },
      { status: 429, headers: rlHeaders }
    );
  }

  try {
    const body: CreateContributionBody = await req.json().catch(() => ({}));

    const target_type =
      typeof body.target_type === "string" ? body.target_type.trim() : "";
    const target_id =
      typeof body.target_id === "string" ? body.target_id.trim() : "";
    const section_ref =
      typeof body.section_ref === "string" ? body.section_ref.trim() : "";
    const update_type =
      typeof body.update_type === "string" ? body.update_type.trim() : "";
    const content =
      typeof body.content === "string" ? body.content.trim() : "";
    const contributor =
      typeof body.contributor === "string" ? body.contributor.trim() : "";
    const safeSourceUrl = normalizeSafeUrl(body.source_url);

    if (
      !ALLOWED_TARGET_TYPES.has(
        target_type as "constitution" | "central_act" | "section"
      )
    ) {
      return NextResponse.json(
        { error: "Invalid target type." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (
      !ALLOWED_UPDATE_TYPES.has(
        update_type as "amendment" | "case_note" | "correction" | "new_section"
      )
    ) {
      return NextResponse.json(
        { error: "Invalid update type." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (!target_id || !section_ref || !content || !contributor) {
      return NextResponse.json(
        { error: "Section reference, update content, and your name are required." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (target_id.length > 120 || section_ref.length > 120) {
      return NextResponse.json(
        { error: "Target ID and section reference must be 120 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (contributor.length > 80) {
      return NextResponse.json(
        { error: "Contributor name must be 80 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (content.length > 5000) {
      return NextResponse.json(
        { error: "Update text must be 5,000 characters or fewer." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (safeSourceUrl === "INVALID") {
      return NextResponse.json(
        { error: "Source URL must start with http:// or https://." },
        { status: 400, headers: rlHeaders }
      );
    }

    const inserted = await db
      .insert(legalContributionsSchema)
      .values({
        target_type,
        target_id,
        section_ref,
        update_type,
        content,
        source_url: safeSourceUrl,
        contributor,
        status: "live",
        timestamp: new Date().toISOString(),
      })
      .returning()
      .execute();

    return NextResponse.json(inserted[0], {
      status: 201,
      headers: rlHeaders,
    });
  } catch (error) {
    console.error("Error in POST /api/contributions:", error);
    return NextResponse.json(
      { error: "Failed to publish update. Please try again." },
      { status: 500, headers: rlHeaders }
    );
  }
}