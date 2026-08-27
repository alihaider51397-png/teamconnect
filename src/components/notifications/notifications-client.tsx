"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell, UserPlus, Check, Users, MessageSquare, Heart, MessageCircle,
  CheckCheck, Trophy,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { cn, initials, timeAgo } from "@/lib/utils";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  createdAt: string;
  fromUserId: string | null;
  fromUser: { id: true; name: string | null; image: string | null } | null;
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  CONNECTION_REQUEST: <UserPlus className="h-4 w-4" />,
  CONNECTION_ACCEPTED: <Check className="h-4 w-4" />,
  TEAM_INVITE: <Users className="h-4 w-4" />,
  TEAM_JOIN_REQUEST: <UserPlus className="h-4 w-4" />,
  TEAM_JOIN_ACCEPTED: <Trophy className="h-4 w-4" />,
  MESSAGE: <MessageSquare className="h-4 w-4" />,
  LIKE: <Heart className="h-4 w-4" />,
  COMMENT: <MessageCircle className="h-4 w-4" />,
};

export function NotificationsClient({
  notifications,
  pendingRequests,
  teamInvites,
  currentUserId,
}: {
  notifications: Notification[];
  pendingRequests: any[];
  teamInvites: any[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(notifications);
  const [requests, setRequests] = React.useState(pendingRequests);
  const [invites, setInvites] = React.useState(teamInvites);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "POST" });
    setItems(items.map((n) => ({ ...n, read: true })));
    toast({ type: "success", title: "All marked as read" });
    router.refresh();
  };

  const handleConnAction = async (requestId: string, action: "ACCEPT" | "DECLINE") => {
    try {
      const res = await fetch("/api/connections/request", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRequests(requests.filter((r) => r.id !== requestId));
      toast({ type: action === "ACCEPT" ? "success" : "info", title: action === "ACCEPT" ? "Connection accepted" : "Request declined" });
      router.refresh();
    } catch (e: any) {
      toast({ type: "error", title: "Action failed", description: e.message });
    }
  };

  const handleInviteAction = async (invitationId: string, action: "ACCEPT" | "DECLINE") => {
    try {
      const res = await fetch("/api/teams/invite", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setInvites(invites.filter((i) => i.id !== invitationId));
      toast({ type: action === "ACCEPT" ? "success" : "info", title: action === "ACCEPT" ? "Invitation accepted" : "Invitation declined" });
      router.refresh();
    } catch (e: any) {
      toast({ type: "error", title: "Action failed", description: e.message });
    }
  };

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 left-1/3 h-[200px] w-[300px] bg-brand-600/12 rounded-full blur-[80px]" />
        <div className="container relative max-w-2xl py-8 md:py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                <span className="text-gradient">Notifications</span>
              </h1>
              <p className="mt-1.5 text-muted-foreground">{unread > 0 ? `${unread} unread` : "All caught up"}</p>
            </div>
            {unread > 0 && (
              <Button variant="outline" size="sm" onClick={markAllRead}>
                <CheckCheck className="h-4 w-4" /> Mark all read
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container max-w-2xl py-8 space-y-6">

      {/* Pending connection requests */}
      {requests.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Connection Requests</h2>
          {requests.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  {r.requester.image && <AvatarImage src={r.requester.image} alt={r.requester.name || ""} />}
                  <AvatarFallback>{initials(r.requester.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <Link href={`/profile/${r.requester.id}`} className="font-medium text-sm hover:text-brand-400">{r.requester.name}</Link>
                  <p className="text-xs text-muted-foreground">{r.requester.profile?.headline || r.requester.profile?.role}</p>
                  {r.message && <p className="text-xs text-muted-foreground italic mt-1">&ldquo;{r.message}&rdquo;</p>}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="brand" onClick={() => handleConnAction(r.id, "ACCEPT")}>Accept</Button>
                  <Button size="sm" variant="outline" onClick={() => handleConnAction(r.id, "DECLINE")}>Decline</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Team invitations */}
      {invites.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Team Invitations</h2>
          {invites.map((i) => (
            <Card key={i.id} className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  {i.team?.logo && <AvatarImage src={i.team.logo} />}
                  <AvatarFallback>{initials(i.team?.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{i.team?.name} invited you</p>
                  {i.message && <p className="text-xs text-muted-foreground italic mt-0.5">&ldquo;{i.message}&rdquo;</p>}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="brand" onClick={() => handleInviteAction(i.id, "ACCEPT")}>Accept</Button>
                  <Button size="sm" variant="outline" onClick={() => handleInviteAction(i.id, "DECLINE")}>Decline</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* All notifications */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">Recent Activity</h2>
        {items.length > 0 ? (
          <div className="space-y-2">
            {items.map((n) => (
              <Card key={n.id} className={cn("p-3 flex items-center gap-3", !n.read && "border-brand-500/30 bg-brand-500/5")}>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground shrink-0">
                  {TYPE_ICONS[n.type] || <Bell className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  {n.body && <p className="text-xs text-muted-foreground truncate">{n.body}</p>}
                  <p className="text-[10px] text-muted-foreground mt-0.5">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <div className="h-2 w-2 rounded-full bg-brand-500 shrink-0" />}
                {n.link && (
                  <Link href={n.link} className="text-xs text-brand-400 hover:underline shrink-0">View</Link>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="No notifications yet"
            description="Your activity will show up here."
          />
        )}
      </div>
      </div>
    </div>
  );
}
