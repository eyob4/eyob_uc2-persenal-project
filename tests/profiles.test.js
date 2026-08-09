import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRoleProfile } from "@/lib/profiles";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Parent from "@/models/Parent";

vi.mock("@/models/Student", () => ({ default: { create: vi.fn() } }));
vi.mock("@/models/Teacher", () => ({ default: { create: vi.fn() } }));
vi.mock("@/models/Parent", () => ({ default: { create: vi.fn() } }));

describe("createRoleProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["student", Student],
    ["teacher", Teacher],
    ["parent", Parent],
  ])("creates the %s profile linked to the user", async (role, model) => {
    const doc = { _id: "profile" };
    model.create.mockResolvedValue(doc);

    await expect(createRoleProfile(role, "u1")).resolves.toBe(doc);
    expect(model.create).toHaveBeenCalledWith({ userId: "u1" });
  });

  it("creates no profile for admins or unknown roles", async () => {
    await expect(createRoleProfile("admin", "u1")).resolves.toBeNull();
    await expect(createRoleProfile(undefined, "u1")).resolves.toBeNull();

    expect(Student.create).not.toHaveBeenCalled();
    expect(Teacher.create).not.toHaveBeenCalled();
    expect(Parent.create).not.toHaveBeenCalled();
  });
});
