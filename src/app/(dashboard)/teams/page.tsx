import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { CreateTeamDialog } from "@/components/teams/create-team-dialog";
import { initials, splitCsv } from "@/lib/utils";

export default async function TeamsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [teams, myTeams, hackathons] = await Promise.all([
    prisma.team.findMany({
      where: { status: "RECRUITING" },
      include: {
        leader: { select: { id: true, name: true, image: true } },
        members: { include: { user: { select: { id: true, name: true, image: true, profile: { select: { role: true } } } } } },
        hackathon: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.team.findMany({
      where: { members: { some: { userId: user.id } } },
      include: {
        leader: { select: { name: true } },
        members: true,
        hackathon: { select: { name: true } },
      },
    }),
    prisma.hackathon.findMany({
      where: { startDate: { gte: new Date() } },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 left-1/3 h-[200px] w-[300px] bg-cyan-500/12 rounded-full blur-[80px]" />
        <div className="container relative max-w-6xl py-8 md:py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                <span className="text-gradient">Teams</span>
              </h1>
              <p className="mt-1.5 text-muted-foreground">Find a team to join or create your own.</p>
            </div>
            <CreateTeamDialog hackathons={hackathons} />
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-8 space-y-8">

      {myTeams.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Teams</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {myTeams.map((t) => (
              <Card key={t.id} className="p-4 border-brand-500/30">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t.name}</h3>
                  <Badge variant="brand">{t.members.length}/{t.maxSize}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                {t.hackathon && (
                  <p className="mt-2 text-xs text-muted-foreground">Target: <span className="text-foreground font-medium">{t.hackathon.name}</span></p>
                )}
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/teams/${t.id}`}>View Team <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Teams Recruiting</h2>
        {teams.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {teams.map((t) => (
              <Card key={t.id} className="p-4 hover:border-brand-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t.name}</h3>
                  <Badge variant="outline">{t.members.length}/{t.maxSize}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                {t.hackathon && (
                  <p className="mt-2 text-xs text-muted-foreground">Target: <span className="text-foreground font-medium">{t.hackathon.name}</span></p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {splitCsv(t.openRoles).map((r) => <Badge key={r} variant="brand">{r}</Badge>)}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    {t.leader.image && <AvatarImage src={t.leader.image} alt={t.leader.name || ""} />}
                    <AvatarFallback className="text-[10px]">{initials(t.leader.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">Led by {t.leader.name}</span>
                </div>
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/teams/${t.id}`}>View Team <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No teams recruiting yet"
            description="Be the first to create a team."
          />
        )}
      </div>
      </div>
    </div>
  );
}
