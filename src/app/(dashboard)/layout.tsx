import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/layout/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      profile: { select: { onboarded: true } },
    },
  });

  if (!user) redirect("/signin");

  // Redirect to onboarding if not onboarded (except on the onboarding page itself)
  const isOnboarding = false; // this layout doesn't wrap /onboarding
  if (!user.profile?.onboarded && !isOnboarding) {
    redirect("/onboarding");
  }

  const unreadNotifs = await prisma.notification.count({
    where: { userId: user.id, read: false },
  });
  const unreadMessages = await prisma.message.count({
    where: {
      conversation: { members: { some: { userId: user.id } } },
      senderId: { not: user.id },
      NOT: {
        conversation: {
          members: {
            some: {
              userId: user.id,
              lastReadAt: { gte: new Date() },
            },
          },
        },
      },
    },
  });

  return (
    <AppShell
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
        onboarded: user.profile?.onboarded,
      }}
      unreadNotifs={unreadNotifs}
      unreadMessages={unreadMessages}
    >
      <div className="pb-20 md:pb-0">{children}</div>
    </AppShell>
  );
}
