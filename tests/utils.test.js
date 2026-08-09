import { describe, expect, it } from "vitest";
import { successResponse, errorResponse } from "@/lib/utils";

describe("successResponse", () => {
  it("wraps data in the success envelope with a 200 status", async () => {
    const res = successResponse({ id: 1 }, "Created");

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      success: true,
      data: { id: 1 },
      message: "Created",
    });
  });

  it("defaults to a null payload and empty message", async () => {
    await expect(successResponse().json()).resolves.toEqual({
      success: true,
      data: null,
      message: "",
    });
  });

  it("forwards response init options", () => {
    const res = successResponse(null, "", { status: 201, headers: { "x-test": "1" } });

    expect(res.status).toBe(201);
    expect(res.headers.get("x-test")).toBe("1");
  });
});

describe("errorResponse", () => {
  it("returns the error envelope with the given status", async () => {
    const res = errorResponse("Forbidden", 403);

    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toEqual({
      success: false,
      data: null,
      message: "Forbidden",
    });
  });

  it("defaults to a 400 with a generic message", async () => {
    const res = errorResponse();

    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toMatchObject({ success: false, message: "Error" });
  });

  it("keeps the status argument authoritative over init", () => {
    const res = errorResponse("Nope", 401, { headers: { "x-test": "1" } });

    expect(res.status).toBe(401);
    expect(res.headers.get("x-test")).toBe("1");
  });
});
