import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { teamSchema } from "@/lib/validation";
import { joinCsv } from "@/lib/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const teams = await prisma.team.findMany({
    include: {
      leader: { select: { id: true, name: true, image: true } },
      members: { include: { user: { select: { id: true, name: true, image: true, profile: { select: { role: true } } } } } },
      hackathon: { select: { id: true, name: true } },
      _count: { select: { joinRequests: { where: { status: "PENDING" } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(teams);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = teamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;

  const team = await prisma.team.create({
    data: {
      name: d.name,
      description: d.description || null,
      projectIdea: d.projectIdea || null,
      category: d.category || null,
      hackathonId: d.hackathonId || null,
      maxSize: d.maxSize,
      leaderId: user.id,
      requiredSkills: joinCsv(d.requiredSkills),
      openRoles: joinCsv(d.openRoles),
      status: "RECRUITING",
      members: {
        create: { userId: user.id, role: "Lead" },
      },
    },
  });

  return NextResponse.json({ ok: true, team });
}
