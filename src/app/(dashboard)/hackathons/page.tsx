import Link from "next/link";
import { Trophy, Calendar, MapPin, Users, ArrowRight, Bookmark } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SaveHackathonButton } from "@/components/hackathons/save-button";
import { formatDate, splitCsv } from "@/lib/utils";

export default async function HackathonsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [hackathons, savedHackathons] = await Promise.all([
    prisma.hackathon.findMany({
      where: { startDate: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      orderBy: { startDate: "asc" },
    }),
    prisma.savedHackathon.findMany({
      where: { userId: user.id },
      select: { hackathonId: true },
    }),
  ]);

  const savedIds = new Set(savedHackathons.map((s) => s.hackathonId));

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 right-1/3 h-[200px] w-[300px] bg-amber-500/12 rounded-full blur-[80px]" />
        <div className="absolute top-10 left-1/4 h-[150px] w-[250px] bg-brand-600/10 rounded-full blur-[60px]" />
        <div className="container relative max-w-6xl py-8 md:py-10">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            <span className="text-gradient">Hackathons</span>
          </h1>
          <p className="mt-1.5 text-muted-foreground">Discover upcoming events and find teammates for them.</p>
        </div>
      </div>

      <div className="container max-w-6xl py-8 space-y-6">

      {hackathons.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hackathons.map((h) => (
            <Card key={h.id} className="p-5 hover:border-brand-500/40 transition-colors flex flex-col">
              <div className="flex items-start justify-between">
                <Badge variant="outline">{h.mode}</Badge>
                <SaveHackathonButton hackathonId={h.id} initiallySaved={savedIds.has(h.id)} />
              </div>
              <h3 className="mt-3 font-semibold">{h.name}</h3>
              {h.organizer && <p className="text-xs text-muted-foreground">by {h.organizer}</p>}
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{h.description}</p>

              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {formatDate(h.startDate)}{h.endDate ? ` — ${formatDate(h.endDate)}` : ""}</div>
                {h.location && <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {h.location}</div>}
                {h.teamSize && <div className="flex items-center gap-1.5"><Users className="h-3 w-3" /> Team size: {h.teamSize}</div>}
              </div>

              {h.theme && (
                <div className="mt-3">
                  <Badge variant="brand">{h.theme}</Badge>
                </div>
              )}

              {h.technologies && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {splitCsv(h.technologies).slice(0, 4).map((t) => (
                    <Badge key={t} variant="outline" className="text-[10px] font-mono">{t}</Badge>
                  ))}
                </div>
              )}

              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-emerald-400">{h.prizePool}</span>
                <Button size="sm" variant="ghost" asChild>
                  <Link href={`/hackathons/${h.id}`}>View <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Trophy className="h-5 w-5" />}
          title="No upcoming hackathons"
          description="Check back soon for new events."
        />
      )}
      </div>
    </div>
  );
}
