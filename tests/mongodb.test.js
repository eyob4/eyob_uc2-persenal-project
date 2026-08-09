import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const connect = vi.fn();

vi.mock("mongoose", () => ({ default: { connect: (...args) => connect(...args) } }));
vi.mock("@/models", () => ({}));

async function loadModule() {
  vi.resetModules();
  return import("@/lib/mongodb");
}

describe("connectToDatabase", () => {
  beforeEach(() => {
    connect.mockReset();
    delete global._mongoose;
    process.env.MONGODB_URI = "mongodb://localhost:27017/test";
  });

  afterEach(() => {
    delete global._mongoose;
  });

  it("connects with buffering disabled and returns the connection", async () => {
    const connection = { name: "test" };
    connect.mockResolvedValue({ connection });

    const { connectToDatabase } = await loadModule();

    await expect(connectToDatabase()).resolves.toBe(connection);
    expect(connect).toHaveBeenCalledWith("mongodb://localhost:27017/test", { bufferCommands: false });
  });

  it("caches the connection across calls", async () => {
    connect.mockResolvedValue({ connection: { name: "test" } });

    const { connectToDatabase } = await loadModule();
    const first = await connectToDatabase();

    await expect(connectToDatabase()).resolves.toBe(first);
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("reuses an in-flight connection promise for concurrent callers", async () => {
    connect.mockResolvedValue({ connection: { name: "test" } });

    const { connectToDatabase } = await loadModule();
    const [a, b] = await Promise.all([connectToDatabase(), connectToDatabase()]);

    expect(a).toBe(b);
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("throws when MONGODB_URI is missing", async () => {
    delete process.env.MONGODB_URI;

    const { connectToDatabase } = await loadModule();

    await expect(connectToDatabase()).rejects.toThrow(/Missing MONGODB_URI/);
    expect(connect).not.toHaveBeenCalled();
  });

  it("clears the cached promise so a failed connection can be retried", async () => {
    connect.mockRejectedValueOnce(new Error("boom"));
    const connection = { name: "test" };
    connect.mockResolvedValueOnce({ connection });

    const { connectToDatabase } = await loadModule();

    await expect(connectToDatabase()).rejects.toThrow("boom");
    await expect(connectToDatabase()).resolves.toBe(connection);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it("exports connectToDatabase as the default export", async () => {
    const mod = await loadModule();

    expect(mod.default).toBe(mod.connectToDatabase);
  });
});
