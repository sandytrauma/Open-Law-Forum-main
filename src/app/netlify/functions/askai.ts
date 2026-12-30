import type { Handler } from "@netlify/functions";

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

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const query = typeof body?.query === "string" ? body.query.trim() : "";

    if (!query) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Query is required." }),
      };
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 503,
        body: JSON.stringify({
          error: "Gemini API is not configured. Set GEMINI_API_KEY in your Netlify environment.",
        }),
      };
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "You are LegalTai, a helpful educational legal assistant specializing in Indian law (Constitution of India, IPC, CrPC, CPC, HMA, IDA, IEA, MVA, NIA, and Central Acts). Cite relevant Articles or Sections when applicable and note that this is general educational information, not formal legal advice.",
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
      return {
        statusCode: response.status,
        body: JSON.stringify({
          error: data?.error?.message || `Gemini API returned status ${response.status}.`,
        }),
      };
    }

    const answer =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    };
  } catch (error) {
    console.error("Netlify askai Gemini error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to generate a response from Gemini." }),
    };
  }
};