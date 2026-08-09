import { errorResponse } from "@/lib/utils";

const WINDOW_MS = 15 * 60 * 1000;

const buckets = (global._rateLimitBuckets ??= new Map());

function clientKey(request, scope) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  return `${scope}:${ip}`;
}

/**
 * Fixed-window limiter for unauthenticated endpoints. Per-instance and in
 * memory, so it slows down credential stuffing rather than guaranteeing a
 * cluster-wide quota.
 */
export function rateLimit(request, scope, max, windowMs = WINDOW_MS) {
  const key = clientKey(request, scope);
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  entry.count += 1;
  if (entry.count > max) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return errorResponse("Too many requests. Please try again later.", 429, {
      headers: { "Retry-After": String(retryAfter) },
    });
  }

  return null;
}
