import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { TalentDetailClient } from "@/components/talent/talent-detail-client";

export default async function TalentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const request = await prisma.talentRequest.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true, image: true } },
      applications: {
        include: {
          user: {
            select: {
              id: true, name: true, image: true,
              profile: { select: { role: true, headline: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!request) notFound();

  const myApplication = await prisma.talentApplication.findUnique({
    where: { talentRequestId_userId: { talentRequestId: request.id, userId: user.id } },
  });

  return (
    <TalentDetailClient
      request={JSON.parse(JSON.stringify(request))}
      currentUserId={user.id}
      hasApplied={!!myApplication}
    />
  );
}
