import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { talentApplicationSchema } from "@/lib/validation";

// Apply to a talent request
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = talentApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });
  }
  const { talentRequestId, message } = parsed.data;

  const request = await prisma.talentRequest.findUnique({
    where: { id: talentRequestId },
  });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Prevent applying to own request
  if (request.creatorId === user.id) {
    return NextResponse.json({ error: "Cannot apply to your own request" }, { status: 400 });
  }

  // Duplicate?
  const existing = await prisma.talentApplication.findUnique({
    where: { talentRequestId_userId: { talentRequestId, userId: user.id } },
  });
  if (existing) return NextResponse.json({ error: "Already applied" }, { status: 400 });

  const application = await prisma.talentApplication.create({
    data: { talentRequestId, userId: user.id, message: message || null, status: "PENDING" },
  });

  await prisma.notification.create({
    data: {
      userId: request.creatorId,
      fromUserId: user.id,
      type: "TEAM_JOIN_REQUEST",
      title: "New application",
      body: `${user.name} applied to your talent request: ${request.title}.`,
      link: `/talent/${talentRequestId}`,
    },
  });

  return NextResponse.json({ ok: true, application });
}

// Accept or reject an application (creator only)
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { applicationId, action } = await req.json();
  if (!applicationId || !["ACCEPT", "REJECT"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const application = await prisma.talentApplication.findUnique({
    where: { id: applicationId },
    include: { request: true },
  });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (application.request.creatorId !== user.id) {
    return NextResponse.json({ error: "Only the creator can do this" }, { status: 403 });
  }

  await prisma.talentApplication.update({
    where: { id: applicationId },
    data: { status: action === "ACCEPT" ? "ACCEPTED" : "REJECTED" },
  });

  await prisma.notification.create({
    data: {
      userId: application.userId,
      fromUserId: user.id,
      type: "TEAM_JOIN_ACCEPTED",
      title: action === "ACCEPT" ? "Application accepted" : "Application declined",
      body: action === "ACCEPT"
        ? `Your application to "${application.request.title}" was accepted.`
        : `Your application to "${application.request.title}" was declined.`,
      link: `/talent/${application.talentRequestId}`,
    },
  });

  return NextResponse.json({ ok: true });
}
