import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Users,
  Trophy,
  Search,
  Zap,
  Target,
  Github,
  Linkedin,
  Twitter,
} from "lucide-react";
import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import { LiveMatchCard } from "@/components/marketing/live-match-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/ui-card";
import { Logo } from "@/components/layout/logo";
import { initials } from "@/lib/utils";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mesh">
      <MarketingNavbar />
      <Hero />
      <ProblemSection />
      <HowItWorks />
      <DiscoverSection />
      <TeamsSection />
      <HackathonsSection />
      <TalentSection />
      <CommunitySection />
      <FinalCTA />
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* background grid + glow */}
      <div className="absolute inset-0 bg-grid bg-[size:40px_40px] opacity-[0.15] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[600px] bg-brand-600/20 rounded-full blur-[120px]" />
      <div className="absolute top-32 right-10 h-[300px] w-[300px] bg-cyan-500/10 rounded-full blur-[100px]" />

      <div className="container relative pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in">
            <Badge variant="brand" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" /> Developer matchmaking
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
              Find the right people to{" "}
              <span className="text-gradient">build with.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl text-balance">
              Match with developers, build teams, discover hackathons, and find
              collaborators—all in one place.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Button variant="brand" size="lg" asChild>
                <Link href="/signin?mode=signup">
                  Find My Team <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/#hackathons-section">Explore Hackathons</Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                {["sarah", "maya", "marcus", "aisha"].map((s) => (
                  <Avatar key={s} className="h-7 w-7 border-2 border-background">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/identicon/svg?seed=${s}`}
                    />
                    <AvatarFallback>{s[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <span>Join 2,000+ developers building together</span>
            </div>
          </div>

          <div className="animate-slide-up">
            <LiveMatchCard />
          </div>
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  return (
    <section className="border-y border-border bg-card/30">
      <div className="container py-16 md:py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Great ideas need great teams.
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Finding the right teammates is the hardest part of building. Random
            Discord posts, mismatched skills, ghosted DMs. TeamConnect matches
            you with developers whose skills actually complement yours.
          </p>
        </div>
        <div className="mt-12 grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: <Target className="h-5 w-5" />,
              title: "Skill-matched",
              body: "Our algorithm pairs complementary skills—frontend meets backend, ML meets product.",
            },
            {
              icon: <Zap className="h-5 w-5" />,
              title: "Fast to form",
              body: "Go from solo to a full team in minutes, not weeks of cold outreach.",
            },
            {
              icon: <Users className="h-5 w-5" />,
              title: "Built for builders",
              body: "Developer-first profiles with GitHub integration, not another job board.",
            },
          ].map((f) => (
            <Card key={f.title} className="p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                {f.icon}
              </div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Create",
      body: "Build a developer profile with your skills, role, and what you're looking for.",
    },
    {
      n: "02",
      title: "Discover",
      body: "Get matched with developers and teams whose skills complement yours.",
    },
    {
      n: "03",
      title: "Connect",
      body: "Send a connection request, join a team, or invite someone to yours.",
    },
    {
      n: "04",
      title: "Build",
      body: "Find a hackathon, ship a project, and share your achievement with the community.",
    },
  ];
  return (
    <section className="container py-16 md:py-24">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="outline" className="mb-3">
          How it works
        </Badge>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
          Create → Discover → Connect → Build
        </h2>
      </div>
      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => (
          <Card key={s.n} className="p-5 relative overflow-hidden">
            <span className="absolute -top-2 -right-2 text-5xl font-bold text-brand-500/10">
              {s.n}
            </span>
            <div className="text-sm font-mono text-brand-400">{s.n}</div>
            <h3 className="mt-2 font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function DiscoverSection() {
  const devs = [
    {
      name: "Sarah Khan",
      role: "AI / Full Stack Developer",
      skills: ["Python", "TensorFlow", "React"],
      match: 94,
      avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=sarah",
    },
    {
      name: "Ahmed Raza",
      role: "Backend Developer",
      skills: ["Python", "FastAPI", "PostgreSQL"],
      match: 91,
      avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=ahmed",
    },
    {
      name: "Maya Chen",
      role: "Frontend Developer",
      skills: ["React", "TypeScript", "Next.js"],
      match: 88,
      avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=maya",
    },
  ];
  return (
    <section id="discover-section" className="container py-16 md:py-24">
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <Badge variant="brand" className="mb-3">
            <Search className="h-3 w-3 mr-1" /> Match Developers
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Your next teammate is out there.
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Discover developers ranked by how well their skills complement
            yours. Every match comes with a clear reason—no black boxes.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Complementary skill matching, not just overlap",
              "Filter by role, availability, and what they're looking for",
              "See match reasons before you connect",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 text-brand-400">✓</span>
                {t}
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-6" asChild>
            <Link href="/signin?mode=signup">
              Start discovering <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-3">
          {devs.map((d) => (
            <Card key={d.name} className="p-4 flex items-center gap-4 hover:border-brand-500/40 transition-colors">
              <Avatar className="h-12 w-12">
                <AvatarImage src={d.avatar} alt={d.name} />
                <AvatarFallback>{initials(d.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm truncate">{d.name}</h3>
                  <Badge variant="success" className="text-[10px]">
                    {d.match}% Match
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate">{d.role}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {d.skills.map((s) => (
                    <Badge key={s} variant="outline" className="text-[10px] font-mono">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamsSection() {
  const teams = [
    {
      name: "CodeForge",
      idea: "AI-powered education assistant",
      members: "4 / 6",
      target: "AI Hackathon",
      roles: ["ML Engineer", "UI/UX Designer"],
    },
    {
      name: "EduFlow",
      idea: "Real-time collaborative learning whiteboard",
      members: "3 / 5",
      target: "EdTech Buildathon",
      roles: ["Backend Developer"],
    },
    {
      name: "VisionAI",
      idea: "Real-time computer vision accessibility tool",
      members: "2 / 5",
      target: "AI Builders Hackathon",
      roles: ["Mobile Developer", "Frontend Developer"],
    },
  ];
  return (
    <section id="teams-section" className="border-y border-border bg-card/30">
      <div className="container py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="cyan" className="mb-3">
            <Users className="h-3 w-3 mr-1" /> Build Teams
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Find the skills your project is missing.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Create a team, list the roles you need, and let the right developers
            find you.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {teams.map((t) => (
            <Card key={t.name} className="p-5 hover:border-brand-500/40 transition-colors">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{t.name}</h3>
                <Badge variant="outline">{t.members}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.idea}</p>
              <div className="mt-3 text-xs text-muted-foreground">
                Target: <span className="text-foreground font-medium">{t.target}</span>
              </div>
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-1.5">Looking for:</p>
                <div className="flex flex-wrap gap-1.5">
                  {t.roles.map((r) => (
                    <Badge key={r} variant="brand">{r}</Badge>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HackathonsSection() {
  const hacks = [
    { name: "AI Builders Hackathon 2026", prize: "$25,000", date: "Sep 15", mode: "Online", theme: "AI / ML" },
    { name: "Hack the North", prize: "$50,000", date: "Sep 20", mode: "Onsite", theme: "Open" },
    { name: "CyberSec Challenge 2026", prize: "$15,000", date: "Nov 02", mode: "Online", theme: "Security" },
  ];
  return (
    <section id="hackathons-section" className="container py-16 md:py-24">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="warning" className="mb-3">
          <Trophy className="h-3 w-3 mr-1" /> Discover Hackathons
        </Badge>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
          Discover the next challenge worth building for.
        </h2>
        <p className="mt-3 text-muted-foreground">
          Browse upcoming hackathons, save the ones you love, and find teammates
          already forming teams for them.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {hacks.map((h) => (
          <Card key={h.name} className="p-5 hover:border-brand-500/40 transition-colors">
            <div className="flex items-start justify-between">
              <Badge variant="outline">{h.mode}</Badge>
              <span className="text-xs text-muted-foreground">{h.date}</span>
            </div>
            <h3 className="mt-3 font-semibold">{h.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">Theme: {h.theme}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-400">{h.prize}</span>
              <Button size="sm" variant="ghost" asChild>
                <Link href="/signin?mode=signup">View <ArrowRight className="h-3 w-3" /></Link>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

function TalentSection() {
  const jobs = [
    { title: "Need a C++ Developer", project: "Algorithm Optimization Tool", type: "Volunteer", skills: ["C++", "Algorithms"] },
    { title: "Frontend Dev for Web3 Dashboard", project: "dApp Analytics", type: "Paid", skills: ["React", "TypeScript"] },
    { title: "DevOps for OSS Infra", project: "Developer Tool", type: "Volunteer", skills: ["Docker", "Kubernetes"] },
  ];
  return (
    <section id="talent-section" className="border-y border-border bg-card/30">
      <div className="container py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="brand" className="mb-3">
            <Target className="h-3 w-3 mr-1" /> Find Talent
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Recruit collaborators for what you&apos;re building.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Post a paid or volunteer role. Find developers with the exact skills
            your project needs.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {jobs.map((j) => (
            <Card key={j.title} className="p-5 hover:border-brand-500/40 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-sm">{j.title}</h3>
                <Badge variant={j.type === "Paid" ? "success" : "outline"}>{j.type}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{j.project}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {j.skills.map((s) => (
                  <Badge key={s} variant="outline" className="font-mono text-[10px]">{s}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function CommunitySection() {
  const posts = [
    { author: "Sarah Khan", content: "Won 2nd place at the AI Builders Hackathon with StudyBuddy AI! 🎉", type: "Win" },
    { author: "Marcus Johnson", content: "Just shipped ShipFast — a Next.js + AWS boilerplate for hackathon teams.", type: "Project" },
    { author: "Priya Sharma", content: "EduFlow is looking for a backend developer for the EdTech Buildathon.", type: "Recruiting" },
  ];
  return (
    <section id="community-section" className="container py-16 md:py-24">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="cyan" className="mb-3">
          <Users className="h-3 w-3 mr-1" /> Community
        </Badge>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
          Build. Connect. Ship.
        </h2>
        <p className="mt-3 text-muted-foreground">
          Share wins, projects, and milestones with a community of builders.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {posts.map((p) => (
          <Card key={p.author} className="p-5">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={`https://api.dicebear.com/7.x/identicon/svg?seed=${p.author}`} />
                <AvatarFallback>{initials(p.author)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{p.author}</p>
                <Badge variant="outline" className="text-[10px]">{p.type}</Badge>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{p.content}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-t border-border">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-600/10 via-transparent to-cyan-500/10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[600px] bg-brand-600/20 rounded-full blur-[120px]" />
      <div className="container relative py-20 md:py-28 text-center">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-balance max-w-3xl mx-auto">
          Your next project starts with the right team.
        </h2>
        <p className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto">
          Join TeamConnect and find developers who complement your skills.
        </p>
        <Button variant="brand" size="lg" className="mt-8" asChild>
          <Link href="/signin?mode=signup">
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/30">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground max-w-xs">
              Find the right people to build with.
            </p>
            <div className="mt-4 flex gap-3">
              <Link href="https://github.com" className="text-muted-foreground hover:text-foreground">
                <Github className="h-5 w-5" />
              </Link>
              <Link href="https://twitter.com" className="text-muted-foreground hover:text-foreground">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="https://linkedin.com" className="text-muted-foreground hover:text-foreground">
                <Linkedin className="h-5 w-5" />
              </Link>
            </div>
          </div>
          <FooterCol
            title="Product"
            links={[
              { label: "Discover", href: "/#discover-section" },
              { label: "Teams", href: "/#teams-section" },
              { label: "Hackathons", href: "/#hackathons-section" },
              { label: "Talent", href: "/#talent-section" },
              { label: "Community", href: "/#community-section" },
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              { label: "About", href: "/#" },
              { label: "GitHub", href: "https://github.com" },
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              { label: "Privacy", href: "/#" },
              { label: "Terms", href: "/#" },
            ]}
          />
        </div>
        <div className="mt-10 pt-6 border-t border-border text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()} TeamConnect. Built for developers, by developers.
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
