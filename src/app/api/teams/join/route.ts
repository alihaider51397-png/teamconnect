import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { teamJoinRequestSchema } from "@/lib/validation";

// Request to join a team
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = teamJoinRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });
  }
  const { teamId, message } = parsed.data;

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { members: true },
  });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });

  // Already a member?
  const isMember = team.members.some((m) => m.userId === user.id);
  if (isMember) return NextResponse.json({ error: "Already a member" }, { status: 400 });

  // Duplicate pending request?
  const existing = await prisma.teamJoinRequest.findFirst({
    where: { teamId, userId: user.id, status: "PENDING" },
  });
  if (existing) return NextResponse.json({ error: "Request already pending" }, { status: 400 });

  // Team full?
  if (team.members.length >= team.maxSize) {
    return NextResponse.json({ error: "Team is full" }, { status: 400 });
  }

  const request = await prisma.teamJoinRequest.create({
    data: { teamId, userId: user.id, message: message || null, status: "PENDING" },
  });

  await prisma.notification.create({
    data: {
      userId: team.leaderId,
      fromUserId: user.id,
      type: "TEAM_JOIN_REQUEST",
      title: "New team join request",
      body: `${user.name} requested to join ${team.name}.`,
      link: `/teams/${team.id}`,
    },
  });

  return NextResponse.json({ ok: true, request });
}
