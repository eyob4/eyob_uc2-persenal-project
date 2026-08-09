import { errorResponse } from "@/lib/utils";

/** An error carrying the HTTP status the client should receive. */
export class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/**
 * Reads and validates a JSON request body.
 * Throws an HttpError(400) instead of quietly falling back to `{}`, so a
 * malformed payload isn't reported to the caller as missing fields.
 */
export async function parseJsonBody(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError("Request body must be valid JSON", 400);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError("Request body must be a JSON object", 400);
  }
  return body;
}

function toErrorResponse(error) {
  if (error instanceof HttpError) {
    return errorResponse(error.message, error.status);
  }
  // Malformed ObjectId (or any other cast failure) is a client mistake, not a server fault.
  if (error?.name === "CastError") {
    return errorResponse(`Invalid value for "${error.path}"`, 400);
  }
  if (error?.name === "ValidationError") {
    const details = Object.values(error.errors || {})
      .map((e) => e.message)
      .join(", ");
    return errorResponse(details || "Validation failed", 400);
  }
  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    return errorResponse(field ? `${field} already exists` : "Duplicate value", 409);
  }
  return null;
}

/**
 * Wraps a route handler so any thrown error becomes a logged, well-formed
 * `{ success, data, message }` response instead of an opaque framework 500
 * (which the client can't parse and therefore reports as a generic failure).
 */
export function withErrorHandling(handler, context = "api") {
  return async function wrappedHandler(request, routeContext) {
    try {
      return await handler(request, routeContext);
    } catch (error) {
      const mapped = toErrorResponse(error);
      if (mapped) {
        return mapped;
      }
      console.error(`[${context}] ${request?.method ?? ""} ${request?.nextUrl?.pathname ?? ""} failed:`, error);
      return errorResponse("Something went wrong. Please try again.", 500);
    }
  };
}
