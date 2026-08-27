import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { ProfileClient } from "@/components/profiles/profile-client";

export default async function ProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const profile = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      profile: true,
      skills: { include: { skill: true } },
      experiences: true,
      achievements: true,
      projects: true,
      teams: {
        include: {
          team: {
            select: {
              id: true, name: true, description: true,
              hackathon: { select: { name: true } },
            },
          },
        },
      },
      posts: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!profile) notFound();

  const isOwn = profile.id === user.id;

  // Determine connection status
  let connectionStatus: "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "CONNECTED" = "NONE";
  if (!isOwn) {
    const [a, b] = [user.id, profile.id].sort();
    const connection = await prisma.connection.findUnique({
      where: { userAId_userBId: { userAId: a, userBId: b } },
    });
    if (connection) {
      connectionStatus = "CONNECTED";
    } else {
      const req = await prisma.connectionRequest.findFirst({
        where: {
          status: "PENDING",
          OR: [
            { requesterId: user.id, receiverId: profile.id },
            { requesterId: profile.id, receiverId: user.id },
          ],
        },
      });
      if (req) {
        connectionStatus = req.requesterId === user.id ? "PENDING_SENT" : "PENDING_RECEIVED";
      }
    }
  }

  return (
    <ProfileClient
      profile={JSON.parse(JSON.stringify(profile))}
      isOwn={isOwn}
      currentUserId={user.id}
      connectionStatus={connectionStatus}
    />
  );
}
