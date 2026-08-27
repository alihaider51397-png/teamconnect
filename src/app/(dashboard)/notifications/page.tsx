import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { NotificationsClient } from "@/components/notifications/notifications-client";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [notifications, pendingRequests, teamInvites] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        fromUser: { select: { id: true, name: true, image: true } },
      },
    }),
    prisma.connectionRequest.findMany({
      where: { receiverId: user.id, status: "PENDING" },
      include: {
        requester: {
          select: {
            id: true, name: true, image: true,
            profile: { select: { role: true, headline: true } },
          },
        },
      },
    }),
    prisma.teamInvitation.findMany({
      where: { inviteeId: user.id, status: "PENDING" },
      include: {
        team: { select: { id: true, name: true, logo: true } },
        inviter: { select: { id: true, name: true } },
      },
    }),
  ]);

  return (
    <NotificationsClient
      notifications={JSON.parse(JSON.stringify(notifications))}
      pendingRequests={JSON.parse(JSON.stringify(pendingRequests))}
      teamInvites={JSON.parse(JSON.stringify(teamInvites))}
      currentUserId={user.id}
    />
  );
}
