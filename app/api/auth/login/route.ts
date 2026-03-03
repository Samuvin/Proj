import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import { validateEmail, validatePassword } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = validateEmail(body?.email);
    const password = validatePassword(body?.password);

    const db = await getDb();
    const users = db.collection<{
      _id: unknown;
      email: string;
      name: string;
      role: "farmer" | "retailer";
      passwordHash: string;
    }>("users");

    const user = await users.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const userId = String(user._id);
    const token = await createSession({
      userId,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: { _id: userId, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
