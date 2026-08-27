"use client";

import * as React from "react";
import Link from "next/link";
import { Send, MessageSquare, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { cn, initials, timeAgo } from "@/lib/utils";

type ConversationMember = {
  userId: string;
  user: { id: string; name: string | null; image: string | null; profile: { role: string | null; headline: string | null } | null };
};
type Conversation = {
  id: string;
  members: ConversationMember[];
  messages: { id: string; content: string; createdAt: string; senderId: string }[];
};
type Message = {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  sender: { id: string; name: string | null; image: string | null };
};

export function MessagesClient({
  conversations,
  currentUserId,
  connections,
}: {
  conversations: Conversation[];
  currentUserId: string;
  connections: { id: string; name: string | null; image: string | null }[];
}) {
  const [activeId, setActiveId] = React.useState<string | null>(conversations[0]?.id || null);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [startUserId, setStartUserId] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const activeConvo = conversations.find((c) => c.id === activeId);
  const otherUser = activeConvo?.members.find((m) => m.userId !== currentUserId)?.user;

  React.useEffect(() => {
    if (!activeId) return;
    setLoading(true);
    fetch(`/api/messages?conversationId=${activeId}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMessages(data);
      })
      .finally(() => setLoading(false));
  }, [activeId]);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !activeId) return;
    const content = input;
    setInput("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // refetch
      const fresh = await fetch(`/api/messages?conversationId=${activeId}`).then((r) => r.json());
      if (Array.isArray(fresh)) setMessages(fresh);
    } catch (e: any) {
      toast({ type: "error", title: "Could not send", description: e.message });
      setInput(content);
    }
  };

  const startConversation = async () => {
    if (!startUserId) return;
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: startUserId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ type: "success", title: "Conversation started" });
      // reload page to get new conversation
      window.location.reload();
    } catch (e: any) {
      toast({ type: "error", title: "Could not start conversation", description: e.message });
    }
  };

  return (
    <div className="container max-w-5xl py-6 h-[calc(100vh-3.5rem)] md:h-[calc(100vh-0px)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
          <p className="text-sm text-muted-foreground">Chat with your connections.</p>
        </div>
      </div>

      <div className="flex-1 grid md:grid-cols-[280px_1fr] gap-4 min-h-0">
        {/* Conversation list */}
        <div className="flex flex-col min-h-0">
          <Card className="flex-1 overflow-y-auto scrollbar-thin">
            {conversations.length > 0 ? (
              <div className="divide-y divide-border">
                {conversations.map((c) => {
                  const other = c.members.find((m) => m.userId !== currentUserId)?.user;
                  const lastMsg = c.messages[0];
                  return (
                    <button
                      key={c.id}
                      onClick={() => setActiveId(c.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 text-left transition-colors hover:bg-accent",
                        activeId === c.id && "bg-brand-500/10"
                      )}
                    >
                      <Avatar className="h-9 w-9 shrink-0">
                        {other?.image && <AvatarImage src={other.image} alt={other.name || ""} />}
                        <AvatarFallback>{initials(other?.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{other?.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lastMsg ? lastMsg.content : "No messages yet"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4">
                <p className="text-xs text-muted-foreground mb-3">No conversations yet.</p>
                {connections.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium">Start a conversation:</p>
                    <select
                      value={startUserId}
                      onChange={(e) => setStartUserId(e.target.value)}
                      className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 py-1 text-xs"
                    >
                      <option value="">Choose a connection...</option>
                      {connections.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <Button size="sm" variant="brand" className="w-full" onClick={startConversation} disabled={!startUserId}>
                      Start <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Chat window */}
        <Card className="flex flex-col min-h-0">
          {activeConvo && otherUser ? (
            <>
              <div className="flex items-center gap-3 p-3 border-b border-border">
                <Avatar className="h-9 w-9">
                  {otherUser.image && <AvatarImage src={otherUser.image} alt={otherUser.name || ""} />}
                  <AvatarFallback>{initials(otherUser.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <Link href={`/profile/${otherUser.id}`} className="text-sm font-medium hover:text-brand-400">{otherUser.name}</Link>
                  <p className="text-xs text-muted-foreground">{otherUser.profile?.headline || otherUser.profile?.role}</p>
                </div>
              </div>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {loading ? (
                  <p className="text-xs text-muted-foreground text-center">Loading...</p>
                ) : messages.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center">No messages yet. Say hello!</p>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === currentUserId;
                    return (
                      <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[75%] rounded-lg px-3 py-2 text-sm",
                          mine ? "bg-brand-600 text-white" : "bg-muted text-foreground"
                        )}>
                          <p>{m.content}</p>
                          <p className={cn("text-[10px] mt-0.5", mine ? "text-white/70" : "text-muted-foreground")}>{timeAgo(m.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="p-3 border-t border-border flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                />
                <Button variant="brand" size="icon" onClick={sendMessage} disabled={!input.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={<MessageSquare className="h-5 w-5" />}
                title="Select a conversation"
                description="Choose a conversation from the list to start chatting."
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
