"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "AI/ML Engineer",
  "Mobile Developer",
  "Designer",
  "Product Builder",
  "Student",
  "Other",
];

const SKILL_OPTIONS = [
  "Python", "C++", "Java", "JavaScript", "TypeScript", "Rust", "Go",
  "React", "Next.js", "Node.js", "Flutter", "FastAPI", "TensorFlow", "PyTorch",
  "PostgreSQL", "MongoDB", "AWS", "Docker", "Figma", "Machine Learning",
  "AI", "Cybersecurity", "UI/UX", "Algorithms", "Spring", "Firebase",
  "GraphQL", "Kubernetes", "Redis", "Solidity",
];

const INTERESTS = [
  "AI/ML", "Web", "Mobile", "Cybersecurity", "FinTech", "EdTech",
  "Open Source", "Web3", "Developer Tools", "Systems",
];

const LOOKING_FOR = [
  "Hackathon Team", "Project Team", "Collaboration", "Freelance",
  "Volunteer Project", "Open Source", "Networking", "Talent",
];

const AVAILABILITY = [
  "Available now", "Weekends", "Evenings", "Limited",
];

const TOTAL_STEPS = 7;

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [step, setStep] = React.useState(1);
  const [saving, setSaving] = React.useState(false);

  // form state
  const [name, setName] = React.useState("");
  const [headline, setHeadline] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [role, setRole] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>([]);
  const [interests, setInterests] = React.useState<string[]>([]);
  const [lookingFor, setLookingFor] = React.useState<string[]>([]);
  const [availability, setAvailability] = React.useState("");
  const [githubUrl, setGithubUrl] = React.useState("");
  const [linkedinUrl, setLinkedinUrl] = React.useState("");
  const [portfolioUrl, setPortfolioUrl] = React.useState("");
  const [githubUsername, setGithubUsername] = React.useState("");

  React.useEffect(() => {
    if (status === "authenticated" && session?.user?.name) {
      setName(session.user.name);
    }
  }, [session, status]);

  React.useEffect(() => {
    if (status === "unauthenticated") router.push("/signin");
  }, [status, router]);

  const toggle = (
    value: string,
    list: string[],
    setter: (v: string[]) => void
  ) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const canProceed = () => {
    switch (step) {
      case 1: return name.length >= 2;
      case 2: return !!role;
      case 3: return skills.length > 0;
      case 4: return interests.length > 0;
      case 5: return lookingFor.length > 0;
      case 6: return !!availability;
      case 7: return true;
      default: return true;
    }
  };

  const next = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const finish = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          headline,
          bio,
          location,
          role,
          availability,
          lookingFor,
          githubUrl,
          linkedinUrl,
          portfolioUrl,
          githubUsername,
          skills,
          interests,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save profile");
      }
      toast({ type: "success", title: "Profile created!", description: "Welcome to TeamConnect." });
      router.push("/dashboard");
      router.refresh();
    } catch (e: any) {
      toast({ type: "error", title: "Could not save", description: e.message });
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center"><Logo /></div>;
  }

  return (
    <div className="min-h-screen bg-mesh">
      {/* top bar */}
      <div className="border-b border-border">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            Step {step} of {TOTAL_STEPS}
          </div>
        </div>
        <div className="h-0.5 bg-border">
          <div
            className="h-full bg-gradient-to-r from-brand-600 to-cyan-500 transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <div className="container max-w-xl py-10">
        <div className="animate-fade-in">
          {step === 1 && (
            <Step title="Let's set up your profile" subtitle="Tell us who you are.">
              <Field label="Name *">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </Field>
              <Field label="Headline">
                <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Full Stack Developer" />
              </Field>
              <Field label="Bio">
                <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short bio about you..." rows={4} />
              </Field>
              <Field label="Location">
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. San Francisco, CA" />
              </Field>
            </Step>
          )}

          {step === 2 && (
            <Step title="What's your role?" subtitle="Pick the role that fits you best.">
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={cn(
                      "rounded-lg border p-3 text-left text-sm transition-all",
                      role === r
                        ? "border-brand-500 bg-brand-500/10 text-foreground"
                        : "border-border hover:border-brand-500/40"
                    )}
                  >
                    {r}
                    {role === r && <Check className="inline ml-2 h-3.5 w-3.5 text-brand-400" />}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 3 && (
            <Step title="What are your skills?" subtitle="Select all that apply.">
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggle(s, skills, setSkills)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-mono transition-all",
                      skills.includes(s)
                        ? "border-brand-500 bg-brand-500/15 text-brand-300"
                        : "border-border hover:border-brand-500/40"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 4 && (
            <Step title="What are you interested in?" subtitle="Pick your areas of interest.">
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <button
                    key={i}
                    onClick={() => toggle(i, interests, setInterests)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition-all",
                      interests.includes(i)
                        ? "border-cyan-500 bg-cyan-500/15 text-cyan-400"
                        : "border-border hover:border-cyan-500/40"
                    )}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 5 && (
            <Step title="What are you looking for?" subtitle="Help us match you with the right people.">
              <div className="flex flex-wrap gap-2">
                {LOOKING_FOR.map((l) => (
                  <button
                    key={l}
                    onClick={() => toggle(l, lookingFor, setLookingFor)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition-all",
                      lookingFor.includes(l)
                        ? "border-brand-500 bg-brand-500/15 text-brand-300"
                        : "border-border hover:border-brand-500/40"
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 6 && (
            <Step title="When are you available?" subtitle="Let teammates know when you can build.">
              <div className="grid grid-cols-2 gap-2">
                {AVAILABILITY.map((a) => (
                  <button
                    key={a}
                    onClick={() => setAvailability(a)}
                    className={cn(
                      "rounded-lg border p-3 text-left text-sm transition-all",
                      availability === a
                        ? "border-brand-500 bg-brand-500/10"
                        : "border-border hover:border-brand-500/40"
                    )}
                  >
                    {a}
                    {availability === a && <Check className="inline ml-2 h-3.5 w-3.5 text-brand-400" />}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 7 && (
            <Step title="Add your links" subtitle="Connect your profiles (optional).">
              <Field label="GitHub URL">
                <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" />
              </Field>
              <Field label="GitHub Username">
                <Input value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} placeholder="username" />
              </Field>
              <Field label="LinkedIn URL">
                <Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/username" />
              </Field>
              <Field label="Portfolio URL">
                <Input value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://yourportfolio.dev" />
              </Field>
            </Step>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <Button variant="ghost" onClick={back} disabled={step === 1}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {step < TOTAL_STEPS ? (
            <Button variant="brand" onClick={next} disabled={!canProceed()}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="brand" onClick={finish} disabled={saving}>
              {saving ? "Saving..." : "Complete profile"} <Sparkles className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
