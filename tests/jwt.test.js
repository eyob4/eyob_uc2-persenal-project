import { afterEach, beforeEach, describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import { signToken, verifyToken, AUTH_COOKIE, COOKIE_MAX_AGE } from "@/lib/jwt";

const SECRET = "test-secret";

describe("jwt helpers", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = SECRET;
  });

  afterEach(() => {
    process.env.JWT_SECRET = SECRET;
  });

  it("exposes the cookie name and a 7 day max age", () => {
    expect(AUTH_COOKIE).toBe("sms_token");
    expect(COOKIE_MAX_AGE).toBe(60 * 60 * 24 * 7);
  });

  it("signs a token that round-trips through verifyToken", () => {
    const token = verifyToken(signToken({ userId: "u1", role: "admin" }));

    expect(token).toMatchObject({ userId: "u1", role: "admin" });
    expect(token.exp - token.iat).toBe(COOKIE_MAX_AGE);
  });

  it("returns null for a malformed token", () => {
    expect(verifyToken("not-a-token")).toBeNull();
  });

  it("returns null for a token signed with a different secret", () => {
    const foreign = jwt.sign({ userId: "u1" }, "other-secret");

    expect(verifyToken(foreign)).toBeNull();
  });

  it("returns null for an expired token", () => {
    const expired = jwt.sign({ userId: "u1" }, SECRET, { expiresIn: -10 });

    expect(verifyToken(expired)).toBeNull();
  });

  it("throws when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;

    expect(() => signToken({ userId: "u1" })).toThrow(/Missing JWT_SECRET/);
  });

  it("returns null instead of throwing when verifying without a secret", () => {
    const token = signToken({ userId: "u1" });
    delete process.env.JWT_SECRET;

    expect(verifyToken(token)).toBeNull();
  });
});
