import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { TeamDetailClient } from "@/components/teams/team-detail-client";

export default async function TeamDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const team = await prisma.team.findUnique({
    where: { id: params.id },
    include: {
      leader: { select: { id: true, name: true, image: true } },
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
      joinRequests: {
        where: { status: "PENDING" },
        include: {
          user: {
            select: {
              id: true, name: true, image: true,
              profile: { select: { role: true, headline: true } },
            },
          },
        },
      },
      hackathon: { select: { id: true, name: true } },
    },
  });

  if (!team) notFound();

  const [myConnections, myJoinRequest] = await Promise.all([
    prisma.connection.findMany({
      where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
      include: {
        userA: { select: { id: true, name: true, image: true } },
        userB: { select: { id: true, name: true, image: true } },
      },
    }),
    prisma.teamJoinRequest.findFirst({
      where: { teamId: team.id, userId: user.id, status: "PENDING" },
    }),
  ]);

  const connectionUsers = myConnections.map((c) =>
    c.userAId === user.id ? c.userB : c.userA
  );

  return (
    <TeamDetailClient
      team={JSON.parse(JSON.stringify(team))}
      currentUserId={user.id}
      myConnections={connectionUsers.map((u) => u.id)}
      hasPendingRequest={!!myJoinRequest}
    />
  );
}
