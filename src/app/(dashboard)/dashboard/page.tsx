import Link from "next/link";
import { ArrowRight, Users, Trophy, Target, Sparkles, TrendingUp, Bell, MessageSquare, Zap, Rocket, Flame } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  getRecommendedDevelopers,
  getTeamsNeedingSkills,
  getRecommendedHackathons,
  profileStrengthPercent,
} from "@/lib/recommendations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { DeveloperCard } from "@/components/discovery/developer-card";
import { initials, splitCsv, timeAgo } from "@/lib/utils";

export default async function DashboardPage() {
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

  const [recommendedDevs, teamsForSkills, recommendedHacks] = await Promise.all([
    getRecommendedDevelopers(user.id, 4),
    getTeamsNeedingSkills(user.id, 3),
    getRecommendedHackathons(user.id, 3),
  ]);

  const connections = await prisma.connection.count({
    where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
  });
  const pendingRequests = await prisma.connectionRequest.count({
    where: { receiverId: user.id, status: "PENDING" },
  });
  const teamInvites = await prisma.teamInvitation.count({
    where: { inviteeId: user.id, status: "PENDING" },
  });

  const recentPosts = await prisma.post.findMany({
    take: 3,
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true, image: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const strength = profileStrengthPercent(fullUser.profile, fullUser.skills.length);
  const firstName = user.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen">
      {/* Hero header with gradient */}
      <div className="relative overflow-hidden border-b border-border">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid-fade opacity-50" />
        <div className="absolute top-0 left-1/4 h-[300px] w-[400px] bg-brand-600/15 rounded-full blur-[100px]" />
        <div className="absolute top-10 right-1/4 h-[200px] w-[300px] bg-cyan-500/10 rounded-full blur-[80px]" />

        <div className="container relative max-w-6xl py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="animate-fade-in">
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {greeting}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                Welcome back, {firstName} <span className="inline-block animate-pulse">👋</span>
              </h1>
              <p className="mt-2 text-muted-foreground text-lg max-w-xl">
                {recommendedDevs.length > 0
                  ? `You have ${recommendedDevs.length} new developer matches waiting.`
                  : "Complete your profile to get personalized matches."}
              </p>
            </div>

            {/* Quick actions */}
            <div className="flex flex-wrap gap-2">
              <Button variant="brand" size="lg" asChild className="glow-sm">
                <Link href="/discover">
                  <Sparkles className="h-4 w-4" /> Find Teammates
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/hackathons">
                  <Trophy className="h-4 w-4" /> Browse Hackathons
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-8 space-y-8">
        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Connections"
            value={connections}
            icon={<Users className="h-4 w-4" />}
            gradient="from-brand-500/20 to-brand-500/5"
            iconBg="bg-brand-500/15 text-brand-400"
          />
          <StatCard
            label="Pending Requests"
            value={pendingRequests}
            icon={<Bell className="h-4 w-4" />}
            gradient="from-amber-500/20 to-amber-500/5"
            iconBg="bg-amber-500/15 text-amber-400"
          />
          <StatCard
            label="Team Invites"
            value={teamInvites}
            icon={<Target className="h-4 w-4" />}
            gradient="from-cyan-500/20 to-cyan-500/5"
            iconBg="bg-cyan-500/15 text-cyan-400"
          />
          <StatCard
            label="Profile Strength"
            value={`${strength}%`}
            icon={<TrendingUp className="h-4 w-4" />}
            gradient="from-emerald-500/20 to-emerald-500/5"
            iconBg="bg-emerald-500/15 text-emerald-400"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recommended developers */}
          <div className="lg:col-span-2 space-y-4">
            <SectionHeader
              title="Recommended Developers"
              subtitle="Top matching profiles for you"
              href="/discover"
              icon={<Users className="h-4 w-4" />}
            />
            {recommendedDevs.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {recommendedDevs.slice(0, 4).map((d) => (
                  <DeveloperCard key={d.id} developer={d} currentUserId={user.id} compact />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No matches yet"
                description="Add more skills or interests to improve your recommendations."
                action={<Button size="sm" asChild><Link href="/settings">Update Profile</Link></Button>}
              />
            )}
          </div>

          {/* Sidebar: profile strength + network */}
          <div className="space-y-4">
            {/* Profile strength */}
            <Card className="border-gradient overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-brand-400" />
                  Profile Strength
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-3xl font-bold text-gradient">{strength}%</span>
                  </div>
                  <Badge variant={strength >= 80 ? "success" : strength >= 50 ? "warning" : "outline"}>
                    {strength >= 80 ? "Strong" : strength >= 50 ? "Good" : "Needs work"}
                  </Badge>
                </div>
                <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 via-brand-400 to-cyan-400 transition-all duration-500"
                    style={{ width: `${strength}%` }}
                  />
                </div>
                {strength < 100 && (
                  <Button size="sm" variant="outline" className="w-full" asChild>
                    <Link href="/settings">Complete Profile <ArrowRight className="h-3 w-3" /></Link>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Network */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="h-4 w-4 text-cyan-400" />
                  Your Network
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <NetworkRow href="/discover" icon={<Users className="h-4 w-4" />} label="Connections" value={connections} />
                <NetworkRow href="/notifications" icon={<Bell className="h-4 w-4" />} label="Pending requests" value={pendingRequests} highlight={pendingRequests > 0} />
                <NetworkRow href="/notifications" icon={<Target className="h-4 w-4" />} label="Invitations" value={teamInvites} highlight={teamInvites > 0} />
              </CardContent>
            </Card>

            {/* Quick links */}
            <Card className="bg-gradient-to-br from-brand-500/10 to-cyan-500/5 border-brand-500/20">
              <CardContent className="pt-6 space-y-2">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-4 w-4 text-brand-400" />
                  <span className="text-sm font-semibold">Quick Actions</span>
                </div>
                <Link href="/teams" className="flex items-center justify-between rounded-lg p-2.5 hover:bg-accent/50 transition-colors group">
                  <span className="text-sm flex items-center gap-2"><Rocket className="h-3.5 w-3.5 text-muted-foreground" /> Create a team</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
                <Link href="/talent" className="flex items-center justify-between rounded-lg p-2.5 hover:bg-accent/50 transition-colors group">
                  <span className="text-sm flex items-center gap-2"><Target className="h-3.5 w-3.5 text-muted-foreground" /> Post a role</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
                <Link href="/community" className="flex items-center justify-between rounded-lg p-2.5 hover:bg-accent/50 transition-colors group">
                  <span className="text-sm flex items-center gap-2"><Flame className="h-3.5 w-3.5 text-muted-foreground" /> Share an update</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Teams looking for skills */}
        <div className="space-y-4">
          <SectionHeader
            title="Teams Looking For Your Skills"
            subtitle="Teams that need what you have"
            href="/teams"
            icon={<Rocket className="h-4 w-4" />}
          />
          {teamsForSkills.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-4">
              {teamsForSkills.map((t) => (
                <Card key={t.id} className="p-5 hover:border-brand-500/40 hover:glow-sm transition-all group">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold group-hover:text-brand-300 transition-colors">{t.name}</h3>
                    <Badge variant="outline">{t.members.length}/{t.maxSize}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                  {t.hackathon && (
                    <p className="mt-2 text-xs text-muted-foreground">Target: <span className="text-foreground font-medium">{t.hackathon.name}</span></p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {splitCsv(t.openRoles).map((r) => (
                      <Badge key={r} variant="brand">{r}</Badge>
                    ))}
                  </div>
                  <Button size="sm" variant="ghost" className="mt-4 w-full group" asChild>
                    <Link href={`/teams/${t.id}`}>View Team <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" /></Link>
                  </Button>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No teams match your skills yet"
              description="Browse all teams or create your own."
              action={<Button size="sm" asChild><Link href="/teams">Browse Teams</Link></Button>}
            />
          )}
        </div>

        {/* Recommended hackathons */}
        <div className="space-y-4">
          <SectionHeader
            title="Recommended Hackathons"
            subtitle="Based on your profile interests"
            href="/hackathons"
            icon={<Trophy className="h-4 w-4" />}
          />
          {recommendedHacks.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-4">
              {recommendedHacks.map((h) => (
                <Card key={h.id} className="p-5 hover:border-brand-500/40 hover:glow-sm transition-all group">
                  <div className="flex items-start justify-between">
                    <Badge variant="outline">{h.mode}</Badge>
                    <span className="text-xs text-muted-foreground">{timeAgo(h.startDate)}</span>
                  </div>
                  <h3 className="mt-3 font-semibold text-sm group-hover:text-brand-300 transition-colors">{h.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{h.theme}</p>
                  <div className="mt-4 flex items-center justify-between">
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
              title="No hackathons yet"
              description="Check back soon for new events."
            />
          )}
        </div>

        {/* Community */}
        <div className="space-y-4">
          <SectionHeader
            title="Community Activity"
            subtitle="Recent posts from developers"
            href="/community"
            icon={<Flame className="h-4 w-4" />}
          />
          {recentPosts.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-4">
              {recentPosts.map((p) => (
                <Card key={p.id} className="p-5 hover:border-brand-500/30 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8 ring-1 ring-border">
                      {p.author.image && <AvatarImage src={p.author.image} alt={p.author.name || ""} />}
                      <AvatarFallback className="bg-gradient-to-br from-brand-500 to-cyan-500 text-white text-[10px] font-bold">
                        {initials(p.author.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-xs">
                      <p className="font-medium">{p.author.name}</p>
                      <p className="text-muted-foreground">{timeAgo(p.createdAt)}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{p.content}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">♥ {p._count.likes}</span>
                    <span className="flex items-center gap-1">💬 {p._count.comments}</span>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon={<MessageSquare className="h-5 w-5" />} title="No posts yet" />
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  gradient,
  iconBg,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
}) {
  return (
    <Card className={`p-5 bg-gradient-to-br ${gradient} border-border/50 hover:border-brand-500/30 transition-all`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold">{value}</div>
    </Card>
  );
}

function NetworkRow({
  href,
  icon,
  label,
  value,
  highlight,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <Link href={href} className="flex items-center justify-between rounded-lg p-2.5 hover:bg-accent/50 transition-colors group">
      <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {label}
      </span>
      <span className={`flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold ${
        highlight ? "bg-brand-500 text-white" : "bg-muted text-foreground"
      }`}>
        {value}
      </span>
    </Link>
  );
}

function SectionHeader({
  title,
  subtitle,
  href,
  icon,
}: {
  title: string;
  subtitle: string;
  href: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          {icon && <span className="text-brand-400">{icon}</span>}
          {title}
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
      <Button size="sm" variant="ghost" asChild className="group">
        <Link href={href}>
          View all
          <ArrowRight className="h-3 w-3 ml-1 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </Button>
    </div>
  );
}
