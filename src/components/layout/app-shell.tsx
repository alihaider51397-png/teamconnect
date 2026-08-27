"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Search,
  Users,
  Trophy,
  Target,
  MessageSquare,
  Bell,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  Command,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, initials } from "@/lib/utils";
import { signOut } from "next-auth/react";

const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/discover", label: "Discover", icon: Search },
    ],
  },
  {
    label: "Build",
    items: [
      { href: "/teams", label: "Teams", icon: Users },
      { href: "/hackathons", label: "Hackathons", icon: Trophy },
      { href: "/talent", label: "Talent", icon: Target },
      { href: "/community", label: "Community", icon: MessageSquare },
    ],
  },
  {
    label: "Inbox",
    items: [
      { href: "/messages", label: "Messages", icon: MessageSquare },
      { href: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "You",
    items: [
      { href: "/profile", label: "Profile", icon: User },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({
  children,
  user,
  unreadNotifs = 0,
  unreadMessages = 0,
}: {
  children: React.ReactNode;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    onboarded?: boolean;
  };
  unreadNotifs?: number;
  unreadMessages?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const badgeMap: Record<string, number> = {
    "/notifications": unreadNotifs,
    "/messages": unreadMessages,
  };

  return (
    <div className="min-h-screen bg-mesh">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-border bg-sidebar/80 backdrop-blur-xl z-40">
        {/* Logo */}
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 glow-brand transition-transform group-hover:scale-105">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Team<span className="text-gradient">Connect</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((n) => {
                  const active =
                    pathname === n.href || pathname.startsWith(n.href + "/");
                  const badge = badgeMap[n.href] || 0;
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                        active
                          ? "bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-300 border border-brand-500/20"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground border border-transparent"
                      )}
                    >
                      <n.icon className={cn(
                        "h-4 w-4 transition-transform",
                        active ? "text-brand-400" : "group-hover:scale-110"
                      )} />
                      <span className="flex-1">{n.label}</span>
                      {badge > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">
                          {badge}
                        </span>
                      )}
                      {active && (
                        <span className="h-1 w-1 rounded-full bg-brand-400" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User card */}
        <div className="border-t border-border p-3">
          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-accent/50 transition-colors group"
          >
            <Avatar className="h-9 w-9 ring-2 ring-border group-hover:ring-brand-500/40 transition-all">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name || ""} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-brand-500 to-cyan-500 text-white text-xs font-bold">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="mt-2 flex items-center gap-2 w-full rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border glass-strong px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-bold tracking-tight">
            Team<span className="text-gradient">Connect</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {unreadNotifs > 0 && (
            <Link href="/notifications" className="relative p-2">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-500" />
            </Link>
          )}
          <button onClick={() => setMobileOpen(true)} className="p-2 -mr-2">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar border-r border-border flex flex-col animate-slide-in-right">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="font-bold">
                  Team<span className="text-gradient">Connect</span>
                </span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 -mr-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
              {NAV_SECTIONS.map((section) => (
                <div key={section.label}>
                  <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                    {section.label}
                  </p>
                  <div className="space-y-0.5">
                    {section.items.map((n) => {
                      const active =
                        pathname === n.href || pathname.startsWith(n.href + "/");
                      const badge = badgeMap[n.href] || 0;
                      return (
                        <Link
                          key={n.href}
                          href={n.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                            active
                              ? "bg-brand-500/15 text-brand-300"
                              : "text-muted-foreground hover:bg-accent"
                          )}
                        >
                          <n.icon className="h-4 w-4" />
                          <span className="flex-1">{n.label}</span>
                          {badge > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">
                              {badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="border-t border-border p-3">
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="md:pl-64">
        {/* Desktop top bar */}
        <div className="hidden md:flex sticky top-0 z-30 h-16 items-center justify-between border-b border-border glass-strong px-6">
          {/* Search */}
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
              <input
                type="text"
                placeholder="Search developers, teams, hackathons..."
                className="w-full rounded-lg border border-border bg-background/50 pl-9 pr-12 py-2 text-sm placeholder:text-muted-foreground focus:border-brand-500/40 focus:outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const q = (e.target as HTMLInputElement).value;
                    if (q) router.push(`/discover?tab=teammates`);
                  }
                }}
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                <Command className="h-2.5 w-2.5" /> K
              </kbd>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <Link
              href="/messages"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
              )}
            </Link>
            <Link
              href="/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
              )}
            </Link>
            <div className="mx-2 h-6 w-px bg-border" />
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-lg p-1 pr-3 hover:bg-accent transition-colors"
            >
              <Avatar className="h-7 w-7 ring-1 ring-border">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name || ""} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-500 to-cyan-500 text-white text-[10px] font-bold">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{user.name?.split(" ")[0]}</span>
            </Link>
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border glass-strong pb-safe">
        <div className="grid grid-cols-5">
          {[
            { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
            { href: "/discover", icon: Search, label: "Discover" },
            { href: "/teams", icon: Users, label: "Teams" },
            { href: "/hackathons", icon: Trophy, label: "Events" },
            { href: "/notifications", icon: Bell, label: "Alerts" },
          ].map((n) => {
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex flex-col items-center justify-center py-2.5 text-[10px] transition-colors",
                  active ? "text-brand-400" : "text-muted-foreground"
                )}
              >
                <n.icon className="h-5 w-5 mb-0.5" />
                {n.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
