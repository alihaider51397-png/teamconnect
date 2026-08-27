import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { profileSchema } from "@/lib/validation";
import { joinCsv } from "@/lib/utils";

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;

  // Update user name + image
  await prisma.user.update({
    where: { id: user.id },
    data: { name: d.name },
  });

  // Update profile
  await prisma.profile.upsert({
    where: { userId: user.id },
    update: {
      headline: d.headline || null,
      bio: d.bio || null,
      location: d.location || null,
      role: d.role || null,
      availability: d.availability || null,
      lookingFor: joinCsv(d.lookingFor),
      githubUrl: d.githubUrl || null,
      linkedinUrl: d.linkedinUrl || null,
      portfolioUrl: d.portfolioUrl || null,
      githubUsername: d.githubUsername || null,
      onboarded: true,
    },
    create: {
      userId: user.id,
      headline: d.headline || null,
      bio: d.bio || null,
      location: d.location || null,
      role: d.role || null,
      availability: d.availability || null,
      lookingFor: joinCsv(d.lookingFor),
      githubUrl: d.githubUrl || null,
      linkedinUrl: d.linkedinUrl || null,
      portfolioUrl: d.portfolioUrl || null,
      githubUsername: d.githubUsername || null,
      onboarded: true,
    },
  });

  // Update skills: replace all
  if (d.skills && d.skills.length > 0) {
    await prisma.userSkill.deleteMany({ where: { userId: user.id } });
    const skillRecords = await prisma.skill.findMany({
      where: { name: { in: d.skills } },
    });
    await prisma.userSkill.createMany({
      data: skillRecords.map((s) => ({ userId: user.id, skillId: s.id, level: 3 })),
    });
  }

  return NextResponse.json({ ok: true });
}
