import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar, MapPin, Users, Trophy, ExternalLink, ArrowRight,
  Target, Layers, UserPlus,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SaveHackathonButton } from "@/components/hackathons/save-button";
import { CreateTeamDialog } from "@/components/teams/create-team-dialog";
import { formatDate, splitCsv } from "@/lib/utils";

export default async function HackathonDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const hackathon = await prisma.hackathon.findUnique({
    where: { id: params.id },
    include: {
      teams: {
        where: { status: "RECRUITING" },
        include: {
          leader: { select: { name: true, image: true } },
          members: true,
        },
        take: 6,
      },
      savedBy: { where: { userId: user.id } },
    },
  });

  if (!hackathon) notFound();

  const isSaved = hackathon.savedBy.length > 0;

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div>
        <Link href="/hackathons" className="text-sm text-muted-foreground hover:text-foreground">← Back to hackathons</Link>
      </div>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{hackathon.mode}</Badge>
              {hackathon.theme && <Badge variant="brand">{hackathon.theme}</Badge>}
            </div>
            <h1 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight">{hackathon.name}</h1>
            {hackathon.organizer && <p className="mt-1 text-sm text-muted-foreground">by {hackathon.organizer}</p>}
            {hackathon.description && <p className="mt-3 text-muted-foreground">{hackathon.description}</p>}
          </div>
          <SaveHackathonButton hackathonId={hackathon.id} initiallySaved={isSaved} />
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-3 text-sm">
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Dates" value={`${formatDate(hackathon.startDate)}${hackathon.endDate ? ` — ${formatDate(hackathon.endDate)}` : ""}`} />
          {hackathon.regDeadline && <InfoRow icon={<Calendar className="h-4 w-4" />} label="Registration deadline" value={formatDate(hackathon.regDeadline)} />}
          {hackathon.location && <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={hackathon.location} />}
          {hackathon.teamSize && <InfoRow icon={<Users className="h-4 w-4" />} label="Team size" value={hackathon.teamSize} />}
          {hackathon.prizePool && <InfoRow icon={<Trophy className="h-4 w-4" />} label="Prize pool" value={hackathon.prizePool} />}
        </div>

        {hackathon.technologies && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Technologies</p>
            <div className="flex flex-wrap gap-1.5">
              {splitCsv(hackathon.technologies).map((t) => (
                <Badge key={t} variant="outline" className="font-mono text-[11px]">{t}</Badge>
              ))}
            </div>
          </div>
        )}

        {hackathon.websiteUrl && (
          <Button variant="outline" className="mt-5" asChild>
            <a href={hackathon.websiteUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" /> Official Website
            </a>
          </Button>
        )}
      </Card>

      {/* Find teammates CTA */}
      <Card className="p-6 border-brand-500/30 bg-gradient-to-br from-brand-500/5 to-cyan-500/5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Find teammates for this hackathon</h2>
            <p className="mt-1 text-sm text-muted-foreground">Discover developers who want to join a team for {hackathon.name}.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="brand" asChild>
              <Link href={`/discover?tab=teammates`}>
                <Target className="h-4 w-4" /> Find Teammates
              </Link>
            </Button>
            <CreateTeamDialog hackathons={[{ id: hackathon.id, name: hackathon.name }]} />
          </div>
        </div>
      </Card>

      {/* Teams for this hackathon */}
      {hackathon.teams.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Teams forming for this hackathon</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {hackathon.teams.map((t) => (
              <Card key={t.id} className="p-4 hover:border-brand-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t.name}</h3>
                  <Badge variant="outline">{t.members.length}/{t.maxSize}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {splitCsv(t.openRoles).map((r) => <Badge key={r} variant="brand">{r}</Badge>)}
                </div>
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/teams/${t.id}`}>View Team <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
