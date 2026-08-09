import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "sms_token";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, seconds

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing JWT_SECRET environment variable");
  }
  return secret;
}

export function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: "7d" });
}

/**
 * Returns the token payload, or null when the token itself is invalid/expired.
 * A missing JWT_SECRET is a misconfiguration, not a bad token, so getSecret()
 * is called outside the try and its error propagates instead of masquerading
 * as "not signed in".
 */
export function verifyToken(token) {
  const secret = getSecret();
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return null;
    }
    throw error;
  }
}
