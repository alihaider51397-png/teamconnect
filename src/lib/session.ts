import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type CurrentUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  profile?: {
    id: string;
    headline?: string | null;
    role?: string | null;
    availability?: string | null;
    lookingFor?: string | null;
    onboarded: boolean;
    githubUsername?: string | null;
  } | null;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      profile: {
        select: {
          id: true,
          headline: true,
          role: true,
          availability: true,
          lookingFor: true,
          onboarded: true,
          githubUsername: true,
        },
      },
    },
  });
  return user as CurrentUser | null;
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireOnboardedUser(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.profile?.onboarded) {
    throw new Error("Onboarding required");
  }
  return user;
}
