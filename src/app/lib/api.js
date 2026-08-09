const BASE = process.env.NEXT_PUBLIC_API_URL || "";

const NETWORK_ERROR = "Can't reach the server. Check your connection and try again.";
const REDIRECTING = "Your session has expired. Redirecting to login…";

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login";
    return null;
  }
  return res;
}

/**
 * Performs a request and always resolves to `{ ok, status, data, message }`.
 * Network failures, non-JSON responses and error statuses all come back as
 * `ok: false` with a message the caller can render, so no failure mode ends up
 * as an unhandled rejection or a silently empty screen.
 */
export async function apiRequest(path, options = {}) {
  let res;
  try {
    res = await apiFetch(path, options);
  } catch (error) {
    console.error(`[api] ${options.method || "GET"} ${path} failed:`, error);
    return { ok: false, status: 0, data: null, message: NETWORK_ERROR };
  }

  // apiFetch returns null once it has started redirecting an unauthenticated user.
  if (!res) {
    return { ok: false, status: 401, data: null, message: REDIRECTING };
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      data: null,
      message: json?.message || `Request failed (${res.status})`,
    };
  }

  return { ok: true, status: res.status, data: json?.data ?? null, message: json?.message || "" };
}

export async function logout() {
  // Clear the session client-side even if the logout call itself fails.
  const result = await apiRequest("/api/auth/logout", { method: "POST" });
  if (!result.ok && result.status !== 401) {
    console.error("[api] logout failed:", result.message);
  }
  window.location.href = "/login";
}
