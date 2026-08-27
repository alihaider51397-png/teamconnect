"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { X, Heart, Eye, Sparkles, MapPin, Clock, RotateCcw, Check } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { initials } from "@/lib/utils";
import type { Developer } from "@/components/discovery/developer-card";

export function SwipeDeck({
  developers,
  currentUserId,
}: {
  developers: Developer[];
  currentUserId: string;
}) {
  const [index, setIndex] = React.useState(0);
  const [matched, setMatched] = React.useState<Developer | null>(null);
  const [statuses, setStatuses] = React.useState<Record<string, string>>({});
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);

  const current = developers[index];

  const advance = React.useCallback(() => {
    setIndex((i) => (i + 1) % developers.length);
    animate(x, 0, { duration: 0.2 });
  }, [developers.length, x]);

  const handlePass = React.useCallback(() => {
    animate(x, -300, { duration: 0.25, onComplete: advance });
  }, [x, advance]);

  const handleConnect = React.useCallback(async () => {
    if (!current) return;
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: current.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.autoAccepted) {
        setMatched(current);
        setStatuses((s) => ({ ...s, [current.id]: "CONNECTED" }));
      } else {
        setStatuses((s) => ({ ...s, [current.id]: "PENDING_SENT" }));
        toast({ type: "success", title: "Connection request sent" });
      }
      animate(x, 300, { duration: 0.25, onComplete: advance });
    } catch (e: any) {
      toast({ type: "error", title: "Could not connect", description: e.message });
    }
  }, [current, advance, x]);

  if (developers.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-5 w-5" />}
        title="No matches yet"
        description="Add more skills or interests to improve your recommendations."
        action={<Button size="sm" asChild><Link href="/settings">Update Profile</Link></Button>}
      />
    );
  }

  if (matched) {
    return (
      <div className="relative max-w-sm mx-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl border border-emerald-500/30 bg-card p-6 shadow-2xl text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-2xl">
            🎉
          </div>
          <h3 className="mt-4 text-xl font-bold">It&apos;s a match!</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            You and {matched.name?.split(" ")[0]} are now connected.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Button variant="brand" asChild>
              <Link href="/messages">Start Conversation</Link>
            </Button>
            <Button variant="ghost" onClick={() => { setMatched(null); advance(); }}>
              Keep discovering
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative max-w-sm mx-auto select-none">
      <div className="absolute -inset-4 bg-gradient-to-br from-brand-600/15 via-cyan-500/5 to-transparent rounded-3xl blur-2xl" />

      {/* stack effect: render next card behind */}
      {developers[index + 1] && (
        <div className="absolute inset-0 scale-95 opacity-50 rounded-2xl border border-border bg-card" />
      )}

      <motion.div
        key={current.id}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        style={{ x, rotate }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -120) handlePass();
          else if (info.offset.x > 120) handleConnect();
        }}
        className="relative rounded-2xl border border-border bg-card p-5 shadow-xl cursor-grab active:cursor-grabbing"
      >
        <div className="absolute -top-3 -right-3">
          <div className="flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-600 to-cyan-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
            <Sparkles className="h-3 w-3" />
            {current.match}% Match
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Avatar className="h-14 w-14">
            {current.image && <AvatarImage src={current.image} alt={current.name || ""} />}
            <AvatarFallback>{initials(current.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{current.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{current.role || current.headline}</p>
            {current.location && (
              <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" /> {current.location}
              </div>
            )}
          </div>
        </div>

        {current.bio && <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{current.bio}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {current.skills.slice(0, 5).map((s) => (
            <Badge key={s.name} variant="brand" className="font-mono text-[11px]">{s.name}</Badge>
          ))}
        </div>

        <div className="mt-4 space-y-2 text-xs">
          {current.lookingFor[0] && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Looking for</span>
              <span className="font-medium">{current.lookingFor[0]}</span>
            </div>
          )}
          {current.availability && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Availability</span>
              <span className="font-medium">{current.availability}</span>
            </div>
          )}
        </div>

        {current.reasons.length > 0 && (
          <div className="mt-3 rounded-lg bg-brand-500/10 border border-brand-500/20 p-2.5">
            <p className="text-xs text-brand-300 flex items-start gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              {current.reasons[0]}
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button size="icon" variant="outline" onClick={handlePass} className="h-11 w-11 rounded-full border-destructive/40 text-destructive hover:bg-destructive/10">
            <X className="h-5 w-5" />
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <Link href={`/profile/${current.id}`}><Eye className="h-3.5 w-3.5" /> View</Link>
          </Button>
          <Button size="icon" variant="brand" onClick={handleConnect} className="h-11 w-11 rounded-full">
            <Heart className="h-5 w-5" />
          </Button>
        </div>
        <p className="mt-2 text-center text-[10px] text-muted-foreground">Drag to pass or connect</p>
      </motion.div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span>{index + 1} of {developers.length}</span>
        <Button size="sm" variant="ghost" onClick={() => setIndex(0)} className="h-7 text-xs">
          <RotateCcw className="h-3 w-3" /> Restart
        </Button>
      </div>
    </div>
  );
}
