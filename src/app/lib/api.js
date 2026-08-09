const BASE = process.env.NEXT_PUBLIC_API_URL || "";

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
 * apiFetch + response parsing, flattening the `{ success, data, message }`
 * envelope into `{ ok, data, message }`.
 */
export async function apiJson(path, options = {}) {
  const res = await apiFetch(path, options);
  const json = res ? await res.json().catch(() => null) : null;
  return { ok: Boolean(res?.ok), data: json?.data ?? null, message: json?.message || "" };
}

/** Fetches several endpoints in parallel, returning one `apiJson` result each. */
export function apiJsonAll(paths) {
  return Promise.all(paths.map((path) => apiJson(path)));
}

/**
 * POSTs to a public (unauthenticated) endpoint. Unlike `apiFetch` it never
 * redirects on 401, so the auth pages can render the server's message instead.
 */
export async function publicPost(path, body) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return { ok: false, data: null, message: json?.message || "" };
    }
    return { ok: true, data: json.data, message: json.message };
  } catch {
    return { ok: false, data: null, message: "Cannot reach the app server. Please try again." };
  }
}

export async function logout() {
  await apiFetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}
