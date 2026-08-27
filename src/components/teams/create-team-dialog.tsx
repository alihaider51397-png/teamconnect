"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

const SKILL_OPTIONS = [
  "React", "TypeScript", "Python", "Node.js", "Next.js", "PostgreSQL",
  "TensorFlow", "PyTorch", "Rust", "Go", "Java", "C++", "Docker", "AWS",
  "Figma", "Flutter", "FastAPI", "GraphQL", "Machine Learning", "AI",
  "UI/UX", "Cybersecurity", "Algorithms", "Solidity",
];

const ROLE_OPTIONS = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "AI/ML Engineer", "Mobile Developer", "Designer", "DevOps Engineer",
  "Product Builder", "Security Researcher",
];

export function CreateTeamDialog({
  hackathons,
}: {
  hackathons: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [projectIdea, setProjectIdea] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [hackathonId, setHackathonId] = React.useState("");
  const [maxSize, setMaxSize] = React.useState(6);
  const [requiredSkills, setRequiredSkills] = React.useState<string[]>([]);
  const [openRoles, setOpenRoles] = React.useState<string[]>([]);

  const toggle = (value: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const submit = async () => {
    if (name.length < 2) {
      toast({ type: "error", title: "Team name required" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, description, projectIdea, category, hackathonId: hackathonId || undefined,
          maxSize, requiredSkills, openRoles,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ type: "success", title: "Team created!", description: `${name} is now recruiting.` });
      setOpen(false);
      router.refresh();
      if (data.team?.id) router.push(`/teams/${data.team.id}`);
    } catch (e: any) {
      toast({ type: "error", title: "Could not create team", description: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="brand"><Plus className="h-4 w-4" /> Create Team</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create a team</DialogTitle>
          <DialogDescription>Recruit developers with the skills you need.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Team name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CodeForge" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is your team building?" rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label>Project idea</Label>
            <Textarea value={projectIdea} onChange={(e) => setProjectIdea(e.target.value)} placeholder="Describe the project you want to build" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. AI / EdTech" />
            </div>
            <div className="space-y-1.5">
              <Label>Max team size</Label>
              <Input type="number" min={2} max={20} value={maxSize} onChange={(e) => setMaxSize(Number(e.target.value))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Target hackathon (optional)</Label>
            <select
              value={hackathonId}
              onChange={(e) => setHackathonId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              <option value="">None</option>
              {hackathons.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Required skills</Label>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => toggle(s, requiredSkills, setRequiredSkills)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-mono transition-all",
                    requiredSkills.includes(s) ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-border hover:border-brand-500/40"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Open roles</Label>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => toggle(r, openRoles, setOpenRoles)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs transition-all",
                    openRoles.includes(r) ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "border-border hover:border-cyan-500/40"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="brand" onClick={submit} disabled={saving}>
            {saving ? "Creating..." : "Create Team"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
