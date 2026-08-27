"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { X, Heart, Eye, Sparkles, MapPin, Clock, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

export type DemoMatch = {
  id: string;
  name: string;
  role: string;
  headline: string;
  bio: string;
  location: string;
  skills: string[];
  lookingFor: string;
  availability: string;
  match: number;
  reason: string;
  avatar: string;
};

const DEMO_MATCHES: DemoMatch[] = [
  {
    id: "1",
    name: "Sarah Khan",
    role: "AI / Full Stack Developer",
    headline: "AI / Full Stack Developer",
    bio: "ML engineer who loves shipping full-stack products. Built 3 production AI features.",
    location: "San Francisco, CA",
    skills: ["Python", "TensorFlow", "React", "FastAPI"],
    lookingFor: "Hackathon Team",
    availability: "Available now",
    match: 94,
    reason: "Your React skills complement her Python/ML background.",
    avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=sarah.khan@example.com",
  },
  {
    id: "2",
    name: "Ahmed Raza",
    role: "Backend Developer",
    headline: "Backend Developer · Python · FastAPI",
    bio: "Backend specialist building scalable APIs. Open to AI hackathons and systems work.",
    location: "Lahore, PK",
    skills: ["Python", "FastAPI", "PostgreSQL"],
    lookingFor: "AI Hackathon Team",
    availability: "Weekends",
    match: 91,
    reason: "Your React + their Python backend is a perfect full-stack pairing.",
    avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=ahmed.raza@example.com",
  },
  {
    id: "3",
    name: "Maya Chen",
    role: "Frontend Developer",
    headline: "Frontend Developer · React · TypeScript",
    bio: "Design-minded frontend dev. I turn Figma into pixel-perfect, accessible UIs.",
    location: "Toronto, CA",
    skills: ["React", "TypeScript", "Next.js", "Figma"],
    lookingFor: "Hackathon Team",
    availability: "Available now",
    match: 88,
    reason: "You both love React + TypeScript and want a hackathon team.",
    avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=maya.chen@example.com",
  },
  {
    id: "4",
    name: "Marcus Johnson",
    role: "Full Stack Developer",
    headline: "Full Stack · React · Node · AWS",
    bio: "Builder who ships. 4 hackathons, 2 wins. Looking for the next one.",
    location: "Atlanta, GA",
    skills: ["React", "Node.js", "AWS", "TypeScript"],
    lookingFor: "Hackathon Team",
    availability: "Available now",
    match: 86,
    reason: "Both full-stack React devs hunting for the next hackathon.",
    avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=marcus.johnson@example.com",
  },
];

export function LiveMatchCard() {
  const [index, setIndex] = React.useState(0);
  const [matched, setMatched] = React.useState<DemoMatch | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const current = DEMO_MATCHES[index];

  const advance = React.useCallback(() => {
    setIndex((i) => (i + 1) % DEMO_MATCHES.length);
    animate(x, 0, { duration: 0.2 });
  }, [x]);

  const handlePass = React.useCallback(() => {
    animate(x, -300, { duration: 0.25, onComplete: advance });
  }, [x, advance]);

  const handleConnect = React.useCallback(() => {
    setMatched(current);
    animate(x, 300, { duration: 0.25, onComplete: advance });
  }, [x, current, advance]);

  if (matched) {
    return (
      <MatchResult
        match={matched}
        onClose={() => {
          setMatched(null);
          advance();
        }}
      />
    );
  }

  return (
    <div className="relative w-full max-w-sm mx-auto select-none">
      {/* glow backdrop */}
      <div className="absolute -inset-4 bg-gradient-to-br from-brand-600/20 via-cyan-500/10 to-transparent rounded-3xl blur-2xl animate-glow-pulse" />

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        style={{ x, rotate, opacity }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -120) handlePass();
          else if (info.offset.x > 120) handleConnect();
        }}
        className="relative rounded-2xl border border-border bg-card p-5 shadow-2xl cursor-grab active:cursor-grabbing"
      >
        {/* match badge */}
        <div className="absolute -top-3 -right-3">
          <div className="flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-600 to-cyan-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
            <Sparkles className="h-3 w-3" />
            {current.match}% Match
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Avatar className="h-14 w-14 border border-border">
            <AvatarImage src={current.avatar} alt={current.name} />
            <AvatarFallback>{initials(current.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base truncate">{current.name}</h3>
            <p className="text-sm text-muted-foreground truncate">
              {current.role}
            </p>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {current.location}
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
          {current.bio}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {current.skills.map((s) => (
            <Badge key={s} variant="brand" className="font-mono text-[11px]">
              {s}
            </Badge>
          ))}
        </div>

        <div className="mt-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Looking for</span>
            <span className="font-medium">{current.lookingFor}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" /> Availability
            </span>
            <span className="font-medium">{current.availability}</span>
          </div>
        </div>

        <div className="mt-3 rounded-lg bg-brand-500/10 border border-brand-500/20 p-2.5">
          <p className="text-xs text-brand-300 flex items-start gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            {current.reason}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button
            size="icon"
            variant="outline"
            onClick={handlePass}
            className="h-11 w-11 rounded-full border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <X className="h-5 w-5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-xs"
            onClick={advance}
          >
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
          <Button
            size="icon"
            variant="brand"
            onClick={handleConnect}
            className="h-11 w-11 rounded-full"
          >
            <Heart className="h-5 w-5" />
          </Button>
        </div>
        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          Drag the card to pass or connect
        </p>
      </motion.div>
    </div>
  );
}

function MatchResult({
  match,
  onClose,
}: {
  match: DemoMatch;
  onClose: () => void;
}) {
  return (
    <div className="relative w-full max-w-sm mx-auto">
      <div className="absolute -inset-4 bg-gradient-to-br from-emerald-500/30 via-brand-600/20 to-cyan-500/20 rounded-3xl blur-2xl animate-glow-pulse" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative rounded-2xl border border-emerald-500/30 bg-card p-6 shadow-2xl text-center"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-2xl">
          🎉
        </div>
        <h3 className="mt-4 text-xl font-bold">It&apos;s a match!</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          You and {match.name.split(" ")[0]} are now connected.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Avatar className="h-10 w-10 border-2 border-emerald-500/40">
            <AvatarImage src={match.avatar} alt={match.name} />
            <AvatarFallback>{initials(match.name)}</AvatarFallback>
          </Avatar>
          <Github className="h-4 w-4 text-muted-foreground" />
          <Avatar className="h-10 w-10 border-2 border-brand-500/40">
            <AvatarImage
              src="https://api.dicebear.com/7.x/identicon/svg?seed=alexdemo"
              alt="You"
            />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <Button variant="brand" size="sm" onClick={onClose}>
            Start Conversation
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Keep swiping
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
