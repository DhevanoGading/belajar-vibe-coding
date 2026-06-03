import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, getClearCookieHeader } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, username: true, name: true, avatar: true, bio: true },
  });

  if (!user) {
    const response = NextResponse.json({ user: null }, { status: 401 });
    response.headers.set("Set-Cookie", getClearCookieHeader());
    return response;
  }

  return NextResponse.json({ user });
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.headers.set("Set-Cookie", getClearCookieHeader());
  return response;
}
