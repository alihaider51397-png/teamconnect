import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { CommunityClient } from "@/components/community/community-client";

export default async function CommunityPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: {
        select: {
          id: true, name: true, image: true,
          profile: { select: { role: true, headline: true } },
        },
      },
      comments: {
        include: { author: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: "asc" },
      },
      likes: { select: { userId: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return (
    <CommunityClient
      initialPosts={JSON.parse(JSON.stringify(posts))}
      currentUserId={user.id}
    />
  );
}
