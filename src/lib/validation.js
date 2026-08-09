export const PASSWORD_MIN_LENGTH = 8;
export const USER_ROLES = ["admin", "teacher", "parent", "student"];
/** Roles a visitor is allowed to pick for themselves on the public sign-up form. */
export const SELF_SIGNUP_ROLES = ["student", "parent"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

/**
 * Returns the trimmed value only when it really is a string, so JSON bodies
 * carrying objects such as {"$ne": null} can never reach a Mongo query.
 */
export function asString(value) {
  return typeof value === "string" ? value.trim() : null;
}

export function asEmail(value) {
  const email = asString(value)?.toLowerCase();
  return email && EMAIL_PATTERN.test(email) ? email : null;
}

export function asPassword(value) {
  return typeof value === "string" && value.length >= PASSWORD_MIN_LENGTH ? value : null;
}

export function asObjectId(value) {
  const id = asString(value);
  return id && OBJECT_ID_PATTERN.test(id) ? id : null;
}

export function asRole(value, allowed = USER_ROLES) {
  const role = asString(value);
  return role && allowed.includes(role) ? role : null;
}

/** Copies only the listed keys that are actually present, blocking mass assignment. */
export function pickFields(source, allowedKeys) {
  const result = {};
  if (!source || typeof source !== "object") {
    return result;
  }
  for (const key of allowedKeys) {
    if (Object.hasOwn(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
}
