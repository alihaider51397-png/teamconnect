import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// Accept or decline a join request (team leader only)
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId, action } = await req.json();
  if (!requestId || !["ACCEPT", "DECLINE"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const request = await prisma.teamJoinRequest.findUnique({
    where: { id: requestId },
    include: { team: true },
  });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (request.team.leaderId !== user.id) {
    return NextResponse.json({ error: "Only the team leader can do this" }, { status: 403 });
  }
  if (request.status !== "PENDING") {
    return NextResponse.json({ error: "Already handled" }, { status: 400 });
  }

  if (action === "ACCEPT") {
    const team = await prisma.team.findUnique({
      where: { id: request.teamId },
      include: { members: true },
    });
    if (team && team.members.length >= team.maxSize) {
      return NextResponse.json({ error: "Team is full" }, { status: 400 });
    }
    await prisma.$transaction([
      prisma.teamJoinRequest.update({
        where: { id: requestId },
        data: { status: "ACCEPTED" },
      }),
      prisma.teamMember.create({
        data: { teamId: request.teamId, userId: request.userId, role: "Member" },
      }),
    ]);
    await prisma.notification.create({
      data: {
        userId: request.userId,
        fromUserId: user.id,
        type: "TEAM_JOIN_ACCEPTED",
        title: "Welcome to the team!",
        body: `You were accepted into ${request.team.name}.`,
        link: `/teams/${request.teamId}`,
      },
    });
    return NextResponse.json({ ok: true, status: "ACCEPTED" });
  } else {
    await prisma.teamJoinRequest.update({
      where: { id: requestId },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ ok: true, status: "REJECTED" });
  }
}
