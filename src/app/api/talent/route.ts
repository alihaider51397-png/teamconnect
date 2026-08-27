import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { talentRequestSchema } from "@/lib/validation";
import { joinCsv } from "@/lib/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const requests = await prisma.talentRequest.findMany({
    where: { status: "OPEN" },
    include: {
      creator: { select: { id: true, name: true, image: true, profile: { select: { role: true } } } },
      applications: { where: { userId: user.id } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(requests);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = talentRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;

  const request = await prisma.talentRequest.create({
    data: {
      title: d.title,
      description: d.description || null,
      role: d.role || null,
      requiredSkills: joinCsv(d.requiredSkills),
      type: d.type,
      location: d.location,
      commitment: d.commitment || null,
      hackathonId: d.hackathonId || null,
      creatorId: user.id,
      status: "OPEN",
    },
  });

  return NextResponse.json({ ok: true, request });
}
