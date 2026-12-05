import crypto from "crypto";

export const COOKIE_NAME = "admin_token";
export const SESSION_SECONDS = 60 * 60 * 24 * 7; // 1 week

// The signing key is derived from ADMIN_PASSWORD, so changing the password
// invalidates every existing session. No password configured = nobody can log in.
function getSecret() {
  const password = process.env.ADMIN_PASSWORD;
  return password ? `admin-session:${password}` : null;
}

function sign(payload, secret) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

/** Constant-time password check. Always false if ADMIN_PASSWORD is unset or empty. */
export function isValidPassword(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string" || input.length === 0) return false;
  const hash = (v) => crypto.createHash("sha256").update(v).digest();
  return crypto.timingSafeEqual(hash(input), hash(expected));
}

/** Creates a signed token of the form `<expiresAtMs>.<hmac>`. */
export function createSessionToken() {
  const secret = getSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured");
  const expires = Date.now() + SESSION_SECONDS * 1000;
  return `${expires}.${sign(String(expires), secret)}`;
}

/** True only for an unexpired token signed with the current ADMIN_PASSWORD. */
export function verifySessionToken(token) {
  const secret = getSecret();
  if (!secret || typeof token !== "string") return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!(Number(expires) > Date.now())) return false;
  return safeEqual(signature, sign(expires, secret));
}

/** Checks the admin cookie from a `cookies()` store. */
export function isAdmin(cookieStore) {
  return verifySessionToken(cookieStore.get(COOKIE_NAME)?.value);
}
