import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { findAdminByEmail, createAdminUser, countAdminUsers } from "./db";

const COOKIE_NAME = "kcc_session";
const ALG = "HS256";

function secretKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return new TextEncoder().encode(secret);
}

export async function verifyCredentials(email: string, password: string): Promise<boolean> {
  const user = await findAdminByEmail(email);
  if (!user) return false;
  return bcrypt.compare(password, user.passwordHash);
}

/** Only allowed when no admin account exists yet — bootstraps the first owner. */
export async function signupFirstAdmin(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const existing = await countAdminUsers();
  if (existing > 0) return { ok: false, error: "An admin account already exists. Ask them to sign you in, or add your account from an existing session." };

  const passwordHash = await bcrypt.hash(password, 10);
  await createAdminUser(email, passwordHash);
  return { ok: true };
}

/** Adding a teammate once at least one admin already exists — requires an active session, enforced by the caller. */
export async function addAdminUser(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const existing = await findAdminByEmail(email);
  if (existing) return { ok: false, error: "An account with this email already exists." };

  const passwordHash = await bcrypt.hash(password, 10);
  await createAdminUser(email, passwordHash);
  return { ok: true };
}

export async function createSession(email: string) {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<{ email: string } | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return { email: String(payload.email) };
  } catch {
    return null;
  }
}
