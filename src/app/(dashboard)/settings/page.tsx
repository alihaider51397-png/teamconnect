import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { SettingsClient } from "@/components/settings/settings-client";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      profile: true,
      skills: { include: { skill: true } },
    },
  });
  if (!fullUser) return null;

  return (
    <SettingsClient
      profile={JSON.parse(JSON.stringify(fullUser.profile))}
      currentSkills={fullUser.skills.map((s) => s.skill.name)}
    />
  );
}
