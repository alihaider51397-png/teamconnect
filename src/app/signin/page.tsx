"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Github, Mail, Sparkles, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";

export default function SignInPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Logo /></div>}>
      <SignInForm />
    </React.Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const isSignup = params.get("mode") === "signup";
  const callbackUrl = params.get("callbackUrl") || "/dashboard";
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState<"oauth" | "demo" | null>(null);

  // Only show OAuth buttons if credentials are configured
  const hasGithub = !!process.env.NEXT_PUBLIC_GITHUB_ENABLED;
  const hasGoogle = !!process.env.NEXT_PUBLIC_GOOGLE_ENABLED;

  const handleDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ type: "error", title: "Email required", description: "Enter an email to continue." });
      return;
    }
    setLoading("demo");
    const res = await signIn("demo", {
      email,
      password: password || "demo1234",
      redirect: false,
      callbackUrl,
    });
    setLoading(null);
    if (res?.error) {
      toast({ type: "error", title: "Sign in failed", description: res.error });
    } else {
      toast({ type: "success", title: "Welcome!", description: "Signed in successfully." });
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const handleQuickDemo = async () => {
    setEmail("demo@teamconnect.dev");
    setPassword("demo1234");
    setLoading("demo");
    const res = await signIn("demo", {
      email: "demo@teamconnect.dev",
      password: "demo1234",
      redirect: false,
      callbackUrl,
    });
    setLoading(null);
    if (res?.error) {
      toast({ type: "error", title: "Sign in failed", description: res.error });
    } else {
      toast({ type: "success", title: "Welcome!", description: "Signed in as Alex Demo." });
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const fillDemo = () => {
    setEmail("demo@teamconnect.dev");
    setPassword("demo1234");
  };

  return (
    <div className="min-h-screen flex flex-col bg-mesh">
      <div className="flex-1 grid lg:grid-cols-2">
        {/* Left: form */}
        <div className="flex flex-col justify-center px-6 py-12 lg:px-12">
          <div className="mx-auto w-full max-w-sm">
            <Link href="/" className="inline-flex mb-8">
              <Logo />
            </Link>
            <h1 className="text-2xl font-bold tracking-tight">
              {isSignup ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isSignup
                ? "Start finding developers to build with."
                : "Sign in to continue to TeamConnect."}
            </p>

            {/* Quick demo login — primary CTA */}
            <Button
              variant="brand"
              className="w-full mt-6 glow-sm"
              disabled={loading !== null}
              onClick={handleQuickDemo}
            >
              <Sparkles className="h-4 w-4" />
              {loading === "demo" ? "Signing in..." : "Try Demo Account"}
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Instant access — no signup needed
            </p>

            {/* OAuth buttons — only if configured */}
            {(hasGithub || hasGoogle) && (
              <>
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      or continue with
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {hasGithub && (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={loading !== null}
                      onClick={() => {
                        setLoading("oauth");
                        signIn("github", { callbackUrl });
                      }}
                    >
                      <Github className="h-4 w-4" />
                      Continue with GitHub
                    </Button>
                  )}
                  {hasGoogle && (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={loading !== null}
                      onClick={() => {
                        setLoading("oauth");
                        signIn("google", { callbackUrl });
                      }}
                    >
                      <Mail className="h-4 w-4" />
                      Continue with Google
                    </Button>
                  )}
                </div>
              </>
            )}

            {/* Manual demo login */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  or use email
                </span>
              </div>
            </div>

            <form onSubmit={handleDemo} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="demo1234"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                className="w-full"
                disabled={loading !== null}
              >
                {loading === "demo" ? "Signing in..." : isSignup ? "Create account" : "Sign in"}
                {loading !== "demo" && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <button
              onClick={fillDemo}
              className="mt-3 w-full text-xs text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3 w-3" />
              Fill demo credentials
            </button>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              {isSignup ? "Already have an account? " : "New to TeamConnect? "}
              <Link
                href={isSignup ? "/signin" : "/signin?mode=signup"}
                className="text-brand-400 hover:underline"
              >
                {isSignup ? "Sign in" : "Create one"}
              </Link>
            </p>
          </div>
        </div>

        {/* Right: showcase */}
        <div className="hidden lg:flex relative items-center justify-center overflow-hidden bg-card border-l border-border">
          <div className="absolute inset-0 bg-grid bg-[size:40px_40px] opacity-10" />
          <div className="absolute top-1/4 left-1/4 h-72 w-72 bg-brand-600/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 h-72 w-72 bg-cyan-500/15 rounded-full blur-[100px]" />
          <div className="relative max-w-md p-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-balance">
              Find the right people to{" "}
              <span className="text-gradient">build with.</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Match with developers, build teams, discover hackathons, and ship
              projects together.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              <Stat label="Developers" value="2k+" />
              <Stat label="Hackathons" value="50+" />
              <Stat label="Teams formed" value="300+" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/50 p-3">
      <div className="text-xl font-bold text-gradient">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
