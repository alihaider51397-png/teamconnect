"use client";

import * as React from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function SaveHackathonButton({
  hackathonId,
  initiallySaved,
  className,
}: {
  hackathonId: string;
  initiallySaved: boolean;
  className?: string;
}) {
  const [saved, setSaved] = React.useState(initiallySaved);
  const [loading, setLoading] = React.useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hackathons/save", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hackathonId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setSaved(!saved);
      toast({
        type: saved ? "info" : "success",
        title: saved ? "Removed from saved" : "Hackathon saved",
      });
    } catch (e: any) {
      toast({ type: "error", title: "Could not save", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={saved ? "outline" : "ghost"}
      size="sm"
      onClick={toggle}
      disabled={loading}
      className={cn(className)}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
