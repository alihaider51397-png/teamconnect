import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// Invite a developer to a team
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { teamId, inviteeId, message } = await req.json();
  if (!teamId || !inviteeId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { members: true },
  });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
  if (team.leaderId !== user.id) {
    return NextResponse.json({ error: "Only the team leader can invite" }, { status: 403 });
  }

  // Already a member?
  if (team.members.some((m: { userId: string }) => m.userId === inviteeId)) {
    return NextResponse.json({ error: "Already a member" }, { status: 400 });
  }

  // Duplicate pending invite?
  const existing = await prisma.teamInvitation.findFirst({
    where: { teamId, inviteeId, status: "PENDING" },
  });
  if (existing) return NextResponse.json({ error: "Invitation already sent" }, { status: 400 });

  if (team.members.length >= team.maxSize) {
    return NextResponse.json({ error: "Team is full" }, { status: 400 });
  }

  const invite = await prisma.teamInvitation.create({
    data: { teamId, inviteeId, inviterId: user.id, message: message || null, status: "PENDING" },
  });

  await prisma.notification.create({
    data: {
      userId: inviteeId,
      fromUserId: user.id,
      type: "TEAM_INVITE",
      title: "Team invitation",
      body: `${team.name} invited you to join their team.`,
      link: "/notifications",
    },
  });

  return NextResponse.json({ ok: true, invite });
}

// Accept or decline an invitation (invitee only)
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { invitationId, action } = await req.json();
  if (!invitationId || !["ACCEPT", "DECLINE"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const invite = await prisma.teamInvitation.findUnique({
    where: { id: invitationId },
    include: { team: { include: { members: true } } },
  });
  if (!invite) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (invite.inviteeId !== user.id) {
    return NextResponse.json({ error: "Not your invitation" }, { status: 403 });
  }
  if (invite.status !== "PENDING") {
    return NextResponse.json({ error: "Already handled" }, { status: 400 });
  }

  if (action === "ACCEPT") {
    if (invite.team.members.length >= invite.team.maxSize) {
      return NextResponse.json({ error: "Team is full" }, { status: 400 });
    }
    await prisma.$transaction([
      prisma.teamInvitation.update({
        where: { id: invitationId },
        data: { status: "ACCEPTED" },
      }),
      prisma.teamMember.create({
        data: { teamId: invite.teamId, userId: user.id, role: "Member" },
      }),
    ]);
    await prisma.notification.create({
      data: {
        userId: invite.team.leaderId,
        fromUserId: user.id,
        type: "TEAM_JOIN_ACCEPTED",
        title: "Invitation accepted",
        body: `${user.name} accepted your invitation to ${invite.team.name}.`,
        link: `/teams/${invite.teamId}`,
      },
    });
    return NextResponse.json({ ok: true, status: "ACCEPTED" });
  } else {
    await prisma.teamInvitation.update({
      where: { id: invitationId },
      data: { status: "DECLINED" },
    });
    return NextResponse.json({ ok: true, status: "DECLINED" });
  }
}
