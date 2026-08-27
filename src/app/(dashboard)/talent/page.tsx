import Link from "next/link";
import { Target, ArrowRight, DollarSign, Heart, MapPin, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { CreateTalentDialog } from "@/components/talent/create-talent-dialog";
import { initials, splitCsv, timeAgo } from "@/lib/utils";

export default async function TalentPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [requests, myRequests] = await Promise.all([
    prisma.talentRequest.findMany({
      where: { status: "OPEN" },
      include: {
        creator: { select: { id: true, name: true, image: true, profile: { select: { role: true } } } },
        applications: { where: { userId: user.id } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.talentRequest.findMany({
      where: { creatorId: user.id },
      include: {
        applications: { where: { status: "PENDING" } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 left-1/3 h-[200px] w-[300px] bg-brand-600/12 rounded-full blur-[80px]" />
        <div className="container relative max-w-6xl py-8 md:py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Find <span className="text-gradient">Talent</span>
              </h1>
              <p className="mt-1.5 text-muted-foreground">Recruit contributors for your projects.</p>
            </div>
            <CreateTalentDialog />
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-8 space-y-8">

      {myRequests.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Requests</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {myRequests.map((r) => (
              <Card key={r.id} className="p-4 border-brand-500/30">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm">{r.title}</h3>
                  <Badge variant={r.status === "OPEN" ? "success" : "outline"}>{r.status}</Badge>
                </div>
                {r.applications.length > 0 && (
                  <p className="mt-2 text-xs text-brand-400">{r.applications.length} new application(s)</p>
                )}
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/talent/${r.id}`}>View <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Open Roles</h2>
        {requests.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {requests.map((r) => (
              <Card key={r.id} className="p-4 hover:border-brand-500/40 transition-colors flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm">{r.title}</h3>
                  <Badge variant={r.type === "PAID" ? "success" : "outline"}>
                    {r.type === "PAID" ? <><DollarSign className="h-3 w-3 inline" /> Paid</> : <><Heart className="h-3 w-3 inline" /> Volunteer</>}
                  </Badge>
                </div>
                {r.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{r.description}</p>}
                {r.role && <p className="mt-2 text-xs text-muted-foreground">Role: <span className="text-foreground font-medium">{r.role}</span></p>}
                <div className="mt-2 flex flex-wrap gap-1 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.location}</span>
                  {r.commitment && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {r.commitment}</span>}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {splitCsv(r.requiredSkills).map((s) => <Badge key={s} variant="outline" className="font-mono text-[10px]">{s}</Badge>)}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    {r.creator.image && <AvatarImage src={r.creator.image} alt={r.creator.name || ""} />}
                    <AvatarFallback className="text-[10px]">{initials(r.creator.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">{r.creator.name} · {timeAgo(r.createdAt)}</span>
                </div>
                <div className="mt-auto pt-3">
                  {r.applications.length > 0 ? (
                    <Badge variant="warning" className="w-full justify-center">Applied</Badge>
                  ) : r.creator.id === user.id ? (
                    <Badge variant="brand" className="w-full justify-center">Your request</Badge>
                  ) : (
                    <Button size="sm" variant="brand" className="w-full" asChild>
                      <Link href={`/talent/${r.id}`}>Apply <ArrowRight className="h-3 w-3" /></Link>
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Target className="h-5 w-5" />}
            title="No open roles"
            description="Post a talent request to find contributors."
          />
        )}
      </div>
      </div>
    </div>
  );
}
