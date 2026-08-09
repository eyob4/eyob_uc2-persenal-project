import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuthContext } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { apiFetch } from "@/app/lib/api";

vi.mock("@/app/lib/api", () => ({ apiFetch: vi.fn() }));

function jsonResponse(body) {
  return { json: vi.fn().mockResolvedValue(body) };
}

let refreshFromTree;

function Probe() {
  const { user, loading, refresh } = useAuth();
  useEffect(() => {
    refreshFromTree = refresh;
  }, [refresh]);
  return (
    <div>
      <span data-testid="user">{user ? user.name : "anonymous"}</span>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="role">{String(useRole())}</span>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    refreshFromTree = undefined;
  });

  afterEach(cleanup);

  it("uses initialUser without hitting the API", async () => {
    render(
      <AuthProvider initialUser={{ name: "Admin", role: "admin" }}>
        <Probe />
      </AuthProvider>
    );

    expect(screen.getByTestId("user").textContent).toBe("Admin");
    expect(screen.getByTestId("loading").textContent).toBe("false");
    expect(screen.getByTestId("role").textContent).toBe("admin");
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("fetches the current user on mount when none is provided", async () => {
    apiFetch.mockResolvedValue(jsonResponse({ success: true, data: { name: "Teacher", role: "teacher" } }));

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("Teacher"));
    expect(apiFetch).toHaveBeenCalledWith("/api/auth/me");
    expect(screen.getByTestId("loading").textContent).toBe("false");
    expect(screen.getByTestId("role").textContent).toBe("teacher");
  });

  it("stays anonymous when the request is unauthorized", async () => {
    apiFetch.mockResolvedValue(null);

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(screen.getByTestId("user").textContent).toBe("anonymous");
    expect(screen.getByTestId("role").textContent).toBe("null");
  });

  it("stays anonymous when the response body is not valid JSON", async () => {
    apiFetch.mockResolvedValue({ json: vi.fn().mockRejectedValue(new Error("bad json")) });

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(screen.getByTestId("user").textContent).toBe("anonymous");
  });

  it("clears the user when refresh reports a failed envelope", async () => {
    apiFetch.mockResolvedValue(jsonResponse({ success: false, data: null }));

    render(
      <AuthProvider initialUser={{ name: "Admin", role: "admin" }}>
        <Probe />
      </AuthProvider>
    );

    await act(async () => {
      await refreshFromTree();
    });

    expect(screen.getByTestId("user").textContent).toBe("anonymous");
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
});

describe("useAuthContext", () => {
  afterEach(cleanup);

  it("throws when used outside of an AuthProvider", () => {
    function Orphan() {
      useAuthContext();
      return null;
    }
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Orphan />)).toThrow(/must be used within an AuthProvider/);

    consoleError.mockRestore();
  });
});
