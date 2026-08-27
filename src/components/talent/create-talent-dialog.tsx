"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

const SKILL_OPTIONS = [
  "React", "TypeScript", "Python", "Node.js", "Next.js", "PostgreSQL",
  "TensorFlow", "PyTorch", "Rust", "Go", "Java", "C++", "Docker", "AWS",
  "Figma", "Flutter", "FastAPI", "GraphQL", "Machine Learning", "AI",
  "UI/UX", "Cybersecurity", "Algorithms", "Solidity",
];

export function CreateTalentDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [role, setRole] = React.useState("");
  const [type, setType] = React.useState<"PAID" | "VOLUNTEER">("VOLUNTEER");
  const [location, setLocation] = React.useState<"REMOTE" | "ONSITE" | "HYBRID">("REMOTE");
  const [commitment, setCommitment] = React.useState("");
  const [requiredSkills, setRequiredSkills] = React.useState<string[]>([]);

  const toggle = (s: string) => {
    setRequiredSkills((list) => list.includes(s) ? list.filter((x) => x !== s) : [...list, s]);
  };

  const submit = async () => {
    if (title.length < 3) {
      toast({ type: "error", title: "Title must be at least 3 characters" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/talent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, role, type, location, commitment, requiredSkills }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ type: "success", title: "Talent request posted!" });
      setOpen(false);
      router.refresh();
    } catch (e: any) {
      toast({ type: "error", title: "Could not post", description: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="brand"><Plus className="h-4 w-4" /> Post a Role</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Post a talent request</DialogTitle>
          <DialogDescription>Recruit developers for your project.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Need a C++ Developer" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the role and project" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Backend Developer" />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm">
                <option value="VOLUNTEER">Volunteer</option>
                <option value="PAID">Paid</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Location</Label>
              <select value={location} onChange={(e) => setLocation(e.target.value as any)} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm">
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">On-site</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Time commitment</Label>
              <Input value={commitment} onChange={(e) => setCommitment(e.target.value)} placeholder="e.g. Weekends, 10hrs/week" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Required skills</Label>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_OPTIONS.map((s) => (
                <button key={s} onClick={() => toggle(s)} className={cn("rounded-full border px-2.5 py-1 text-xs font-mono transition-all", requiredSkills.includes(s) ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-border hover:border-brand-500/40")}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="brand" onClick={submit} disabled={saving}>{saving ? "Posting..." : "Post Role"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
