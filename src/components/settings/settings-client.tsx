"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Save, LogOut, Moon, Sun, Github, Linkedin, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/theme-provider";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const ROLES = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "AI/ML Engineer", "Mobile Developer", "Designer", "Product Builder", "Student", "Other",
];
const SKILL_OPTIONS = [
  "Python", "C++", "Java", "JavaScript", "TypeScript", "Rust", "Go",
  "React", "Next.js", "Node.js", "Flutter", "FastAPI", "TensorFlow", "PyTorch",
  "PostgreSQL", "MongoDB", "AWS", "Docker", "Figma", "Machine Learning",
  "AI", "Cybersecurity", "UI/UX", "Algorithms", "Spring", "Firebase",
  "GraphQL", "Kubernetes", "Redis", "Solidity",
];
const LOOKING_FOR = [
  "Hackathon Team", "Project Team", "Collaboration", "Freelance",
  "Volunteer Project", "Open Source", "Networking", "Talent",
];
const AVAILABILITY = ["Available now", "Weekends", "Evenings", "Limited"];

export function SettingsClient({
  profile,
  currentSkills,
}: {
  profile: any;
  currentSkills: string[];
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = React.useState(false);

  const [name, setName] = React.useState(session?.user?.name || "");
  const [headline, setHeadline] = React.useState(profile?.headline || "");
  const [bio, setBio] = React.useState(profile?.bio || "");
  const [location, setLocation] = React.useState(profile?.location || "");
  const [role, setRole] = React.useState(profile?.role || "");
  const [availability, setAvailability] = React.useState(profile?.availability || "");
  const [lookingFor, setLookingFor] = React.useState<string[]>(
    profile?.lookingFor ? profile.lookingFor.split(",").map((s: string) => s.trim()).filter(Boolean) : []
  );
  const [skills, setSkills] = React.useState<string[]>(currentSkills);
  const [githubUrl, setGithubUrl] = React.useState(profile?.githubUrl || "");
  const [linkedinUrl, setLinkedinUrl] = React.useState(profile?.linkedinUrl || "");
  const [portfolioUrl, setPortfolioUrl] = React.useState(profile?.portfolioUrl || "");
  const [githubUsername, setGithubUsername] = React.useState(profile?.githubUsername || "");

  const toggle = (value: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, headline, bio, location, role, availability, lookingFor,
          githubUrl, linkedinUrl, portfolioUrl, githubUsername, skills, interests: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ type: "success", title: "Profile updated!" });
      router.refresh();
    } catch (e: any) {
      toast({ type: "error", title: "Could not save", description: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 right-1/4 h-[200px] w-[300px] bg-brand-600/12 rounded-full blur-[80px]" />
        <div className="container relative max-w-2xl py-8 md:py-10">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            <span className="text-gradient">Settings</span>
          </h1>
          <p className="mt-1.5 text-muted-foreground">Manage your profile and preferences.</p>
        </div>
      </div>

      <div className="container max-w-2xl py-8 space-y-6">

      {/* Profile */}
      <Card>
        <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Headline</Label>
            <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Full Stack Developer" />
          </div>
          <div className="space-y-1.5">
            <Label>Bio</Label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm">
                <option value="">Select role</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Availability</Label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABILITY.map((a) => (
                <button key={a} onClick={() => setAvailability(a)} className={cn("rounded-full border px-2.5 py-1 text-xs transition-all", availability === a ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-border hover:border-brand-500/40")}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Looking for</Label>
            <div className="flex flex-wrap gap-1.5">
              {LOOKING_FOR.map((l) => (
                <button key={l} onClick={() => toggle(l, lookingFor, setLookingFor)} className={cn("rounded-full border px-2.5 py-1 text-xs transition-all", lookingFor.includes(l) ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "border-border hover:border-cyan-500/40")}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Skills</Label>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_OPTIONS.map((s) => (
                <button key={s} onClick={() => toggle(s, skills, setSkills)} className={cn("rounded-full border px-2.5 py-1 text-xs font-mono transition-all", skills.includes(s) ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-border hover:border-brand-500/40")}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Links */}
      <Card>
        <CardHeader><CardTitle className="text-base">Links</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>GitHub Username</Label>
            <Input value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} placeholder="username" />
          </div>
          <div className="space-y-1.5">
            <Label>GitHub URL</Label>
            <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" />
          </div>
          <div className="space-y-1.5">
            <Label>LinkedIn URL</Label>
            <Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/username" />
          </div>
          <div className="space-y-1.5">
            <Label>Portfolio URL</Label>
            <Input value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://yourportfolio.dev" />
          </div>
        </CardContent>
      </Card>

      <Button variant="brand" onClick={save} disabled={saving}>
        <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
      </Button>

      <Separator />

      {/* Appearance */}
      <Card>
        <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Button variant={theme === "dark" ? "brand" : "outline"} size="sm" onClick={() => setTheme("dark")}>
              <Moon className="h-4 w-4" /> Dark
            </Button>
            <Button variant={theme === "light" ? "brand" : "outline"} size="sm" onClick={() => setTheme("light")}>
              <Sun className="h-4 w-4" /> Light
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Connected accounts */}
      <Card>
        <CardHeader><CardTitle className="text-base">Connected Accounts</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-md bg-muted/30">
            <span className="flex items-center gap-2 text-sm"><Github className="h-4 w-4" /> GitHub</span>
            {githubUsername ? <Badge variant="success">Connected</Badge> : <Badge variant="outline">Not connected</Badge>}
          </div>
          <div className="flex items-center justify-between p-2 rounded-md bg-muted/30">
            <span className="flex items-center gap-2 text-sm"><Linkedin className="h-4 w-4" /> LinkedIn</span>
            {linkedinUrl ? <Badge variant="success">Connected</Badge> : <Badge variant="outline">Not connected</Badge>}
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Sign out */}
      <Card>
        <CardContent className="pt-6">
          <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
