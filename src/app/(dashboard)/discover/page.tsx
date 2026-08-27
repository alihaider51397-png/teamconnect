import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getRecommendedDevelopers } from "@/lib/recommendations";
import { DiscoverClient } from "@/components/discovery/discover-client";
import { splitCsv } from "@/lib/utils";

export default async function DiscoverPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [recommendedDevs, teams, hackathons, talent, myConnections, myRequests] = await Promise.all([
    getRecommendedDevelopers(user.id, 50),
    prisma.team.findMany({
      where: { status: "RECRUITING" },
      include: { members: true, hackathon: { select: { name: true } } },
      take: 20,
    }),
    prisma.hackathon.findMany({
      where: { startDate: { gte: new Date() } },
      orderBy: { startDate: "asc" },
      take: 12,
    }),
    prisma.talentRequest.findMany({
      where: { status: "OPEN" },
      include: { creator: { select: { name: true, image: true } } },
      take: 12,
    }),
    prisma.connection.findMany({
      where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
    }),
    prisma.connectionRequest.findMany({
      where: { OR: [{ requesterId: user.id }, { receiverId: user.id }] },
    }),
  ]);

  // Build connection status map
  const connectedIds = new Set<string>();
  myConnections.forEach((c) => {
    connectedIds.add(c.userAId === user.id ? c.userBId : c.userAId);
  });
  const pendingSentIds = new Set<string>();
  const pendingReceivedIds = new Set<string>();
  myRequests.forEach((r) => {
    if (r.status !== "PENDING") return;
    if (r.requesterId === user.id) pendingSentIds.add(r.receiverId);
    else pendingReceivedIds.add(r.requesterId);
  });

  const developers = recommendedDevs.map((d) => ({
    ...d,
    connectionStatus: (connectedIds.has(d.id)
      ? "CONNECTED"
      : pendingSentIds.has(d.id)
      ? "PENDING_SENT"
      : pendingReceivedIds.has(d.id)
      ? "PENDING_RECEIVED"
      : "NONE") as "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "CONNECTED",
  }));

  const teamsData = teams.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    category: t.category,
    maxSize: t.maxSize,
    status: t.status,
    openRoles: splitCsv(t.openRoles),
    members: t.members.map((m) => ({ id: m.userId as string })),
    hackathon: t.hackathon,
  }));

  const hackathonsData = hackathons.map((h) => ({
    id: h.id,
    name: h.name,
    theme: h.theme,
    mode: h.mode,
    prizePool: h.prizePool,
    startDate: h.startDate.toISOString(),
  }));

  const talentData = talent.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    role: t.role,
    type: t.type,
    location: t.location,
    requiredSkills: splitCsv(t.requiredSkills),
    creator: { name: t.creator.name, image: t.creator.image },
  }));

  return (
    <DiscoverClient
      developers={developers}
      teams={teamsData}
      hackathons={hackathonsData}
      talent={talentData}
      currentUserId={user.id}
    />
  );
}
