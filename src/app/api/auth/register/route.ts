import { NextResponse } from "next/server";
import { hashPassword, hashToken } from "@/lib/auth/crypto";
import { prisma } from "@/lib/db/prisma";
import { registerSchema } from "@/modules/auth/schemas";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get("token")?.trim();
    if (!token) {
      return NextResponse.json(
        { error: "Invite token is required." },
        { status: 400 },
      );
    }

    const inviteTokenHash = hashToken(token);
    const employee = await prisma.employee.findFirst({
      where: {
        inviteTokenHash,
        inviteExpiresAt: { gt: new Date() },
      },
      select: {
        email: true,
        fullName: true,
        status: true,
      },
    });

    if (!employee) {
      return NextResponse.json(
        { error: "Invite link is invalid or has expired." },
        { status: 400 },
      );
    }

    if (employee.status === "DEACTIVATED") {
      return NextResponse.json(
        { error: "This account has been deactivated." },
        { status: 403 },
      );
    }

    return NextResponse.json({
      email: employee.email,
      fullName: employee.fullName,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify invite link right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const inviteTokenHash = hashToken(parsed.data.token);
    const employee = await prisma.employee.findFirst({
      where: {
        inviteTokenHash,
        inviteExpiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        email: true,
        status: true,
      },
    });

    if (!employee) {
      return NextResponse.json(
        { error: "Invite link is invalid or has expired." },
        { status: 400 },
      );
    }

    if (employee.status === "DEACTIVATED") {
      return NextResponse.json(
        { error: "This account has been deactivated." },
        { status: 403 },
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.employee.update({
      where: { id: employee.id },
      data: {
        passwordHash,
        inviteTokenHash: null,
        inviteExpiresAt: null,
      },
    });

    return NextResponse.json({ ok: true, email: employee.email });
  } catch {
    return NextResponse.json(
      { error: "Unable to activate account right now." },
      { status: 500 },
    );
  }
}
