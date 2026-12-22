import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { signupFirstAdmin, addAdminUser, createSession, getSession } from "@/lib/auth";
import { countAdminUsers } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  const existingCount = await countAdminUsers();

  if (existingCount === 0) {
    // Bootstrapping the very first (owner) account — no session required yet.
    const result = await signupFirstAdmin(email, password);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    await createSession(email);
    return NextResponse.json({ ok: true });
  }

  // Accounts already exist — only someone already signed in can add a teammate.
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "An admin account already exists. Sign in first, then add teammates from there." },
      { status: 401 }
    );
  }
  const result = await addAdminUser(email, password);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
  return NextResponse.json({ ok: true });
}
