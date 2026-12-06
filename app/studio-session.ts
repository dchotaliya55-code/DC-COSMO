import { createHmac, timingSafeEqual } from "node:crypto";
import { isOwnerIdentity } from "./content-merge.ts";

export const STUDIO_COOKIE_NAME = "dc_cosmo_studio";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AuthConfig = {
  OWNER_EMAIL?: string;
  STUDIO_PASSWORD?: string;
  STUDIO_SESSION_SECRET?: string;
  [key: string]: string | undefined;
};

function getAuthConfig(env: AuthConfig = process.env) {
  const ownerEmail = env.OWNER_EMAIL?.trim().toLowerCase();
  const password = env.STUDIO_PASSWORD;
  if (!ownerEmail || !password) return null;
  const secret =
    env.STUDIO_SESSION_SECRET?.trim() ||
    createHmac("sha256", "dc-cosmo-studio-key-v1")
      .update(`${ownerEmail}\0${password}`)
      .digest("hex");
  return { ownerEmail, password, secret };
}

function digestEqual(a: string, b: string) {
  const hashA = createHmac("sha256", "compare").update(a).digest();
  const hashB = createHmac("sha256", "compare").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function signPayload(payloadB64: string, secret: string) {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function verifyCredentials(
  email: string | undefined | null,
  password: string | undefined | null,
  env: AuthConfig = process.env,
): boolean {
  const cfg = getAuthConfig(env);
  if (!cfg || !email || !password) return false;
  return (
    isOwnerIdentity(email, cfg.ownerEmail) &&
    digestEqual(password, cfg.password)
  );
}

export function createSessionToken(
  email: string,
  env: AuthConfig = process.env,
  nowSeconds = Math.floor(Date.now() / 1000),
): string | null {
  const cfg = getAuthConfig(env);
  if (!cfg || !isOwnerIdentity(email, cfg.ownerEmail)) return null;
  const payload = Buffer.from(
    JSON.stringify({
      email: cfg.ownerEmail,
      exp: nowSeconds + SESSION_TTL_SECONDS,
    }),
  ).toString("base64url");
  return `${payload}.${signPayload(payload, cfg.secret)}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  env: AuthConfig = process.env,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  const cfg = getAuthConfig(env);
  if (!cfg || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = signPayload(payloadB64, cfg.secret);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as { email?: unknown; exp?: unknown };
    return (
      typeof parsed.email === "string" &&
      isOwnerIdentity(parsed.email, cfg.ownerEmail) &&
      typeof parsed.exp === "number" &&
      Number.isFinite(parsed.exp) &&
      parsed.exp > nowSeconds
    );
  } catch {
    return false;
  }
}

export function isAuthConfigured(env: AuthConfig = process.env): boolean {
  return getAuthConfig(env) !== null;
}

export function sessionCookieOptions(req: Request, maxAge = SESSION_TTL_SECONDS) {
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isHttps =
    forwardedProto === "https" || new URL(req.url).protocol === "https:";
  return {
    name: STUDIO_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isHttps,
    maxAge,
  };
}
