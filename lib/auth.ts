import { compare, hash } from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "wiqar_admin_session";
const encoder = new TextEncoder();

export function sessionSecret() {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_SESSION_SECRET is required in production");
    }
    return encoder.encode("wiqar-local-development-session-secret-change-me");
  }
  if (process.env.NODE_ENV === "production" && (configured.includes("replace-with") || configured.length < 32)) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters and not a placeholder in production");
  }
  return encoder.encode(configured);
}

export async function createSession(userId: string, email: string) {
  return new SignJWT({ sub: userId, email, role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(sessionSecret());
}

export async function verifySession(token: string) {
  const { payload } = await jwtVerify(token, sessionSecret());
  if (payload.role !== "ADMIN") return null;
  return payload;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try { return await verifySession(token); } catch { return null; }
}

export const passwordHash = (password: string) => hash(password, 12);
export const passwordMatches = (password: string, passwordHash: string) => compare(password, passwordHash);
