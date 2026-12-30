import { NextResponse } from "next/server";

interface RequestBody {
  documentText?: string;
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

export async function POST(req: Request) {
  try {
    const body: RequestBody = await req.json();
    const documentText = typeof body?.documentText === "string" ? body.documentText.trim() : "";

    if (!documentText) {
      return NextResponse.json(
        { error: "Please provide legal document text to analyze." },
        { status: 400 }
      );
    }

    if (documentText.length > 30000) {
      return NextResponse.json(
        { error: "Document text is too long. Please keep it under 30,000 characters." },
        { status: 400 }
      );
    }

    // Prefer user-supplied BYOK header; fall back to optional server env key
    const userKey = req.headers.get("x-gemini-api-key")?.trim() || "";
    const apiKey = userKey || process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Please enter your own Gemini API key above (free from Google AI Studio) to analyze documents.",
        },
        { status: 401 }
      );
    }

    const requestedModel =
      req.headers.get("x-gemini-model")?.trim() ||
      process.env.GEMINI_MODEL ||
      "gemini-2.5-flash-lite";

    if (!SAFE_MODEL_REGEX.test(requestedModel)) {
      return NextResponse.json({ error: "Invalid Gemini model ID." }, { status: 400 });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      requestedModel
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = `Analyze and summarize the following Indian legal document in clear, plain language. Structure your response with:
1. Executive Summary
2. Key Clauses & Obligations
3. Relevant Indian Acts / Sections (if applicable)
4. Potential Risks & Important Considerations

Document:
"${documentText}"`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1400,
          },
        }),
      });

      const data: GeminiResponse = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = data?.error?.message || `Gemini API returned status ${response.status}.`;
        return NextResponse.json(
          { error: msg },
          { status: response.status >= 400 && response.status < 600 ? response.status : 502 }
        );
      }

      const analysis =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";

      if (!analysis) {
        return NextResponse.json(
          { error: "Gemini returned an empty analysis. Please try again." },
          { status: 502 }
        );
      }

      return NextResponse.json({ analysis });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { error: "Document analysis timed out. Please try with a shorter excerpt." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      { error: "Failed to analyze document with Gemini." },
      { status: 500 }
    );
  }
}