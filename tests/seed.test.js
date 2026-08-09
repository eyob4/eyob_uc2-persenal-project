import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ensureDemoUsers } from "@/lib/seed";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Parent from "@/models/Parent";

vi.mock("@/lib/mongodb", () => ({ connectToDatabase: vi.fn().mockResolvedValue({}) }));
vi.mock("@/models/User", () => ({ default: { create: vi.fn(), countDocuments: vi.fn() } }));
vi.mock("@/models/Student", () => ({ default: { create: vi.fn() } }));
vi.mock("@/models/Teacher", () => ({ default: { create: vi.fn() } }));
vi.mock("@/models/Parent", () => ({ default: { create: vi.fn() } }));

const NODE_ENV = process.env.NODE_ENV;

function setupEmptyDatabase() {
  User.countDocuments.mockResolvedValue(0);
  User.create.mockImplementation(async ({ email, role }) => ({ _id: `user-${role}`, email, role }));
  Teacher.create.mockResolvedValue({ _id: "teacher-profile" });
  Student.create.mockResolvedValue({ _id: "student-profile", save: vi.fn() });
  Parent.create.mockResolvedValue({ _id: "parent-profile" });
}

describe("ensureDemoUsers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.env.NODE_ENV = NODE_ENV;
  });

  it("seeds one user per role with a matching profile", async () => {
    setupEmptyDatabase();

    await ensureDemoUsers();

    expect(connectToDatabase).toHaveBeenCalled();
    expect(User.create).toHaveBeenCalledTimes(4);
    expect(User.create.mock.calls.map(([doc]) => doc.role)).toEqual([
      "admin",
      "teacher",
      "student",
      "parent",
    ]);
    expect(Teacher.create).toHaveBeenCalledWith({ userId: "user-teacher" });
    expect(Student.create).toHaveBeenCalledWith({ userId: "user-student" });
  });

  it("links the parent to the seeded student in both directions", async () => {
    setupEmptyDatabase();
    const studentDoc = { _id: "student-profile", save: vi.fn() };
    Student.create.mockResolvedValue(studentDoc);

    await ensureDemoUsers();

    expect(Parent.create).toHaveBeenCalledWith({
      userId: "user-parent",
      children: ["student-profile"],
    });
    expect(studentDoc.parentId).toBe("parent-profile");
    expect(studentDoc.save).toHaveBeenCalled();
  });

  it("does nothing when users already exist", async () => {
    User.countDocuments.mockResolvedValue(3);

    await ensureDemoUsers();

    expect(connectToDatabase).toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it("never seeds in production", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await ensureDemoUsers();

    expect(connectToDatabase).not.toHaveBeenCalled();
    expect(User.countDocuments).not.toHaveBeenCalled();
  });
});
