import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { MessagesClient } from "@/components/messaging/messages-client";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [conversations, connections] = await Promise.all([
    prisma.conversation.findMany({
      where: { members: { some: { userId: user.id } } },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true, name: true, image: true,
                profile: { select: { role: true, headline: true } },
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, content: true, createdAt: true, senderId: true },
        },
      },
    }),
    prisma.connection.findMany({
      where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
      include: {
        userA: { select: { id: true, name: true, image: true } },
        userB: { select: { id: true, name: true, image: true } },
      },
    }),
  ]);

  const connectionUsers = connections.map((c) =>
    c.userAId === user.id ? c.userB : c.userA
  );

  return (
    <MessagesClient
      conversations={JSON.parse(JSON.stringify(conversations))}
      currentUserId={user.id}
      connections={JSON.parse(JSON.stringify(connectionUsers))}
    />
  );
}
