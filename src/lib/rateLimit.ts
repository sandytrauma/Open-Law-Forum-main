export interface RateLimitConfig {
  namespace: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

const store = new Map<string, number[]>();
const MAX_KEYS = 5000;

function cleanup(now: number, windowMs: number): void {
  if (store.size < MAX_KEYS) return;
  for (const [key, timestamps] of store.entries()) {
    const active = timestamps.filter((t) => now - t < windowMs);
    if (active.length === 0) store.delete(key);
    else store.set(key, active);
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  req: Request,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  cleanup(now, config.windowMs);

  const key = `${config.namespace}:${getClientIp(req)}`;
  const active = (store.get(key) ?? []).filter((t) => now - t < config.windowMs);

  if (active.length >= config.limit) {
    const resetAt = (active[0] ?? now) + config.windowMs;
    store.set(key, active);
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
    };
  }

  active.push(now);
  store.set(key, active);
  return {
    allowed: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - active.length),
    resetAt: (active[0] ?? now) + config.windowMs,
    retryAfterSeconds: 0,
  };
}

export function buildRateLimitHeaders(
  result: RateLimitResult
): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }
  return headers;
}