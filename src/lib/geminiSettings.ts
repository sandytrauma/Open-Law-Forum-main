export interface GeminiUserSettings {
  apiKey: string;
  model: string;
}

const STORAGE_KEY = "openlaw_gemini_settings_v1";
export const GEMINI_SETTINGS_EVENT = "openlaw:gemini-settings-updated";
export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash-lite";

export const GEMINI_MODEL_PRESETS = [
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite (Fastest / Lowest Cost)" },
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Balanced)" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Deep Legal Reasoning)" },
] as const;

export function getGeminiSettings(): GeminiUserSettings {
  if (typeof window === "undefined") {
    return { apiKey: "", model: DEFAULT_GEMINI_MODEL };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { apiKey: "", model: DEFAULT_GEMINI_MODEL };
    const parsed = JSON.parse(raw) as Partial<GeminiUserSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey.trim() : "",
      model:
        typeof parsed.model === "string" && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_GEMINI_MODEL,
    };
  } catch {
    return { apiKey: "", model: DEFAULT_GEMINI_MODEL };
  }
}

export function saveGeminiSettings(settings: GeminiUserSettings): void {
  if (typeof window === "undefined") return;
  const clean: GeminiUserSettings = {
    apiKey: settings.apiKey.trim(),
    model: settings.model.trim() || DEFAULT_GEMINI_MODEL,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent(GEMINI_SETTINGS_EVENT, { detail: clean }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGeminiSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(
      new CustomEvent(GEMINI_SETTINGS_EVENT, {
        detail: { apiKey: "", model: DEFAULT_GEMINI_MODEL },
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function buildGeminiHeaders(settings?: GeminiUserSettings): Record<string, string> {
  const active = settings ?? getGeminiSettings();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (active.apiKey) headers["x-gemini-api-key"] = active.apiKey;
  if (active.model) headers["x-gemini-model"] = active.model;
  return headers;
}