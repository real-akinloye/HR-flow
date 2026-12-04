import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/crypto";
import { createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/modules/auth/schemas";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials" },
        { status: 400 },
      );
    }

    const email = parsed.data.email.toLowerCase();
    const employee = await prisma.employee.findUnique({
      where: { email },
      select: {
        id: true,
        status: true,
        passwordHash: true,
      },
    });

    if (!employee || !employee.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    if (employee.status === "DEACTIVATED") {
      return NextResponse.json(
        { error: "Your account has been deactivated. Contact HR." },
        { status: 403 },
      );
    }

    const valid = await verifyPassword(
      parsed.data.password,
      employee.passwordHash,
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    await createSession(employee.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now. Check database configuration." },
      { status: 500 },
    );
  }
}
