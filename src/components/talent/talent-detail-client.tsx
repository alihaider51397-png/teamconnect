"use client";

import * as React from "react";
import Link from "next/link";
import { DollarSign, Heart, MapPin, Clock, Check, X, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { initials, splitCsv, timeAgo } from "@/lib/utils";

type Application = {
  id: string;
  message: string | null;
  status: string;
  user: { id: string; name: string | null; image: string | null; profile: { role: string | null; headline: string | null } | null };
  createdAt: string;
};
type Request = {
  id: string;
  title: string;
  description: string | null;
  role: string | null;
  requiredSkills: string;
  type: string;
  location: string;
  commitment: string | null;
  status: string;
  creatorId: string;
  creator: { id: true; name: string | null; image: string | null };
  applications: Application[];
};

export function TalentDetailClient({
  request,
  currentUserId,
  hasApplied,
}: {
  request: Request;
  currentUserId: string;
  hasApplied: boolean;
}) {
  const isCreator = request.creatorId === currentUserId;
  const [message, setMessage] = React.useState("");
  const [applying, setApplying] = React.useState(false);
  const [applied, setApplied] = React.useState(hasApplied);
  const [applications, setApplications] = React.useState(request.applications);

  const handleApply = async () => {
    setApplying(true);
    try {
      const res = await fetch("/api/talent/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ talentRequestId: request.id, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setApplied(true);
      toast({ type: "success", title: "Application sent!", description: "The creator will review your application." });
    } catch (e: any) {
      toast({ type: "error", title: "Could not apply", description: e.message });
    } finally {
      setApplying(false);
    }
  };

  const handleAppAction = async (applicationId: string, action: "ACCEPT" | "REJECT") => {
    try {
      const res = await fetch("/api/talent/apply", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setApplications(applications.map((a) => a.id === applicationId ? { ...a, status: action === "ACCEPT" ? "ACCEPTED" : "REJECTED" } : a));
      toast({ type: action === "ACCEPT" ? "success" : "info", title: action === "ACCEPT" ? "Application accepted" : "Application declined" });
    } catch (e: any) {
      toast({ type: "error", title: "Action failed", description: e.message });
    }
  };

  return (
    <div className="container max-w-3xl py-8 space-y-6">
      <div>
        <Link href="/talent" className="text-sm text-muted-foreground hover:text-foreground">← Back to talent</Link>
      </div>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Badge variant={request.type === "PAID" ? "success" : "outline"}>
                {request.type === "PAID" ? <><DollarSign className="h-3 w-3 inline" /> Paid</> : <><Heart className="h-3 w-3 inline" /> Volunteer</>}
              </Badge>
              <Badge variant="outline">{request.status}</Badge>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">{request.title}</h1>
            {request.description && <p className="mt-2 text-muted-foreground">{request.description}</p>}
          </div>
        </div>
        <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
          {request.role && <div><span className="text-muted-foreground">Role:</span> <span className="font-medium">{request.role}</span></div>}
          <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">{request.location}</span></div>
          {request.commitment && <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">{request.commitment}</span></div>}
        </div>
        {request.requiredSkills && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Required skills</p>
            <div className="flex flex-wrap gap-1.5">
              {splitCsv(request.requiredSkills).map((s) => <Badge key={s} variant="outline" className="font-mono text-[11px]">{s}</Badge>)}
            </div>
          </div>
        )}
        <div className="mt-4 flex items-center gap-2">
          <Avatar className="h-7 w-7">
            {request.creator.image && <AvatarImage src={request.creator.image} alt={request.creator.name || ""} />}
            <AvatarFallback className="text-[10px]">{initials(request.creator.name)}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">Posted by {request.creator.name}</span>
        </div>

        {/* Apply section */}
        {!isCreator && (
          <div className="mt-6">
            {applied ? (
              <Badge variant="warning" className="w-full justify-center py-2">Application submitted</Badge>
            ) : (
              <div className="space-y-3">
                <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell them why you're a great fit..." rows={3} />
                <Button variant="brand" onClick={handleApply} disabled={applying} className="w-full">
                  {applying ? "Sending..." : "Apply"}
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Applications (creator only) */}
      {isCreator && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Applications ({applications.length})</h2>
          {applications.length > 0 ? (
            <div className="space-y-2">
              {applications.map((a) => (
                <Card key={a.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      {a.user.image && <AvatarImage src={a.user.image} alt={a.user.name || ""} />}
                      <AvatarFallback>{initials(a.user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${a.user.id}`} className="font-medium text-sm hover:text-brand-400">{a.user.name}</Link>
                      <p className="text-xs text-muted-foreground">{a.user.profile?.headline || a.user.profile?.role} · {timeAgo(a.createdAt)}</p>
                      {a.message && <p className="mt-1 text-sm text-muted-foreground italic">&ldquo;{a.message}&rdquo;</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.status === "PENDING" ? "warning" : a.status === "ACCEPTED" ? "success" : "outline"}>{a.status}</Badge>
                      {a.status === "PENDING" && (
                        <>
                          <Button size="sm" variant="brand" onClick={() => handleAppAction(a.id, "ACCEPT")}><Check className="h-3 w-3" /> Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => handleAppAction(a.id, "REJECT")}><X className="h-3 w-3" /> Decline</Button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No applications yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
