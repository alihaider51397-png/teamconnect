"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Clock, Github, X, Heart, Eye, Sparkles, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/components/ui/toast";
import { initials, cn } from "@/lib/utils";

export type Developer = {
  id: string;
  name: string | null;
  image: string | null;
  role: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  availability: string | null;
  lookingFor: string[];
  skills: { name: string }[];
  match: number;
  reasons: string[];
  githubUsername: string | null;
  connectionStatus?: "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "CONNECTED";
};

export function DeveloperCard({
  developer,
  currentUserId,
  compact = false,
  onPass,
}: {
  developer: Developer;
  currentUserId: string;
  compact?: boolean;
  onPass?: () => void;
}) {
  const [status, setStatus] = React.useState(developer.connectionStatus || "NONE");
  const [loading, setLoading] = React.useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: developer.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setStatus("PENDING_SENT");
      toast({ type: "success", title: "Connection request sent" });
    } catch (e: any) {
      toast({ type: "error", title: "Could not connect", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={cn("p-4 hover:border-brand-500/40 transition-colors", compact && "p-3")}>
      <div className="flex items-start gap-3">
        <Avatar className={cn(compact ? "h-10 w-10" : "h-12 w-12")}>
          {developer.image && <AvatarImage src={developer.image} alt={developer.name || ""} />}
          <AvatarFallback>{initials(developer.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/profile/${developer.id}`} className="font-semibold text-sm truncate hover:text-brand-400">
              {developer.name}
            </Link>
            <Badge variant="success" className="text-[10px] shrink-0">
              {developer.match}% Match
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate">{developer.role || developer.headline}</p>
          {developer.location && (
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" /> {developer.location}
            </div>
          )}
        </div>
        {developer.githubUsername && (
          <Github className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </div>

      {developer.bio && !compact && (
        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{developer.bio}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1">
        {developer.skills.slice(0, compact ? 3 : 5).map((s) => (
          <Badge key={s.name} variant="outline" className="text-[10px] font-mono">
            {s.name}
          </Badge>
        ))}
      </div>

      {!compact && developer.reasons.length > 0 && (
        <div className="mt-3 rounded-md bg-brand-500/10 border border-brand-500/20 p-2">
          <p className="text-[11px] text-brand-300 flex items-start gap-1.5">
            <Sparkles className="h-3 w-3 shrink-0 mt-0.5" />
            {developer.reasons[0]}
          </p>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="text-[11px] text-muted-foreground">
          {developer.lookingFor[0] && <span>Looking for <span className="text-foreground font-medium">{developer.lookingFor[0]}</span></span>}
        </div>
        <div className="flex items-center gap-1.5">
          {status === "CONNECTED" ? (
            <Badge variant="success" className="text-[10px]"><Check className="h-3 w-3" /> Connected</Badge>
          ) : status === "PENDING_SENT" ? (
            <Badge variant="warning" className="text-[10px]">Pending</Badge>
          ) : status === "PENDING_RECEIVED" ? (
            <Badge variant="cyan" className="text-[10px]">Wants to connect</Badge>
          ) : (
            <Button size="sm" variant="brand" className="h-7 text-xs" disabled={loading} onClick={handleConnect}>
              <Heart className="h-3 w-3" /> Connect
            </Button>
          )}
          <Button size="sm" variant="ghost" className="h-7 text-xs" asChild>
            <Link href={`/profile/${developer.id}`}><Eye className="h-3 w-3" /></Link>
          </Button>
          {onPass && (
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onPass}>
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
