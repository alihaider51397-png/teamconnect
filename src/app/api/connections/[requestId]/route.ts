import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// Accept or decline a connection request
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId, action } = await req.json();
  if (!requestId || !["ACCEPT", "DECLINE"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const request = await prisma.connectionRequest.findUnique({
    where: { id: requestId },
  });
  if (!request || request.receiverId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (request.status !== "PENDING") {
    return NextResponse.json({ error: "Already handled" }, { status: 400 });
  }

  if (action === "ACCEPT") {
    await prisma.connectionRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
    });
    const [a, b] = [request.requesterId, request.receiverId].sort();
    await prisma.connection.upsert({
      where: { userAId_userBId: { userAId: a, userBId: b } },
      update: {},
      create: { userAId: a, userBId: b },
    });
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        fromUserId: user.id,
        type: "CONNECTION_ACCEPTED",
        title: "Connection accepted",
        body: `${user.name} accepted your connection request.`,
        link: "/messages",
      },
    });
    return NextResponse.json({ ok: true, status: "ACCEPTED" });
  } else {
    await prisma.connectionRequest.update({
      where: { id: requestId },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ ok: true, status: "REJECTED" });
  }
}

// Remove a connection
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { otherUserId } = await req.json();
  if (!otherUserId) {
    return NextResponse.json({ error: "Missing otherUserId" }, { status: 400 });
  }

  const [a, b] = [user.id, otherUserId].sort();
  await prisma.connection.deleteMany({
    where: { userAId: a, userBId: b },
  });

  return NextResponse.json({ ok: true });
}
