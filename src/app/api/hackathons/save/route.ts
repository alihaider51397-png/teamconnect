import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// Save a hackathon
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { hackathonId } = await req.json();
  if (!hackathonId) return NextResponse.json({ error: "Missing hackathonId" }, { status: 400 });

  const saved = await prisma.savedHackathon.upsert({
    where: { userId_hackathonId: { userId: user.id, hackathonId } },
    update: {},
    create: { userId: user.id, hackathonId },
  });

  return NextResponse.json({ ok: true, saved });
}

// Unsave a hackathon
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { hackathonId } = await req.json();
  if (!hackathonId) return NextResponse.json({ error: "Missing hackathonId" }, { status: 400 });

  await prisma.savedHackathon.deleteMany({
    where: { userId: user.id, hackathonId },
  });

  return NextResponse.json({ ok: true });
}
