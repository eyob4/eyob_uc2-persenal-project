import { describe, expect, it } from "vitest";
import { requireRole, isSelf, ownsChild } from "@/lib/permissions";

const admin = { _id: "507f1f77bcf86cd799439011", role: "admin" };

describe("requireRole", () => {
  it("returns a 401 response when there is no user", async () => {
    const res = requireRole(null, ["admin"]);

    expect(res.status).toBe(401);
    await expect(res.json()).resolves.toMatchObject({ success: false, message: "Unauthorized" });
  });

  it("returns a 403 response when the role is not allowed", async () => {
    const res = requireRole({ role: "student" }, ["admin", "teacher"]);

    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toMatchObject({ message: "Forbidden" });
  });

  it("returns null when the role is allowed", () => {
    expect(requireRole(admin, ["admin", "teacher"])).toBeNull();
  });

  it("allows any authenticated user when no roles are listed", () => {
    expect(requireRole({ role: "parent" })).toBeNull();
    expect(requireRole({ role: "parent" }, [])).toBeNull();
  });
});

describe("isSelf", () => {
  it("compares ids by string value across types", () => {
    expect(isSelf(admin, admin._id)).toBe(true);
    expect(isSelf(admin, { toString: () => admin._id })).toBe(true);
  });

  it("is false for a different or missing id", () => {
    expect(isSelf(admin, "507f1f77bcf86cd799439012")).toBe(false);
    expect(isSelf(admin, undefined)).toBe(false);
  });
});

describe("ownsChild", () => {
  const studentId = "507f1f77bcf86cd799439021";
  const parentDoc = { children: [{ toString: () => studentId }] };

  it("is true when the student is among the parent's children", () => {
    expect(ownsChild(parentDoc, studentId)).toBe(true);
  });

  it("is false for an unrelated student", () => {
    expect(ownsChild(parentDoc, "507f1f77bcf86cd799439099")).toBe(false);
  });

  it("is false when the parent doc or children array is missing", () => {
    expect(ownsChild(null, studentId)).toBe(false);
    expect(ownsChild({}, studentId)).toBe(false);
  });

  it("is false when no student id is given", () => {
    expect(ownsChild(parentDoc, undefined)).toBe(false);
  });
});
