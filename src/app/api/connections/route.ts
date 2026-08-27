import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { connectionRequestSchema } from "@/lib/validation";

// List my connections + pending requests
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [connections, sentRequests, receivedRequests] = await Promise.all([
    prisma.connection.findMany({
      where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
      include: {
        userA: { select: { id: true, name: true, image: true, profile: { select: { role: true, headline: true } } } },
        userB: { select: { id: true, name: true, image: true, profile: { select: { role: true, headline: true } } } },
      },
    }),
    prisma.connectionRequest.findMany({
      where: { requesterId: user.id, status: "PENDING" },
      include: {
        receiver: { select: { id: true, name: true, image: true, profile: { select: { role: true, headline: true } } } },
      },
    }),
    prisma.connectionRequest.findMany({
      where: { receiverId: user.id, status: "PENDING" },
      include: {
        requester: { select: { id: true, name: true, image: true, profile: { select: { role: true, headline: true } } } },
      },
    }),
  ]);

  return NextResponse.json({ connections, sentRequests, receivedRequests });
}

// Send a connection request
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = connectionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });
  }
  const { receiverId, message } = parsed.data;

  if (receiverId === user.id) {
    return NextResponse.json({ error: "Cannot connect with yourself" }, { status: 400 });
  }

  // Check existing connection
  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { userAId: user.id, userBId: receiverId },
        { userAId: receiverId, userBId: user.id },
      ],
    },
  });
  if (existing) {
    return NextResponse.json({ error: "Already connected" }, { status: 400 });
  }

  // Check existing pending request (either direction)
  const existingReq = await prisma.connectionRequest.findFirst({
    where: {
      status: "PENDING",
      OR: [
        { requesterId: user.id, receiverId },
        { requesterId: receiverId, receiverId: user.id },
      ],
    },
  });
  if (existingReq) {
    if (existingReq.requesterId === user.id) {
      return NextResponse.json({ error: "Request already sent" }, { status: 400 });
    }
    // If the other person already requested us, auto-accept
    await prisma.connectionRequest.update({
      where: { id: existingReq.id },
      data: { status: "ACCEPTED" },
    });
    const [a, b] = [user.id, receiverId].sort();
    await prisma.connection.create({ data: { userAId: a, userBId: b } });
    return NextResponse.json({ ok: true, autoAccepted: true });
  }

  const request = await prisma.connectionRequest.create({
    data: { requesterId: user.id, receiverId, message: message || null, status: "PENDING" },
  });

  // Notify recipient
  await prisma.notification.create({
    data: {
      userId: receiverId,
      fromUserId: user.id,
      type: "CONNECTION_REQUEST",
      title: "New connection request",
      body: `${user.name} wants to connect.`,
      link: "/notifications",
    },
  });

  return NextResponse.json({ ok: true, request });
}
