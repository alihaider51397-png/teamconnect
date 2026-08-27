"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Users, Trophy, Target, Layers } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DeveloperCard, type Developer } from "@/components/discovery/developer-card";
import { SwipeDeck } from "@/components/discovery/swipe-deck";
import { DiscoverFilters, type Filters } from "@/components/discovery/discover-filters";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function DiscoverClient(props: any) {
  return (
    <React.Suspense fallback={null}>
      <DiscoverClientInner {...props} />
    </React.Suspense>
  );
}

type Team = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  maxSize: number;
  status: string;
  openRoles: string[];
  members: { id: string }[];
  hackathon: { name: string } | null;
};
type Hackathon = {
  id: string;
  name: string;
  theme: string | null;
  mode: string;
  prizePool: string | null;
  startDate: string;
};
type Talent = {
  id: string;
  title: string;
  description: string | null;
  role: string | null;
  type: string;
  location: string;
  requiredSkills: string[];
  creator: { name: string | null; image: string | null };
};

function DiscoverClientInner({
  developers,
  teams,
  hackathons,
  talent,
  currentUserId,
}: {
  developers: Developer[];
  teams: Team[];
  hackathons: Hackathon[];
  talent: Talent[];
  currentUserId: string;
}) {
  const params = useSearchParams();
  const initialTab = (params.get("tab") as string) || "teammates";
  const [filters, setFilters] = React.useState<Filters>({
    query: "",
    skills: [],
    roles: [],
    availability: [],
  });

  const filteredDevs = developers.filter((d) => {
    if (filters.query) {
      const q = filters.query.toLowerCase();
      const matches =
        d.name?.toLowerCase().includes(q) ||
        d.role?.toLowerCase().includes(q) ||
        d.headline?.toLowerCase().includes(q) ||
        d.skills.some((s) => s.name.toLowerCase().includes(q));
      if (!matches) return false;
    }
    if (filters.skills.length > 0) {
      const has = filters.skills.some((s) =>
        d.skills.some((ds) => ds.name.toLowerCase() === s.toLowerCase())
      );
      if (!has) return false;
    }
    if (filters.roles.length > 0 && !filters.roles.includes(d.role || "")) return false;
    if (filters.availability.length > 0 && !filters.availability.includes(d.availability || "")) return false;
    return true;
  });

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 right-1/4 h-[200px] w-[300px] bg-brand-600/15 rounded-full blur-[80px]" />
        <div className="absolute top-10 left-1/4 h-[150px] w-[250px] bg-cyan-500/10 rounded-full blur-[60px]" />
        <div className="container relative max-w-6xl py-8 md:py-10">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Discover your next <span className="text-gradient">teammate.</span>
          </h1>
          <p className="mt-1.5 text-muted-foreground">Find developers, teams, hackathons, and opportunities.</p>
        </div>
      </div>

      <div className="container max-w-6xl py-6 space-y-6">
        <DiscoverFilters filters={filters} onChange={setFilters} />

        <Tabs defaultValue={initialTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="teammates" className="flex-1 sm:flex-initial">
              <Users className="h-3.5 w-3.5 mr-1.5" /> Teammates
          </TabsTrigger>
          <TabsTrigger value="teams" className="flex-1 sm:flex-initial">
            <Layers className="h-3.5 w-3.5 mr-1.5" /> Teams
          </TabsTrigger>
          <TabsTrigger value="hackathons" className="flex-1 sm:flex-initial">
            <Trophy className="h-3.5 w-3.5 mr-1.5" /> Hackathons
          </TabsTrigger>
          <TabsTrigger value="talent" className="flex-1 sm:flex-initial">
            <Target className="h-3.5 w-3.5 mr-1.5" /> Talent
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teammates" className="mt-6">
          <div className="grid lg:grid-cols-[1fr_320px] gap-6">
            <div className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">
                {filteredDevs.length} developers found
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {filteredDevs.map((d) => (
                  <DeveloperCard key={d.id} developer={d} currentUserId={currentUserId} />
                ))}
              </div>
              {filteredDevs.length === 0 && (
                <EmptyState
                  icon={<Users className="h-5 w-5" />}
                  title="No developers match your filters"
                  description="Try clearing some filters."
                />
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium mb-3">Quick match</h3>
              <SwipeDeck developers={filteredDevs} currentUserId={currentUserId} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="teams" className="mt-6">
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
                  {t.openRoles.map((r) => <Badge key={r} variant="brand">{r}</Badge>)}
                </div>
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/teams/${t.id}`}>View Team</Link>
                </Button>
              </Card>
            ))}
            {teams.length === 0 && (
              <EmptyState icon={<Layers className="h-5 w-5" />} title="No teams found" />
            )}
          </div>
        </TabsContent>

        <TabsContent value="hackathons" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {hackathons.map((h) => (
              <Card key={h.id} className="p-4 hover:border-brand-500/40 transition-colors">
                <div className="flex items-start justify-between">
                  <Badge variant="outline">{h.mode}</Badge>
                  <span className="text-xs text-muted-foreground">{new Date(h.startDate).toLocaleDateString()}</span>
                </div>
                <h3 className="mt-2 font-semibold text-sm">{h.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{h.theme}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-400">{h.prizePool}</span>
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={`/hackathons/${h.id}`}>View</Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="talent" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {talent.map((t) => (
              <Card key={t.id} className="p-4 hover:border-brand-500/40 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm">{t.title}</h3>
                  <Badge variant={t.type === "PAID" ? "success" : "outline"}>{t.type}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.requiredSkills.map((s) => <Badge key={s} variant="outline" className="font-mono text-[10px]">{s}</Badge>)}
                </div>
                <Button size="sm" variant="ghost" className="mt-3 w-full" asChild>
                  <Link href={`/talent/${t.id}`}>View & Apply</Link>
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}
