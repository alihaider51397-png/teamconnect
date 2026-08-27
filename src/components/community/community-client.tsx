"use client";

import * as React from "react";
import { Heart, MessageSquare, Send, Trophy, Sparkles, Rocket, Target, Star, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { cn, initials, timeAgo } from "@/lib/utils";

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string | null; image: string | null };
};
type Post = {
  id: string;
  content: string;
  type: string;
  createdAt: string;
  author: { id: string; name: string | null; image: string | null; profile: { role: string | null; headline: string | null } | null };
  comments: Comment[];
  likes: { userId: string }[];
  _count: { likes: number; comments: number };
};

const POST_TYPES = [
  { value: "UPDATE", label: "Update", icon: Zap },
  { value: "ACHIEVEMENT", label: "Achievement", icon: Star },
  { value: "PROJECT", label: "Project", icon: Rocket },
  { value: "WIN", label: "Win", icon: Trophy },
  { value: "MILESTONE", label: "Milestone", icon: Sparkles },
  { value: "RECRUITING", label: "Recruiting", icon: Target },
];

export function CommunityClient({
  initialPosts,
  currentUserId,
}: {
  initialPosts: Post[];
  currentUserId: string;
}) {
  const [posts, setPosts] = React.useState(initialPosts);
  const [content, setContent] = React.useState("");
  const [postType, setPostType] = React.useState("UPDATE");
  const [posting, setPosting] = React.useState(false);

  const submitPost = async () => {
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, type: postType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ type: "success", title: "Post published!" });
      setContent("");
      // Refresh posts
      const fresh = await fetch("/api/posts").then((r) => r.json());
      setPosts(fresh);
    } catch (e: any) {
      toast({ type: "error", title: "Could not post", description: e.message });
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid-fade opacity-40" />
        <div className="absolute top-0 right-1/4 h-[200px] w-[300px] bg-cyan-500/12 rounded-full blur-[80px]" />
        <div className="container relative max-w-2xl py-8 md:py-10">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            <span className="text-gradient">Community</span>
          </h1>
          <p className="mt-1.5 text-muted-foreground">Share wins, projects, and milestones with builders.</p>
        </div>
      </div>

      <div className="container max-w-2xl py-8 space-y-6">

      {/* Composer */}
      <Card className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback>Y</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share something with the community..."
              rows={3}
            />
            <div className="flex flex-wrap gap-1.5">
              {POST_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setPostType(t.value)}
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-all",
                    postType === t.value ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-border hover:border-brand-500/40"
                  )}
                >
                  <t.icon className="h-3 w-3" /> {t.label}
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <Button variant="brand" size="sm" onClick={submitPost} disabled={posting || !content.trim()}>
                <Send className="h-3 w-3" /> {posting ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Feed */}
      {posts.length > 0 ? (
        <div className="space-y-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} currentUserId={currentUserId} onUpdate={(updated) => {
              setPosts(posts.map((x) => x.id === updated.id ? updated : x));
            }} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="No posts yet"
          description="Be the first to share something."
        />
      )}
      </div>
    </div>
  );
}

function PostCard({
  post,
  currentUserId,
  onUpdate,
}: {
  post: Post;
  currentUserId: string;
  onUpdate: (p: Post) => void;
}) {
  const [liked, setLiked] = React.useState(post.likes.some((l) => l.userId === currentUserId));
  const [likeCount, setLikeCount] = React.useState(post._count.likes);
  const [showComments, setShowComments] = React.useState(false);
  const [commentText, setCommentText] = React.useState("");
  const [comments, setComments] = React.useState(post.comments);

  const toggleLike = async () => {
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLiked(data.liked);
      setLikeCount((c) => data.liked ? c + 1 : c - 1);
    } catch (e: any) {
      toast({ type: "error", title: "Could not like", description: e.message });
    }
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id, content: commentText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCommentText("");
      // refetch comments
      const fresh = await fetch("/api/posts").then((r) => r.json());
      const updated = fresh.find((x: Post) => x.id === post.id);
      if (updated) {
        setComments(updated.comments);
        onUpdate(updated);
      }
    } catch (e: any) {
      toast({ type: "error", title: "Could not comment", description: e.message });
    }
  };

  const typeMeta = POST_TYPES.find((t) => t.value === post.type);

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          {post.author.image && <AvatarImage src={post.author.image} alt={post.author.name || ""} />}
          <AvatarFallback>{initials(post.author.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{post.author.name}</span>
            {typeMeta && <Badge variant="outline" className="text-[10px]"><typeMeta.icon className="h-2.5 w-2.5 inline" /> {typeMeta.label}</Badge>}
            <span className="text-xs text-muted-foreground">· {timeAgo(post.createdAt)}</span>
          </div>
          {post.author.profile?.headline && (
            <p className="text-xs text-muted-foreground">{post.author.profile.headline}</p>
          )}
          <p className="mt-2 text-sm whitespace-pre-wrap">{post.content}</p>

          <div className="mt-3 flex items-center gap-4 text-xs">
            <button
              onClick={toggleLike}
              className={cn("flex items-center gap-1 transition-colors", liked ? "text-brand-400" : "text-muted-foreground hover:text-foreground")}
            >
              <Heart className={cn("h-4 w-4", liked && "fill-current")} /> {likeCount}
            </button>
            <button
              onClick={() => setShowComments((s) => !s)}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              <MessageSquare className="h-4 w-4" /> {comments.length}
            </button>
          </div>

          {showComments && (
            <div className="mt-3 space-y-2 border-t border-border pt-3">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  <Avatar className="h-6 w-6">
                    {c.author.image && <AvatarImage src={c.author.image} alt={c.author.name || ""} />}
                    <AvatarFallback className="text-[10px]">{initials(c.author.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 rounded-md bg-muted/50 p-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium">{c.author.name}</span>
                      <span className="text-[10px] text-muted-foreground">{timeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-xs mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-2">
                <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">Y</AvatarFallback></Avatar>
                <div className="flex-1 flex gap-2">
                  <Textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    rows={1}
                    className="text-xs py-1.5"
                  />
                  <Button size="sm" variant="ghost" onClick={submitComment}><Send className="h-3 w-3" /></Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
