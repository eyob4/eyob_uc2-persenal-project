import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAuthUser } from "@/lib/auth";
import { AUTH_COOKIE, verifyToken } from "@/lib/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { cookies } from "next/headers";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/mongodb", () => ({ connectToDatabase: vi.fn().mockResolvedValue({}) }));
vi.mock("@/lib/jwt", async (importOriginal) => ({
  ...(await importOriginal()),
  verifyToken: vi.fn(),
}));
vi.mock("@/models/User", () => ({ default: { findById: vi.fn() } }));

const user = { _id: "u1", name: "Admin", role: "admin" };

function mockFindById(result) {
  User.findById.mockReturnValue({ select: vi.fn().mockResolvedValue(result) });
}

function requestWithToken(value) {
  return { cookies: { get: vi.fn().mockReturnValue(value ? { value } : undefined) } };
}

describe("getAuthUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    connectToDatabase.mockResolvedValue({});
  });

  it("resolves the user from the request cookie", async () => {
    const request = requestWithToken("token");
    verifyToken.mockReturnValue({ userId: "u1" });
    mockFindById(user);

    await expect(getAuthUser(request)).resolves.toBe(user);
    expect(request.cookies.get).toHaveBeenCalledWith(AUTH_COOKIE);
    expect(User.findById).toHaveBeenCalledWith("u1");
    expect(connectToDatabase).toHaveBeenCalled();
  });

  it("strips the password field from the query", async () => {
    const select = vi.fn().mockResolvedValue(user);
    User.findById.mockReturnValue({ select });
    verifyToken.mockReturnValue({ userId: "u1" });

    await getAuthUser(requestWithToken("token"));

    expect(select).toHaveBeenCalledWith("-password");
  });

  it("falls back to next/headers cookies when called without a request", async () => {
    cookies.mockResolvedValue({ get: vi.fn().mockReturnValue({ value: "token" }) });
    verifyToken.mockReturnValue({ userId: "u1" });
    mockFindById(user);

    await expect(getAuthUser()).resolves.toBe(user);
    expect(cookies).toHaveBeenCalled();
  });

  it("returns null when no token cookie is present", async () => {
    await expect(getAuthUser(requestWithToken(null))).resolves.toBeNull();
    expect(verifyToken).not.toHaveBeenCalled();
  });

  it("returns null when the token is invalid", async () => {
    verifyToken.mockReturnValue(null);

    await expect(getAuthUser(requestWithToken("bad"))).resolves.toBeNull();
    expect(connectToDatabase).not.toHaveBeenCalled();
  });

  it("returns null when the payload has no userId", async () => {
    verifyToken.mockReturnValue({ role: "admin" });

    await expect(getAuthUser(requestWithToken("token"))).resolves.toBeNull();
  });

  it("returns null when the user no longer exists", async () => {
    verifyToken.mockReturnValue({ userId: "u1" });
    mockFindById(null);

    await expect(getAuthUser(requestWithToken("token"))).resolves.toBeNull();
  });

  it("returns null for a deactivated user", async () => {
    verifyToken.mockReturnValue({ userId: "u1" });
    mockFindById({ ...user, isActive: false });

    await expect(getAuthUser(requestWithToken("token"))).resolves.toBeNull();
  });
});
