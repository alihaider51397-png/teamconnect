import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { messageSchema } from "@/lib/validation";

// Start or get a conversation with another user (must be connected)
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { otherUserId } = await req.json();
  if (!otherUserId) return NextResponse.json({ error: "Missing otherUserId" }, { status: 400 });
  if (otherUserId === user.id) return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });

  // Check connection
  const [a, b] = [user.id, otherUserId].sort();
  const connection = await prisma.connection.findUnique({
    where: { userAId_userBId: { userAId: a, userBId: b } },
  });
  if (!connection) {
    return NextResponse.json({ error: "You can only message your connections" }, { status: 403 });
  }

  // Find or create conversation
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [
        { members: { some: { userId: user.id } } },
        { members: { some: { userId: otherUserId } } },
      ],
    },
    include: { members: true },
  });

  if (existing) {
    return NextResponse.json({ conversationId: existing.id });
  }

  const conversation = await prisma.conversation.create({
    data: {
      members: {
        create: [{ userId: user.id }, { userId: otherUserId }],
      },
    },
  });

  return NextResponse.json({ conversationId: conversation.id });
}

// List my conversations
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await prisma.conversation.findMany({
    where: { members: { some: { userId: user.id } } },
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, image: true, profile: { select: { role: true, headline: true } } },
          },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { sender: { select: { id: true, name: true } } },
      },
    },
    orderBy: { messages: { _count: "desc" } },
  });

  return NextResponse.json(conversations);
}
