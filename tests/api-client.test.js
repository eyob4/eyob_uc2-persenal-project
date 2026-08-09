import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch, logout } from "@/app/lib/api";

function mockFetch(response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function stubLocation() {
  const location = { href: "http://localhost/" };
  Object.defineProperty(window, "location", { value: location, writable: true, configurable: true });
  return location;
}

describe("apiFetch", () => {
  let location;

  beforeEach(() => {
    location = stubLocation();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends credentials and a JSON content type", async () => {
    const res = { status: 200 };
    const fetchMock = mockFetch(res);

    await expect(apiFetch("/api/users")).resolves.toBe(res);
    expect(fetchMock).toHaveBeenCalledWith("/api/users", {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  });

  it("keeps caller options and lets caller headers win", async () => {
    const fetchMock = mockFetch({ status: 200 });

    await apiFetch("/api/users", {
      method: "POST",
      body: "{}",
      headers: { "Content-Type": "text/plain", "x-test": "1" },
    });

    expect(fetchMock).toHaveBeenCalledWith("/api/users", {
      method: "POST",
      body: "{}",
      credentials: "include",
      headers: { "Content-Type": "text/plain", "x-test": "1" },
    });
  });

  it("redirects to /login and resolves to null on a 401", async () => {
    mockFetch({ status: 401 });

    await expect(apiFetch("/api/auth/me")).resolves.toBeNull();
    expect(location.href).toBe("/login");
  });

  it("does not redirect on other error statuses", async () => {
    const res = { status: 500 };
    mockFetch(res);

    await expect(apiFetch("/api/users")).resolves.toBe(res);
    expect(location.href).toBe("http://localhost/");
  });
});

describe("logout", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts to the logout route then redirects to /login", async () => {
    const location = stubLocation();
    const fetchMock = mockFetch({ status: 200 });

    await logout();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/logout",
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
    expect(location.href).toBe("/login");
  });
});
