"use client";

import * as React from "react";
import Link from "next/link";
import {
  MapPin, Clock, Github, Linkedin, Globe, Sparkles, Heart,
  Eye, MessageSquare, UserPlus, Check, Target, Trophy, Code, Star,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { cn, initials, splitCsv, formatDate, timeAgo } from "@/lib/utils";

type ProfileData = {
  id: string;
  name: string | null;
  image: string | null;
  profile: {
    headline: string | null;
    bio: string | null;
    location: string | null;
    role: string | null;
    availability: string | null;
    lookingFor: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    portfolioUrl: string | null;
    githubUsername: string | null;
    githubData: string | null;
  } | null;
  skills: { skill: { id: string; name: string; category: string }; level: number }[];
  experiences: { id: string; title: string; company: string | null; description: string | null; startDate: string | null; endDate: string | null; current: boolean }[];
  achievements: { id: string; title: string; description: string | null; date: string | null }[];
  projects: { id: string; name: string; description: string | null; technologies: string | null; githubUrl: string | null; demoUrl: string | null; category: string | null }[];
  teams: { id: string; role: string | null; team: { id: string; name: string; description: string | null; hackathon: { name: string } | null } }[];
  posts: { id: string; content: string; type: string; createdAt: string }[];
};

export function ProfileClient({
  profile,
  isOwn,
  currentUserId,
  connectionStatus,
}: {
  profile: ProfileData;
  isOwn: boolean;
  currentUserId: string;
  connectionStatus: "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "CONNECTED";
}) {
  const [status, setStatus] = React.useState(connectionStatus);
  const [loading, setLoading] = React.useState(false);
  const p = profile.profile;

  const handleConnect = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.autoAccepted) {
        setStatus("CONNECTED");
        toast({ type: "success", title: "You're now connected!" });
      } else {
        setStatus("PENDING_SENT");
        toast({ type: "success", title: "Connection request sent" });
      }
    } catch (e: any) {
      toast({ type: "error", title: "Could not connect", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async () => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.href = "/messages";
    } catch (e: any) {
      toast({ type: "error", title: "Could not start conversation", description: e.message });
    }
  };

  const githubData = p?.githubData ? JSON.parse(p.githubData) : null;

  return (
    <div className="min-h-screen">
      {/* Profile header with gradient */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 left-1/4 h-[250px] w-[350px] bg-brand-600/15 rounded-full blur-[90px]" />
        <div className="absolute top-10 right-1/4 h-[200px] w-[300px] bg-cyan-500/10 rounded-full blur-[70px]" />
        <div className="container relative max-w-4xl py-8 md:py-10">
          <Card className="p-6 border-gradient">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <Avatar className="h-20 w-20 ring-2 ring-brand-500/30">
                {profile.image && <AvatarImage src={profile.image} alt={profile.name || ""} />}
                <AvatarFallback className="bg-gradient-to-br from-brand-500 to-cyan-500 text-white text-xl font-bold">{initials(profile.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
                {p?.headline && <p className="text-muted-foreground mt-0.5">{p.headline}</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                  {p?.role && <span className="flex items-center gap-1.5"><Code className="h-3.5 w-3.5" /> {p.role}</span>}
                  {p?.location && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {p.location}</span>}
                  {p?.availability && <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {p.availability}</span>}
                </div>
                {p?.bio && <p className="mt-3 text-sm text-muted-foreground">{p.bio}</p>}
              </div>
              <div className="flex flex-col gap-2">
                {isOwn ? (
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/settings">Edit Profile</Link>
                  </Button>
                ) : (
                  <>
                    {status === "CONNECTED" ? (
                      <>
                        <Badge variant="success" className="justify-center py-1.5"><Check className="h-3 w-3" /> Connected</Badge>
                        <Button size="sm" variant="outline" onClick={startConversation}><MessageSquare className="h-3 w-3" /> Message</Button>
                      </>
                    ) : status === "PENDING_SENT" ? (
                      <Badge variant="warning" className="justify-center py-1.5">Pending</Badge>
                    ) : status === "PENDING_RECEIVED" ? (
                      <Badge variant="cyan" className="justify-center py-1.5">Wants to connect</Badge>
                    ) : (
                      <Button size="sm" variant="brand" onClick={handleConnect} disabled={loading}>
                        <Heart className="h-3 w-3" /> {loading ? "..." : "Connect"}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost"><Target className="h-3 w-3" /> Invite to Team</Button>
                  </>
                )}
              </div>
            </div>

            {/* Links */}
            <div className="mt-5 flex flex-wrap gap-4 border-t border-border pt-4">
              {p?.githubUrl && (
                <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-400 transition-colors">
                  <Github className="h-4 w-4" /> {p.githubUsername || "GitHub"}
                </a>
              )}
              {p?.linkedinUrl && (
                <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-400 transition-colors">
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </a>
              )}
              {p?.portfolioUrl && (
                <a href={p.portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-400 transition-colors">
                  <Globe className="h-4 w-4" /> Portfolio
                </a>
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="container max-w-4xl py-8 space-y-6">

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Skills */}
          {profile.skills.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((s) => (
                    <Badge key={s.skill.id} variant="brand" className="font-mono">{s.skill.name}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* About */}
          {p?.bio && (
            <Card>
              <CardHeader><CardTitle className="text-base">About</CardTitle></CardHeader>
              <CardContent><p className="text-sm text-muted-foreground">{p.bio}</p></CardContent>
            </Card>
          )}

          {/* Experience */}
          {profile.experiences.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Experience</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {profile.experiences.map((e) => (
                  <div key={e.id}>
                    <p className="text-sm font-medium">{e.title}</p>
                    {e.company && <p className="text-xs text-muted-foreground">{e.company}</p>}
                    {e.description && <p className="text-xs text-muted-foreground mt-1">{e.description}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Projects */}
          {profile.projects.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Projects</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {profile.projects.map((proj) => (
                  <div key={proj.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{proj.name}</p>
                      {proj.githubUrl && (
                        <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                    {proj.description && <p className="text-xs text-muted-foreground mt-1">{proj.description}</p>}
                    {proj.technologies && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {splitCsv(proj.technologies).map((t) => (
                          <Badge key={t} variant="outline" className="text-[10px] font-mono">{t}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Achievements */}
          {profile.achievements.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Achievements</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {profile.achievements.map((a) => (
                  <div key={a.id} className="flex items-start gap-2">
                    <Trophy className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      {a.description && <p className="text-xs text-muted-foreground">{a.description}</p>}
                      {a.date && <p className="text-[10px] text-muted-foreground">{a.date}</p>}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Teams */}
          {profile.teams.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Teams</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {profile.teams.map((t) => (
                  <Link key={t.id} href={`/teams/${t.team.id}`} className="flex items-center justify-between rounded-md p-2 hover:bg-accent">
                    <div>
                      <p className="text-sm font-medium">{t.team.name}</p>
                      {t.team.hackathon && <p className="text-xs text-muted-foreground">{t.team.hackathon.name}</p>}
                    </div>
                    <Badge variant="outline">{t.role || "Member"}</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recent posts */}
          {profile.posts.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Recent Posts</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {profile.posts.slice(0, 5).map((post) => (
                  <div key={post.id} className="rounded-md p-2 bg-muted/30">
                    <p className="text-sm">{post.content}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(post.createdAt)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Looking for */}
          {p?.lookingFor && (
            <Card>
              <CardHeader><CardTitle className="text-base">Looking For</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {splitCsv(p.lookingFor).map((l) => (
                    <Badge key={l} variant="cyan">{l}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* GitHub */}
          {(p?.githubUsername || githubData) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Github className="h-4 w-4" /> GitHub
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {p?.githubUsername && (
                  <a href={`https://github.com/${p.githubUsername}`} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-400 hover:underline">
                    @{p.githubUsername}
                  </a>
                )}
                {githubData && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-md bg-muted/50 p-2">
                        <div className="text-sm font-bold">{githubData.publicRepos}</div>
                        <div className="text-[10px] text-muted-foreground">Repos</div>
                      </div>
                      <div className="rounded-md bg-muted/50 p-2">
                        <div className="text-sm font-bold">{githubData.followers}</div>
                        <div className="text-[10px] text-muted-foreground">Followers</div>
                      </div>
                      <div className="rounded-md bg-muted/50 p-2">
                        <div className="text-sm font-bold">{githubData.following}</div>
                        <div className="text-[10px] text-muted-foreground">Following</div>
                      </div>
                    </div>
                    {githubData.topLanguages && (
                      <div>
                        <p className="text-[10px] text-muted-foreground mb-1">Top languages</p>
                        <div className="flex flex-wrap gap-1">
                          {githubData.topLanguages.map((l: string) => (
                            <Badge key={l} variant="outline" className="text-[10px] font-mono">{l}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {githubData.demo && (
                      <p className="text-[10px] text-muted-foreground italic">Demo data</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
