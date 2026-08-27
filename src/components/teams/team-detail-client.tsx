"use client";

import * as React from "react";
import Link from "next/link";
import { Users, ArrowRight, Check, X, UserPlus, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { initials, splitCsv } from "@/lib/utils";

type Member = { id: string; role: string | null; user: { id: string; name: string | null; image: string | null; profile: { role: string | null } | null } };
type JoinRequest = { id: string; message: string | null; user: { id: string; name: string | null; image: string | null; profile: { role: string | null; headline: string | null } | null } };
type Team = {
  id: string;
  name: string;
  description: string | null;
  projectIdea: string | null;
  category: string | null;
  maxSize: number;
  status: string;
  requiredSkills: string;
  openRoles: string;
  leaderId: string;
  leader: { id: string; name: string | null; image: string | null };
  members: Member[];
  joinRequests: JoinRequest[];
  hackathon: { id: string; name: string } | null;
};

export function TeamDetailClient({
  team,
  currentUserId,
  myConnections,
  hasPendingRequest,
}: {
  team: Team;
  currentUserId: string;
  myConnections: string[];
  hasPendingRequest: boolean;
}) {
  const isLeader = team.leaderId === currentUserId;
  const isMember = team.members.some((m) => m.user.id === currentUserId);
  const [joinMessage, setJoinMessage] = React.useState("");
  const [joining, setJoining] = React.useState(false);
  const [requests, setRequests] = React.useState(team.joinRequests);
  const [members, setMembers] = React.useState(team.members);
  const [inviteUserId, setInviteUserId] = React.useState("");
  const [inviteMessage, setInviteMessage] = React.useState("");
  const [inviteOpen, setInviteOpen] = React.useState(false);

  const handleJoin = async () => {
    setJoining(true);
    try {
      const res = await fetch("/api/teams/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: team.id, message: joinMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ type: "success", title: "Join request sent", description: "The team leader will review your request." });
    } catch (e: any) {
      toast({ type: "error", title: "Could not request to join", description: e.message });
    } finally {
      setJoining(false);
    }
  };

  const handleRequestAction = async (requestId: string, action: "ACCEPT" | "DECLINE") => {
    try {
      const res = await fetch("/api/teams/join/request", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (action === "ACCEPT") {
        const req = requests.find((r) => r.id === requestId);
        if (req) {
          setMembers([...members, { id: req.id, role: "Member", user: req.user }]);
          setRequests(requests.filter((r) => r.id !== requestId));
        }
        toast({ type: "success", title: "Member added" });
      } else {
        setRequests(requests.filter((r) => r.id !== requestId));
        toast({ type: "info", title: "Request declined" });
      }
    } catch (e: any) {
      toast({ type: "error", title: "Action failed", description: e.message });
    }
  };

  const handleInvite = async () => {
    if (!inviteUserId) {
      toast({ type: "error", title: "Select a connection to invite" });
      return;
    }
    try {
      const res = await fetch("/api/teams/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: team.id, inviteeId: inviteUserId, message: inviteMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ type: "success", title: "Invitation sent" });
      setInviteOpen(false);
      setInviteUserId("");
      setInviteMessage("");
    } catch (e: any) {
      toast({ type: "error", title: "Could not invite", description: e.message });
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div>
        <Link href="/teams" className="text-sm text-muted-foreground hover:text-foreground">← Back to teams</Link>
      </div>

      {/* Team header */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{team.name}</h1>
              <Badge variant={team.status === "RECRUITING" ? "success" : "outline"}>{team.status}</Badge>
            </div>
            <p className="mt-2 text-muted-foreground">{team.description}</p>
            {team.projectIdea && (
              <div className="mt-4 rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Project idea</p>
                <p className="text-sm">{team.projectIdea}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {team.category && <span>Category: <span className="text-foreground font-medium">{team.category}</span></span>}
              <span>Members: <span className="text-foreground font-medium">{members.length}/{team.maxSize}</span></span>
              {team.hackathon && <span>Target: <span className="text-foreground font-medium">{team.hackathon.name}</span></span>}
            </div>
          </div>
        </div>

        {/* Open roles */}
        {splitCsv(team.openRoles).length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Looking for:</p>
            <div className="flex flex-wrap gap-1.5">
              {splitCsv(team.openRoles).map((r) => <Badge key={r} variant="brand">{r}</Badge>)}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-2">
          {!isMember && !hasPendingRequest && team.status === "RECRUITING" && members.length < team.maxSize && (
            <Button variant="brand" onClick={handleJoin} disabled={joining}>
              <UserPlus className="h-4 w-4" /> {joining ? "Sending..." : "Request to Join"}
            </Button>
          )}
          {hasPendingRequest && !isMember && (
            <Badge variant="warning">Request pending</Badge>
          )}
          {isMember && !isLeader && (
            <Badge variant="success"><Check className="h-3 w-3" /> You're a member</Badge>
          )}
          {isLeader && (
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button variant="outline"><UserPlus className="h-4 w-4" /> Invite Developer</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite a developer to {team.name}</DialogTitle>
                  <DialogDescription>Invite one of your connections to join the team.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Select connection</label>
                    <select
                      value={inviteUserId}
                      onChange={(e) => setInviteUserId(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    >
                      <option value="">Choose a connection...</option>
                      {myConnections.map((id) => (
                        <option key={id} value={id}>{id}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Message (optional)</label>
                    <Textarea value={inviteMessage} onChange={(e) => setInviteMessage(e.target.value)} placeholder="Why do you want them on the team?" rows={3} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button>
                  <Button variant="brand" onClick={handleInvite}>Send Invitation</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
          {team.hackathon && (
            <Button variant="outline" asChild>
              <Link href={`/hackathons/${team.hackathon.id}`}>View Hackathon <ArrowRight className="h-3 w-3" /></Link>
            </Button>
          )}
        </div>
      </Card>

      {/* Members */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Members ({members.length})</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {members.map((m) => (
            <Card key={m.id} className="p-3 flex items-center gap-3">
              <Avatar className="h-10 w-10">
                {m.user.image && <AvatarImage src={m.user.image} alt={m.user.name || ""} />}
                <AvatarFallback>{initials(m.user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <Link href={`/profile/${m.user.id}`} className="font-medium text-sm hover:text-brand-400">{m.user.name}</Link>
                <p className="text-xs text-muted-foreground">{m.user.profile?.role || m.role}</p>
              </div>
              {m.role === "Lead" && <Badge variant="brand">Lead</Badge>}
            </Card>
          ))}
        </div>
      </div>

      {/* Pending requests (leader only) */}
      {isLeader && requests.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Pending Requests ({requests.length})</h2>
          <div className="space-y-2">
            {requests.map((r) => (
              <Card key={r.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    {r.user.image && <AvatarImage src={r.user.image} alt={r.user.name || ""} />}
                    <AvatarFallback>{initials(r.user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${r.user.id}`} className="font-medium text-sm hover:text-brand-400">{r.user.name}</Link>
                    <p className="text-xs text-muted-foreground">{r.user.profile?.headline || r.user.profile?.role}</p>
                    {r.message && <p className="mt-1 text-sm text-muted-foreground italic">&ldquo;{r.message}&rdquo;</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="brand" onClick={() => handleRequestAction(r.id, "ACCEPT")}>
                      <Check className="h-3 w-3" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleRequestAction(r.id, "DECLINE")}>
                      <X className="h-3 w-3" /> Decline
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Join message form for non-members */}
      {!isMember && !hasPendingRequest && team.status === "RECRUITING" && members.length < team.maxSize && (
        <Card className="p-4">
          <label className="text-sm font-medium">Message to team leader (optional)</label>
          <Textarea
            value={joinMessage}
            onChange={(e) => setJoinMessage(e.target.value)}
            placeholder="Tell them why you'd be a great fit..."
            rows={3}
            className="mt-2"
          />
        </Card>
      )}
    </div>
  );
}
