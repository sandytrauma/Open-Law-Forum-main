import { NextResponse } from "next/server";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rateLimit";

interface RequestBody {
  query?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

const SAFE_MODEL_REGEX = /^[a-zA-Z0-9._-]+$/;
const DEFAULT_KEY_LIMIT = {
  namespace: "askai-default-key",
  limit: 15,
  windowMs: 10 * 60 * 1000,
};

export async function POST(req: Request) {
  try {
    const userKey = req.headers.get("x-gemini-api-key")?.trim() || "";
    const rlHeaders: Record<string, string> = {};

    // Only rate-limit traffic consuming the site's default Gemini key
    if (!userKey) {
      const rl = checkRateLimit(req, DEFAULT_KEY_LIMIT);
      Object.assign(rlHeaders, buildRateLimitHeaders(rl));
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Free site quota reached for now. Please wait ${rl.retryAfterSeconds}s or add your own Gemini API key in AI Key & Model settings.`,
          },
          { status: 429, headers: rlHeaders }
        );
      }
    }

    const body: RequestBody = await req.json().catch(() => ({}));
    const query = typeof body?.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json(
        { error: "Query is required." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (query.length > 4000) {
      return NextResponse.json(
        { error: "Query is too long. Please keep it under 4,000 characters." },
        { status: 400, headers: rlHeaders }
      );
    }

    const apiKey = userKey || process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Please add your own Gemini API key in AI Key & Model settings (free from Google AI Studio) to use LegalTai.",
        },
        { status: 401, headers: rlHeaders }
      );
    }

    const requestedModel =
      req.headers.get("x-gemini-model")?.trim() ||
      process.env.GEMINI_MODEL ||
      "gemini-2.5-flash-lite";

    if (!SAFE_MODEL_REGEX.test(requestedModel)) {
      return NextResponse.json(
        { error: "Invalid Gemini model ID." },
        { status: 400, headers: rlHeaders }
      );
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      requestedModel
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "You are LegalTai, a helpful educational legal assistant specializing in Indian law (Constitution of India, IPC, CrPC, CPC, HMA, IDA, IEA, MVA, NIA, and Central Acts). Give clear, structured answers understandable to both citizens and law students. Cite relevant Articles or Sections when applicable. Respond in clean plain text or Markdown (never output raw HTML or script tags). Briefly note that your answer is general educational information and not formal legal advice.",
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text: query }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 900,
          },
        }),
      });

      const data: GeminiResponse = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg =
          data?.error?.message ||
          `Gemini API returned status ${response.status}.`;
        return NextResponse.json(
          { error: msg },
          {
            status:
              response.status >= 400 && response.status < 600
                ? response.status
                : 502,
            headers: rlHeaders,
          }
        );
      }

      const answer =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";

      if (!answer) {
        return NextResponse.json(
          {
            error:
              "Gemini returned an empty response. Please try rephrasing your question.",
          },
          { status: 502, headers: rlHeaders }
        );
      }

      return NextResponse.json({ answer }, { headers: rlHeaders });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { error: "Request timed out while waiting for Gemini. Please try again." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate a response from Gemini." },
      { status: 500 }
    );
  }
}