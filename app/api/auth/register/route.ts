import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import { validateEmail, validateName, validatePassword, validateRole } from "@/lib/validators";
import type { UserRole } from "@/lib/types";

const SALT_ROUNDS = 10;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = validateEmail(body?.email);
    const name = validateName(body?.name);
    const password = validatePassword(body?.password);
    const role = validateRole(body?.role);

    const db = await getDb();
    interface UserDoc {
      email: string;
      name: string;
      role: UserRole;
      passwordHash: string;
      createdAt: Date;
    }
    const users = db.collection<UserDoc>("users");

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await users.insertOne({
      email,
      name,
      role,
      passwordHash,
      createdAt: new Date(),
    });

    const userId = String(result.insertedId);
    const token = await createSession({ userId, email, name, role });
    await setSessionCookie(token);

    return NextResponse.json({
      user: { _id: userId, email, name, role },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
