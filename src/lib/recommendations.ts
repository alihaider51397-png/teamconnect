import { prisma } from "@/lib/db";
import { matchScore, toMatchableProfile } from "@/lib/matching";
import { splitCsv } from "@/lib/utils";

export type DeveloperWithMatch = {
  id: string;
  name: string | null;
  image: string | null;
  role: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  availability: string | null;
  lookingFor: string[];
  skills: { name: string }[];
  match: number;
  reasons: string[];
  githubUsername: string | null;
};

export async function getRecommendedDevelopers(
  userId: string,
  limit = 10
): Promise<DeveloperWithMatch[]> {
  const me = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      skills: { include: { skill: true } },
    },
  });
  if (!me) return [];

  const myProfile = toMatchableProfile(me);
  // enrich interests from lookingFor + skills categories
  const myInterests = [
    ...splitCsv(me.profile?.lookingFor),
    ...me.skills.map((s) => s.skill.category),
  ];
  myProfile.interests = myInterests;

  // Get all other users
  const others = await prisma.user.findMany({
    where: {
      id: { not: userId },
      profile: { onboarded: true },
    },
    include: {
      profile: true,
      skills: { include: { skill: true } },
    },
    take: 100,
  });

  const scored = others
    .map((o) => {
      const theirProfile = toMatchableProfile(o);
      theirProfile.interests = [
        ...splitCsv(o.profile?.lookingFor),
        ...o.skills.map((s) => s.skill.category),
      ];
      const result = matchScore(myProfile, theirProfile);
      return {
        id: o.id,
        name: o.name,
        image: o.image,
        role: o.profile?.role ?? null,
        headline: o.profile?.headline ?? null,
        bio: o.profile?.bio ?? null,
        location: o.profile?.location ?? null,
        availability: o.profile?.availability ?? null,
        lookingFor: splitCsv(o.profile?.lookingFor),
        skills: o.skills.map((s) => ({ name: s.skill.name })),
        match: result.score,
        reasons: result.reasons,
        githubUsername: o.profile?.githubUsername ?? null,
      };
    })
    .filter((d) => d.match > 0)
    .sort((a, b) => b.match - a.match)
    .slice(0, limit);

  return scored;
}

export async function getTeamsNeedingSkills(userId: string, limit = 5) {
  const me = await prisma.user.findUnique({
    where: { id: userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!me) return [];
  const mySkillNames = me.skills.map((s) => s.skill.name.toLowerCase());

  const teams = await prisma.team.findMany({
    where: { status: "RECRUITING" },
    include: {
      leader: { select: { name: true, image: true } },
      members: true,
      hackathon: { select: { name: true } },
    },
  });

  return teams
    .map((t) => {
      const required = splitCsv(t.requiredSkills).map((s) => s.toLowerCase());
      const openRoles = splitCsv(t.openRoles);
      // score: how many of my skills match required skills / open roles
      const skillMatch = required.filter((r) =>
        mySkillNames.some((m) => r.includes(m) || m.includes(r))
      ).length;
      const hasSpace = t.members.length < t.maxSize;
      const score = skillMatch * 10 + (hasSpace ? 5 : 0);
      return { team: t, score, openRoles, hasSpace };
    })
    .filter((t) => t.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((t) => t.team);
}

export async function getRecommendedHackathons(userId: string, limit = 4) {
  const me = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      skills: { include: { skill: true } },
    },
  });
  if (!me) return [];

  const myInterests = new Set(
    [
      ...splitCsv(me.profile?.lookingFor),
      ...me.skills.map((s) => s.skill.name.toLowerCase()),
      ...me.skills.map((s) => s.skill.category.toLowerCase()),
    ].map((s) => s.toLowerCase())
  );

  const hackathons = await prisma.hackathon.findMany({
    where: { startDate: { gte: new Date() } },
    orderBy: { startDate: "asc" },
  });

  const myInterestsArr = Array.from(myInterests);
  return hackathons
    .map((h) => {
      const techs = splitCsv(h.technologies).map((t) => t.toLowerCase());
      const theme = (h.theme || "").toLowerCase();
      const score =
        techs.filter((t) => myInterests.has(t) || myInterestsArr.some((i) => t.includes(i) || i.includes(t))).length +
        (theme && myInterestsArr.some((i) => theme.includes(i) || i.includes(theme)) ? 2 : 0);
      return { hackathon: h, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((h) => h.hackathon);
}

export function profileStrengthPercent(profile: any, skillsCount: number): number {
  let total = 0;
  let have = 0;
  const checks = [
    !!profile?.headline,
    !!profile?.bio,
    !!profile?.location,
    !!profile?.role,
    !!profile?.availability,
    !!profile?.lookingFor,
    skillsCount >= 3,
    !!profile?.githubUrl || !!profile?.githubUsername,
    !!profile?.linkedinUrl,
    !!profile?.portfolioUrl,
  ];
  checks.forEach((c) => {
    total++;
    if (c) have++;
  });
  return Math.round((have / total) * 100);
}
