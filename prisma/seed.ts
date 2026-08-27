import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SKILLS = [
  { name: "Python", category: "Language" },
  { name: "C++", category: "Language" },
  { name: "Java", category: "Language" },
  { name: "JavaScript", category: "Language" },
  { name: "TypeScript", category: "Language" },
  { name: "Rust", category: "Language" },
  { name: "Go", category: "Language" },
  { name: "React", category: "Framework" },
  { name: "Next.js", category: "Framework" },
  { name: "Node.js", category: "Framework" },
  { name: "Flutter", category: "Framework" },
  { name: "FastAPI", category: "Framework" },
  { name: "TensorFlow", category: "Framework" },
  { name: "PyTorch", category: "Framework" },
  { name: "PostgreSQL", category: "Database" },
  { name: "MongoDB", category: "Database" },
  { name: "AWS", category: "Cloud" },
  { name: "Docker", category: "Tool" },
  { name: "Figma", category: "Design" },
  { name: "Machine Learning", category: "Domain" },
  { name: "AI", category: "Domain" },
  { name: "Cybersecurity", category: "Domain" },
  { name: "UI/UX", category: "Design" },
  { name: "Algorithms", category: "Domain" },
  { name: "Spring", category: "Framework" },
  { name: "Firebase", category: "Cloud" },
  { name: "GraphQL", category: "Framework" },
  { name: "Kubernetes", category: "Tool" },
  { name: "Redis", category: "Database" },
  { name: "Solidity", category: "Language" },
];

type DevSeed = {
  name: string;
  email: string;
  headline: string;
  bio: string;
  location: string;
  role: string;
  availability: string;
  lookingFor: string[];
  skills: { name: string; level: number }[];
  githubUsername?: string;
  linkedin?: string;
  portfolio?: string;
};

const DEVELOPERS: DevSeed[] = [
  {
    name: "Sarah Khan",
    email: "sarah.khan@example.com",
    headline: "AI / Full Stack Developer",
    bio: "ML engineer who loves shipping full-stack products. Built 3 production AI features. Looking for a hackathon team to build something ambitious.",
    location: "San Francisco, CA",
    role: "AI/ML Engineer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Networking"],
    skills: [
      { name: "Python", level: 5 },
      { name: "TensorFlow", level: 4 },
      { name: "React", level: 4 },
      { name: "FastAPI", level: 4 },
      { name: "PostgreSQL", level: 3 },
    ],
    githubUsername: "sarahkhan",
    linkedin: "https://linkedin.com/in/sarahkhan",
    portfolio: "https://sarahkhan.dev",
  },
  {
    name: "Ahmed Raza",
    email: "ahmed.raza@example.com",
    headline: "Backend Developer · Python · FastAPI",
    bio: "Backend specialist building scalable APIs. Open to AI hackathons and systems work.",
    location: "Lahore, PK",
    role: "Backend Developer",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Open Source"],
    skills: [
      { name: "Python", level: 5 },
      { name: "FastAPI", level: 5 },
      { name: "PostgreSQL", level: 4 },
      { name: "Docker", level: 3 },
      { name: "Redis", level: 3 },
    ],
    githubUsername: "ahmedraza",
  },
  {
    name: "Maya Chen",
    email: "maya.chen@example.com",
    headline: "Frontend Developer · React · TypeScript",
    bio: "Design-minded frontend dev. I turn Figma into pixel-perfect, accessible UIs.",
    location: "Toronto, CA",
    role: "Frontend Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Freelance"],
    skills: [
      { name: "React", level: 5 },
      { name: "TypeScript", level: 5 },
      { name: "Next.js", level: 4 },
      { name: "Figma", level: 4 },
      { name: "UI/UX", level: 4 },
    ],
    githubUsername: "mayachen",
    portfolio: "https://mayachen.design",
  },
  {
    name: "Diego Santos",
    email: "diego.santos@example.com",
    headline: "Mobile Developer · Flutter · Firebase",
    bio: "Cross-platform mobile apps. Shipped 2 apps with 50k+ downloads.",
    location: "São Paulo, BR",
    role: "Mobile Developer",
    availability: "Evenings",
    lookingFor: ["Hackathon Team", "Project Team"],
    skills: [
      { name: "Flutter", level: 5 },
      { name: "Firebase", level: 4 },
      { name: "Dart", level: 4 } as any,
    ].filter((s) => SKILLS.some((sk) => sk.name === s.name)) as any,
    githubUsername: "diegosantos",
  },
  {
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    headline: "Designer · UI/UX · Figma",
    bio: "Product designer bridging design and dev. I design systems, not just screens.",
    location: "Bengaluru, IN",
    role: "Designer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Collaboration", "Networking"],
    skills: [
      { name: "Figma", level: 5 },
      { name: "UI/UX", level: 5 },
      { name: "React", level: 3 },
    ],
    githubUsername: "priyasharma",
    portfolio: "https://priya.design",
  },
  {
    name: "Liam O'Brien",
    email: "liam.obrien@example.com",
    headline: "Systems Developer · Rust · Go",
    bio: "Low-level systems and infra. I make things fast and reliable.",
    location: "Dublin, IE",
    role: "Backend Developer",
    availability: "Weekends",
    lookingFor: ["Open Source", "Project Team"],
    skills: [
      { name: "Rust", level: 5 },
      { name: "Go", level: 4 },
      { name: "Docker", level: 4 },
      { name: "Kubernetes", level: 3 },
    ],
    githubUsername: "liamobrien",
  },
  {
    name: "Yuki Tanaka",
    email: "yuki.tanaka@example.com",
    headline: "Full Stack Developer · Next.js · Node",
    bio: "Full-stack generalist. I love shipping end-to-end features fast.",
    location: "Tokyo, JP",
    role: "Full Stack Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Freelance"],
    skills: [
      { name: "Next.js", level: 5 },
      { name: "TypeScript", level: 5 },
      { name: "Node.js", level: 4 },
      { name: "PostgreSQL", level: 4 },
      { name: "React", level: 5 },
    ],
    githubUsername: "yukitanaka",
  },
  {
    name: "Olivia Müller",
    email: "olivia.muller@example.com",
    headline: "DevOps Engineer · AWS · Kubernetes",
    bio: "I keep things running. CI/CD, infra-as-code, observability.",
    location: "Berlin, DE",
    role: "Backend Developer",
    availability: "Limited",
    lookingFor: ["Open Source", "Networking"],
    skills: [
      { name: "AWS", level: 5 },
      { name: "Kubernetes", level: 4 },
      { name: "Docker", level: 5 },
      { name: "Go", level: 3 },
    ],
    githubUsername: "oliviamuller",
  },
  {
    name: "Carlos Mendez",
    email: "carlos.mendez@example.com",
    headline: "Competitive Programmer · C++ · Algorithms",
    bio: "ICPC regional finalist. Looking for an algorithms-heavy hackathon team.",
    location: "Mexico City, MX",
    role: "Student",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Networking"],
    skills: [
      { name: "C++", level: 5 },
      { name: "Algorithms", level: 5 },
      { name: "Python", level: 4 },
      { name: "Java", level: 4 },
    ],
    githubUsername: "carlosmendez",
  },
  {
    name: "Aisha Bello",
    email: "aisha.bello@example.com",
    headline: "AI Researcher · PyTorch · NLP",
    bio: "NLP researcher moving into applied AI products.",
    location: "Lagos, NG",
    role: "AI/ML Engineer",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Project Team", "Collaboration"],
    skills: [
      { name: "PyTorch", level: 5 },
      { name: "Python", level: 5 },
      { name: "Machine Learning", level: 5 },
      { name: "AI", level: 4 },
    ],
    githubUsername: "aishabello",
  },
  {
    name: "Noah Williams",
    email: "noah.williams@example.com",
    headline: "Java Backend · Spring · PostgreSQL",
    bio: "Enterprise backend dev exploring the startup world.",
    location: "Austin, TX",
    role: "Backend Developer",
    availability: "Evenings",
    lookingFor: ["Project Team", "Freelance"],
    skills: [
      { name: "Java", level: 5 },
      { name: "Spring", level: 5 },
      { name: "PostgreSQL", level: 4 },
      { name: "AWS", level: 3 },
    ],
    githubUsername: "noahwilliams",
  },
  {
    name: "Sofia Rossi",
    email: "sofia.rossi@example.com",
    headline: "Product Builder · Full Stack · GraphQL",
    bio: "0-to-1 product engineer. I prototype fast and ship faster.",
    location: "Milan, IT",
    role: "Product Builder",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Networking"],
    skills: [
      { name: "React", level: 4 },
      { name: "GraphQL", level: 4 },
      { name: "Node.js", level: 4 },
      { name: "TypeScript", level: 4 },
    ],
    githubUsername: "sofiarossi",
  },
  {
    name: "Ethan Park",
    email: "ethan.park@example.com",
    headline: "Cybersecurity · Systems · Go",
    bio: "Security engineer who also builds. CTF player.",
    location: "Seoul, KR",
    role: "Backend Developer",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Open Source"],
    skills: [
      { name: "Cybersecurity", level: 5 },
      { name: "Go", level: 4 },
      { name: "Rust", level: 3 },
      { name: "Python", level: 4 },
    ],
    githubUsername: "ethanpark",
  },
  {
    name: "Zara Ali",
    email: "zara.ali@example.com",
    headline: "ML Engineer · TensorFlow · Computer Vision",
    bio: "Computer vision specialist. Looking to build applied CV products.",
    location: "Karachi, PK",
    role: "AI/ML Engineer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Collaboration"],
    skills: [
      { name: "TensorFlow", level: 5 },
      { name: "Python", level: 5 },
      { name: "Machine Learning", level: 4 },
      { name: "AI", level: 4 },
    ],
    githubUsername: "zaraali",
  },
  {
    name: "Marcus Johnson",
    email: "marcus.johnson@example.com",
    headline: "Full Stack · React · Node · AWS",
    bio: "Builder who ships. 4 hackathons, 2 wins. Looking for the next one.",
    location: "Atlanta, GA",
    role: "Full Stack Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team"],
    skills: [
      { name: "React", level: 5 },
      { name: "Node.js", level: 5 },
      { name: "AWS", level: 4 },
      { name: "TypeScript", level: 4 },
      { name: "PostgreSQL", level: 4 },
    ],
    githubUsername: "marcusjohnson",
  },
  {
    name: "Lena Volkov",
    email: "lena.volkov@example.com",
    headline: "Frontend · React · Design Systems",
    bio: "I build design systems and accessible components.",
    location: "Amsterdam, NL",
    role: "Frontend Developer",
    availability: "Evenings",
    lookingFor: ["Open Source", "Collaboration"],
    skills: [
      { name: "React", level: 5 },
      { name: "TypeScript", level: 5 },
      { name: "Figma", level: 3 },
      { name: "UI/UX", level: 4 },
    ],
    githubUsername: "lenavolkov",
  },
  {
    name: "Raj Patel",
    email: "raj.patel@example.com",
    headline: "Backend · Go · Distributed Systems",
    bio: "Distributed systems engineer. Kafka, gRPC, the works.",
    location: "London, UK",
    role: "Backend Developer",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Project Team"],
    skills: [
      { name: "Go", level: 5 },
      { name: "PostgreSQL", level: 4 },
      { name: "Docker", level: 4 },
      { name: "Kubernetes", level: 4 },
    ],
    githubUsername: "rajpatel",
  },
  {
    name: "Emma Schmidt",
    email: "emma.schmidt@example.com",
    headline: "Student · Full Stack · Looking to learn",
    bio: "CS student eager to join my first hackathon team.",
    location: "Munich, DE",
    role: "Student",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Networking", "Volunteer Project"],
    skills: [
      { name: "JavaScript", level: 3 },
      { name: "React", level: 3 },
      { name: "Python", level: 3 },
    ],
    githubUsername: "emmaschmidt",
  },
  {
    name: "Felix Anderson",
    email: "felix.anderson@example.com",
    headline: "Game Developer · Unity · WebGL",
    bio: "Indie game dev who builds browser games. 3 published titles. Looking for a game jam team.",
    location: "Stockholm, SE",
    role: "Game Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Collaboration"],
    skills: [
      { name: "JavaScript", level: 5 },
      { name: "TypeScript", level: 4 },
      { name: "React", level: 3 },
    ],
    githubUsername: "felixanderson",
    portfolio: "https://felix.games",
  },
  {
    name: "Grace Liu",
    email: "grace.liu@example.com",
    headline: "Data Scientist · Python · Visualization",
    bio: "Data storyteller. I turn messy data into beautiful, actionable dashboards.",
    location: "Singapore, SG",
    role: "Data Scientist",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Project Team", "Networking"],
    skills: [
      { name: "Python", level: 5 },
      { name: "Machine Learning", level: 4 },
      { name: "PostgreSQL", level: 4 },
      { name: "React", level: 3 },
    ],
    githubUsername: "graceliu",
    portfolio: "https://graceliu.dev",
  },
  {
    name: "Hassan Khan",
    email: "hassan.khan@example.com",
    headline: "Blockchain Developer · Solidity · Web3",
    bio: "Web3 builder. Shipped 2 dApps with 10k+ users. Looking for a Web3 hackathon team.",
    location: "Dubai, AE",
    role: "Blockchain Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Freelance"],
    skills: [
      { name: "Solidity", level: 5 },
      { name: "JavaScript", level: 4 },
      { name: "React", level: 4 },
    ],
    githubUsername: "hassankhan",
  },
  {
    name: "Isla Murphy",
    email: "isla.murphy@example.com",
    headline: "Product Manager · Ex-Google · Hackathon Mentor",
    bio: "PM who loves hackathons. I help teams ship. Looking to mentor or join as a product lead.",
    location: "London, UK",
    role: "Product Manager",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Networking", "Mentorship"],
    skills: [
      { name: "UI/UX", level: 4 },
      { name: "Figma", level: 4 },
      { name: "JavaScript", level: 3 },
    ],
    githubUsername: "islamurphy",
    linkedin: "https://linkedin.com/in/islamurphy",
  },
  {
    name: "Jamal Wright",
    email: "jamal.wright@example.com",
    headline: "Cloud Architect · AWS · Serverless",
    bio: "Serverless enthusiast. I build scalable infra without managing servers. 5 AWS certs.",
    location: "Chicago, IL",
    role: "Cloud Architect",
    availability: "Evenings",
    lookingFor: ["Project Team", "Open Source", "Networking"],
    skills: [
      { name: "AWS", level: 5 },
      { name: "Docker", level: 4 },
      { name: "Node.js", level: 4 },
      { name: "TypeScript", level: 4 },
    ],
    githubUsername: "jamalwright",
  },
  {
    name: "Kavya Reddy",
    email: "kavya.reddy@example.com",
    headline: "AR/VR Developer · Three.js · WebGL",
    bio: "Immersive tech builder. I create AR/VR experiences for the web. Looking for an AR hackathon.",
    location: "Hyderabad, IN",
    role: "AR/VR Developer",
    availability: "Available now",
    lookingFor: ["Hackathon Team", "Project Team", "Collaboration"],
    skills: [
      { name: "JavaScript", level: 5 },
      { name: "React", level: 4 },
      { name: "TypeScript", level: 4 },
    ],
    githubUsername: "kavyareddy",
    portfolio: "https://kavya.studio",
  },
  {
    name: "Lucas Silva",
    email: "lucas.silva@example.com",
    headline: "Embedded Systems · C++ · IoT",
    bio: "Hardware + software. I build IoT devices that talk to the cloud. Looking for an IoT hackathon.",
    location: "Lisbon, PT",
    role: "Embedded Developer",
    availability: "Weekends",
    lookingFor: ["Hackathon Team", "Project Team"],
    skills: [
      { name: "C++", level: 5 },
      { name: "Python", level: 4 },
      { name: "AWS", level: 3 },
    ],
    githubUsername: "lucassilva",
  },
];

const HACKATHONS = [
  {
    name: "AI Builders Hackathon 2026",
    organizer: "HackathonHQ",
    description: "48 hours to build an AI-powered product. Bring your team and ship.",
    startDate: new Date("2026-09-15"),
    endDate: new Date("2026-09-17"),
    regDeadline: new Date("2026-09-10"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "$25,000",
    teamSize: "1-5",
    theme: "AI / Applied ML",
    technologies: "Python, TensorFlow, PyTorch, OpenAI",
    websiteUrl: "https://example.com/ai-builders",
  },
  {
    name: "Global Hack Week: Web3",
    organizer: "Major League Hacking",
    description: "A week of building decentralized apps and learning Web3.",
    startDate: new Date("2026-10-01"),
    endDate: new Date("2026-10-08"),
    regDeadline: new Date("2026-09-25"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "$10,000",
    teamSize: "1-4",
    theme: "Web3 / Blockchain",
    technologies: "Solidity, Ethereum, React",
    websiteUrl: "https://example.com/ghw-web3",
  },
  {
    name: "Hack the North",
    organizer: "University of Waterloo",
    description: "Canada's largest hackathon. 36 hours of building.",
    startDate: new Date("2026-09-20"),
    endDate: new Date("2026-09-22"),
    regDeadline: new Date("2026-09-05"),
    location: "Waterloo, CA",
    mode: "ONSITE",
    prizePool: "$50,000",
    teamSize: "1-4",
    theme: "Open Innovation",
    technologies: "Any",
    websiteUrl: "https://example.com/hack-the-north",
  },
  {
    name: "CyberSec Challenge 2026",
    organizer: "SecureLab",
    description: "Build security tools and CTF solutions in 24 hours.",
    startDate: new Date("2026-11-02"),
    endDate: new Date("2026-11-03"),
    regDeadline: new Date("2026-10-28"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "$15,000",
    teamSize: "1-3",
    theme: "Cybersecurity",
    technologies: "Go, Rust, Python, Linux",
    websiteUrl: "https://example.com/cybersec",
  },
  {
    name: "EdTech Buildathon",
    organizer: "EduLabs",
    description: "Build tools that improve learning outcomes.",
    startDate: new Date("2026-10-15"),
    endDate: new Date("2026-10-17"),
    regDeadline: new Date("2026-10-10"),
    location: "Online",
    mode: "HYBRID",
    prizePool: "$20,000",
    teamSize: "1-5",
    theme: "Education",
    technologies: "React, Node.js, AI",
    websiteUrl: "https://example.com/edtech",
  },
  {
    name: "Systems & Performance Hack",
    organizer: "CoreEng",
    description: "Build fast, reliable systems. Rust, Go, C++ welcome.",
    startDate: new Date("2026-11-20"),
    endDate: new Date("2026-11-22"),
    regDeadline: new Date("2026-11-15"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "$12,000",
    teamSize: "1-4",
    theme: "Systems / Performance",
    technologies: "Rust, Go, C++",
    websiteUrl: "https://example.com/systems-hack",
  },
  {
    name: "Mobile App Challenge",
    organizer: "AppForge",
    description: "Ship a mobile app in 48 hours. Flutter, React Native, native.",
    startDate: new Date("2026-09-28"),
    endDate: new Date("2026-09-30"),
    regDeadline: new Date("2026-09-23"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "$18,000",
    teamSize: "1-4",
    theme: "Mobile",
    technologies: "Flutter, React Native, Firebase",
    websiteUrl: "https://example.com/mobile-challenge",
  },
  {
    name: "Open Source Sprint",
    organizer: "OS Foundation",
    description: "Contribute to open source projects over a weekend.",
    startDate: new Date("2026-10-25"),
    endDate: new Date("2026-10-27"),
    regDeadline: new Date("2026-10-20"),
    location: "Online",
    mode: "ONLINE",
    prizePool: "Swag + Grants",
    teamSize: "1-6",
    theme: "Open Source",
    technologies: "Any",
    websiteUrl: "https://example.com/os-sprint",
  },
];

async function main() {
  console.log("Seeding TeamConnect demo data...");

  // Clean slate
  const tablenames = await prisma.$queryRaw<
    { name: string }[]
  >`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%'`;
  for (const { name } of tablenames) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${name}";`);
  }

  // Skills
  const skillMap = new Map<string, string>();
  for (const s of SKILLS) {
    const skill = await prisma.skill.create({ data: s });
    skillMap.set(s.name, skill.id);
  }
  console.log(`Created ${SKILLS.length} skills`);

  // Developers
  const userIds: string[] = [];
  for (const d of DEVELOPERS) {
    const hashed = await bcrypt.hash("demo1234", 10);
    const user = await prisma.user.create({
      data: {
        name: d.name,
        email: d.email,
        password: hashed,
        image: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(d.email)}`,
        profile: {
          create: {
            headline: d.headline,
            bio: d.bio,
            location: d.location,
            role: d.role,
            availability: d.availability,
            lookingFor: d.lookingFor.join(", "),
            githubUsername: d.githubUsername,
            githubUrl: d.githubUsername ? `https://github.com/${d.githubUsername}` : null,
            linkedinUrl: d.linkedin ?? null,
            portfolioUrl: d.portfolio ?? null,
            onboarded: true,
            // demo github data cache
            githubData: JSON.stringify({
              username: d.githubUsername,
              publicRepos: 12 + Math.floor(Math.random() * 40),
              followers: 50 + Math.floor(Math.random() * 500),
              following: 30 + Math.floor(Math.random() * 200),
              topLanguages: d.skills.slice(0, 3).map((s) => s.name),
              demo: true,
            }),
          },
        },
        skills: {
          create: d.skills
            .filter((s) => skillMap.has(s.name))
            .map((s) => ({ skillId: skillMap.get(s.name)!, level: s.level })),
        },
      },
    });
    userIds.push(user.id);
  }
  console.log(`Created ${DEVELOPERS.length} developers`);

  // Demo user (Alex Demo) — fully onboarded, React + TS
  const demoHashed = await bcrypt.hash("demo1234", 10);
  const demoUser = await prisma.user.create({
    data: {
      name: "Alex Demo",
      email: "demo@teamconnect.dev",
      password: demoHashed,
      image: `https://api.dicebear.com/7.x/identicon/svg?seed=alexdemo`,
      profile: {
        create: {
          headline: "Full Stack Developer looking for a hackathon team",
          bio: "React + TypeScript developer. I build polished UIs and care about the details. Looking for a hackathon team where I can own the frontend.",
          location: "Remote",
          role: "Full Stack Developer",
          availability: "Available now",
          lookingFor: "Hackathon Team, Project Team, Networking",
          githubUsername: "alexdemo",
          githubUrl: "https://github.com/alexdemo",
          onboarded: true,
          githubData: JSON.stringify({
            username: "alexdemo",
            publicRepos: 24,
            followers: 180,
            following: 95,
            topLanguages: ["TypeScript", "React", "JavaScript"],
            demo: true,
          }),
        },
      },
      skills: {
        create: [
          { skillId: skillMap.get("React")!, level: 5 },
          { skillId: skillMap.get("TypeScript")!, level: 5 },
          { skillId: skillMap.get("Next.js")!, level: 4 },
          { skillId: skillMap.get("Node.js")!, level: 3 },
        ],
      },
    },
  });
  userIds.unshift(demoUser.id);
  console.log("Created demo user: demo@teamconnect.dev / demo1234");

  // Hackathons
  const hackathonIds: string[] = [];
  for (const h of HACKATHONS) {
    const created = await prisma.hackathon.create({
      data: {
        ...h,
        technologies: h.technologies,
      },
    });
    hackathonIds.push(created.id);
  }
  console.log(`Created ${HACKATHONS.length} hackathons`);

  // Teams
  const aiHack = hackathonIds[0];
  const web3Hack = hackathonIds[1];
  const htnHack = hackathonIds[2];
  const edtechHack = hackathonIds[4];
  const mobileHack = hackathonIds[6];

  const teamSpecs = [
    {
      name: "CodeForge",
      description: "Building an AI-powered education assistant that adapts to each learner.",
      projectIdea: "Personalized AI tutor with adaptive lesson generation and progress tracking.",
      category: "AI / EdTech",
      hackathonId: aiHack,
      maxSize: 6,
      leaderIdx: 0, // Sarah Khan
      memberIdxes: [2, 9], // Maya, Aisha
      requiredSkills: ["ML Engineer", "UI/UX Designer"],
      openRoles: ["ML Engineer", "UI/UX Designer"],
      status: "RECRUITING",
    },
    {
      name: "BlockMates",
      description: "Decentralized reputation system for open-source contributors.",
      projectIdea: "On-chain reputation badges tied to merged PRs across major repos.",
      category: "Web3",
      hackathonId: web3Hack,
      maxSize: 4,
      leaderIdx: 11, // Sofia
      memberIdxes: [12], // Ethan
      requiredSkills: ["Solidity Developer", "Frontend Developer"],
      openRoles: ["Solidity Developer", "Frontend Developer"],
      status: "RECRUITING",
    },
    {
      name: "SecureShell",
      description: "CTF automation toolkit for security teams.",
      projectIdea: "Automated recon + exploit chaining framework.",
      category: "Cybersecurity",
      hackathonId: hackathonIds[3],
      maxSize: 3,
      leaderIdx: 12, // Ethan
      memberIdxes: [5], // Liam
      requiredSkills: ["Go Developer", "Security Researcher"],
      openRoles: ["Go Developer"],
      status: "RECRUITING",
    },
    {
      name: "EduFlow",
      description: "Real-time collaborative learning whiteboard.",
      projectIdea: "Multiplayer whiteboard with AI hints for students.",
      category: "EdTech",
      hackathonId: edtechHack,
      maxSize: 5,
      leaderIdx: 4, // Priya
      memberIdxes: [2, 14], // Maya, Marcus
      requiredSkills: ["Backend Developer", "Frontend Developer"],
      openRoles: ["Backend Developer"],
      status: "RECRUITING",
    },
    {
      name: "PixelPushers",
      description: "Mobile app for designers to share design snippets.",
      projectIdea: "Instagram-for-design-snippets, mobile-first.",
      category: "Mobile",
      hackathonId: mobileHack,
      maxSize: 4,
      leaderIdx: 3, // Diego
      memberIdxes: [4], // Priya
      requiredSkills: ["Backend Developer", "UI/UX Designer"],
      openRoles: ["Backend Developer"],
      status: "RECRUITING",
    },
    {
      name: "RustRunners",
      description: "High-performance log aggregation engine.",
      projectIdea: "Rust-based log pipeline handling 1M events/sec.",
      category: "Systems",
      hackathonId: hackathonIds[5],
      maxSize: 4,
      leaderIdx: 5, // Liam
      memberIdxes: [16], // Raj
      requiredSkills: ["Rust Developer", "DevOps Engineer"],
      openRoles: ["DevOps Engineer"],
      status: "RECRUITING",
    },
    {
      name: "VisionAI",
      description: "Real-time computer vision accessibility tool.",
      projectIdea: "Describe surroundings for visually impaired users via phone camera.",
      category: "AI / Accessibility",
      hackathonId: aiHack,
      maxSize: 5,
      leaderIdx: 13, // Zara
      memberIdxes: [0], // Sarah
      requiredSkills: ["Mobile Developer", "Frontend Developer"],
      openRoles: ["Mobile Developer", "Frontend Developer"],
      status: "RECRUITING",
    },
  ];

  // Note: leaderIdx/memberIdxes reference DEVELOPERS array (0-based), demo user is separate
  const teamIds: string[] = [];
  for (const t of teamSpecs) {
    const leader = await prisma.user.findUnique({
      where: { email: DEVELOPERS[t.leaderIdx].email },
    });
    if (!leader) continue;
    const team = await prisma.team.create({
      data: {
        name: t.name,
        description: t.description,
        projectIdea: t.projectIdea,
        category: t.category,
        hackathonId: t.hackathonId,
        maxSize: t.maxSize,
        leaderId: leader.id,
        requiredSkills: t.requiredSkills.join(", "),
        openRoles: t.openRoles.join(", "),
        status: t.status,
        members: {
          create: { userId: leader.id, role: "Lead" },
        },
      },
    });
    teamIds.push(team.id);
    for (const idx of t.memberIdxes) {
      const m = await prisma.user.findUnique({
        where: { email: DEVELOPERS[idx].email },
      });
      if (m) {
        await prisma.teamMember.create({
          data: { teamId: team.id, userId: m.id, role: "Member" },
        });
      }
    }
  }
  console.log(`Created ${teamIds.length} teams`);

  // Connections: demo user connected to Sarah, Maya, Marcus, Yuki, Priya
  const connectTargets = [
    "sarah.khan@example.com",
    "maya.chen@example.com",
    "marcus.johnson@example.com",
    "yuki.tanaka@example.com",
    "priya.sharma@example.com",
  ];
  for (const email of connectTargets) {
    const u = await prisma.user.findUnique({ where: { email } });
    if (u) {
      const [a, b] = [demoUser.id, u.id].sort();
      await prisma.connection.create({ data: { userAId: a, userBId: b } });
    }
  }

  // Conversations + messages between demo user and connected bot users
  const sarahUser = await prisma.user.findUnique({ where: { email: "sarah.khan@example.com" } });
  const mayaUser = await prisma.user.findUnique({ where: { email: "maya.chen@example.com" } });
  const marcusUser = await prisma.user.findUnique({ where: { email: "marcus.johnson@example.com" } });

  if (sarahUser) {
    const conv = await prisma.conversation.create({ data: {} });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: demoUser.id } });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: sarahUser.id } });
    const msgs = [
      { senderId: sarahUser.id, content: "Hey Alex! Saw you're looking for a hackathon team — we're building an AI tutor for the AI Builders Hackathon. Interested?", offset: 3600 },
      { senderId: demoUser.id, content: "That sounds awesome! I'd love to own the frontend. What stack are you using?", offset: 3500 },
      { senderId: sarahUser.id, content: "React + FastAPI backend. We have Maya on design already. You'd be a perfect fit.", offset: 3400 },
      { senderId: demoUser.id, content: "Count me in! I'll check out the hackathon details and join the team.", offset: 3300 },
      { senderId: sarahUser.id, content: "Great! I'll send you the team invite. Excited to build with you 🚀", offset: 3200 },
    ];
    for (const m of msgs) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          senderId: m.senderId,
          content: m.content,
          createdAt: new Date(Date.now() - m.offset * 1000),
        },
      });
    }
  }

  if (mayaUser) {
    const conv = await prisma.conversation.create({ data: {} });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: demoUser.id } });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: mayaUser.id } });
    const msgs = [
      { senderId: mayaUser.id, content: "Hi Alex! Loved your React component library on GitHub. The animations are so smooth!", offset: 7200 },
      { senderId: demoUser.id, content: "Thanks Maya! I saw your portfolio — your design work is incredible. The accessibility focus is spot on.", offset: 7100 },
      { senderId: mayaUser.id, content: "Thank you! We should collaborate on something. Are you joining any hackathons soon?", offset: 7000 },
      { senderId: demoUser.id, content: "Yeah, looking at the AI Builders Hackathon. Sarah invited me to join CodeForge.", offset: 6900 },
      { senderId: mayaUser.id, content: "No way, I'm on that team too! This is going to be fun 😄", offset: 6800 },
    ];
    for (const m of msgs) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          senderId: m.senderId,
          content: m.content,
          createdAt: new Date(Date.now() - m.offset * 1000),
        },
      });
    }
  }

  if (marcusUser) {
    const conv = await prisma.conversation.create({ data: {} });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: demoUser.id } });
    await prisma.conversationMember.create({ data: { conversationId: conv.id, userId: marcusUser.id } });
    const msgs = [
      { senderId: marcusUser.id, content: "Yo Alex! Just shipped ShipFast v2 — added one-click deploy to AWS. Would love your feedback on the UI.", offset: 86400 },
      { senderId: demoUser.id, content: "Just checked it out — the deploy flow is so clean. Love the loading states!", offset: 86200 },
      { senderId: marcusUser.id, content: "Appreciate it! Let me know if you want to team up for the Systems & Performance Hack.", offset: 86000 },
    ];
    for (const m of msgs) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          senderId: m.senderId,
          content: m.content,
          createdAt: new Date(Date.now() - m.offset * 1000),
        },
      });
    }
  }
  console.log("Created conversations and messages");

  // Pending connection request TO demo user from Ahmed
  const ahmed = await prisma.user.findUnique({ where: { email: "ahmed.raza@example.com" } });
  if (ahmed) {
    await prisma.connectionRequest.create({
      data: {
        requesterId: ahmed.id,
        receiverId: demoUser.id,
        status: "PENDING",
        message: "Hey! Saw your React work — would love to connect for the AI hackathon.",
      },
    });
    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        fromUserId: ahmed.id,
        type: "CONNECTION_REQUEST",
        title: "New connection request",
        body: "Ahmed Raza wants to connect.",
        link: "/notifications",
      },
    });
  }

  // Pending team join request from demo user to CodeForge
  const codeforge = await prisma.team.findFirst({ where: { name: "CodeForge" } });
  if (codeforge) {
    await prisma.teamJoinRequest.create({
      data: {
        teamId: codeforge.id,
        userId: demoUser.id,
        status: "PENDING",
        message: "I'd love to own the frontend for the AI tutor. React + TS is my sweet spot.",
      },
    });
  }

  // Team invitation to demo user from EduFlow
  const eduflow = await prisma.team.findFirst({ where: { name: "EduFlow" } });
  const priya = await prisma.user.findUnique({ where: { email: "priya.sharma@example.com" } });
  if (eduflow && priya) {
    await prisma.teamInvitation.create({
      data: {
        teamId: eduflow.id,
        inviteeId: demoUser.id,
        inviterId: priya.id,
        status: "PENDING",
        message: "We need a frontend lead for EduFlow. You'd be perfect.",
      },
    });
    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        fromUserId: priya.id,
        type: "TEAM_INVITE",
        title: "Team invitation",
        body: "EduFlow invited you to join their team.",
        link: "/notifications",
      },
    });
  }

  // Talent requests
  const noah = await prisma.user.findUnique({ where: { email: "noah.williams@example.com" } });
  if (noah) {
    await prisma.talentRequest.create({
      data: {
        title: "Need a C++ Developer for Algorithm Optimization Tool",
        description: "Building a competitive-programming training platform. Need help with the core algorithm engine.",
        role: "C++ Developer",
        requiredSkills: "C++, Algorithms",
        type: "VOLUNTEER",
        location: "REMOTE",
        commitment: "Weekends, ~8hrs/week",
        creatorId: noah.id,
        status: "OPEN",
      },
    });
  }
  const sofia = await prisma.user.findUnique({ where: { email: "sofia.rossi@example.com" } });
  if (sofia) {
    await prisma.talentRequest.create({
      data: {
        title: "Frontend Developer for Web3 Dashboard (Paid)",
        description: "Need a React dev to build a polished dashboard for our dApp. Paid gig.",
        role: "Frontend Developer",
        requiredSkills: "React, TypeScript",
        type: "PAID",
        location: "REMOTE",
        commitment: "10hrs/week for 4 weeks",
        creatorId: sofia.id,
        status: "OPEN",
      },
    });
  }
  const olivia = await prisma.user.findUnique({ where: { email: "olivia.muller@example.com" } });
  if (olivia) {
    await prisma.talentRequest.create({
      data: {
        title: "DevOps volunteer for open-source infra project",
        description: "Help us set up CI/CD and observability for an OSS developer-tool project.",
        role: "DevOps Engineer",
        requiredSkills: "Docker, Kubernetes, AWS",
        type: "VOLUNTEER",
        location: "REMOTE",
        commitment: "Flexible",
        creatorId: olivia.id,
        status: "OPEN",
      },
    });
  }
  // More talent requests from new bot users
  const hassan = await prisma.user.findUnique({ where: { email: "hassan.khan@example.com" } });
  if (hassan) {
    await prisma.talentRequest.create({
      data: {
        title: "Solidity Developer for DeFi Protocol",
        description: "Building a decentralized lending protocol. Need a Solidity dev for smart contract development. Paid.",
        role: "Blockchain Developer",
        requiredSkills: "Solidity, JavaScript",
        type: "PAID",
        location: "REMOTE",
        commitment: "15hrs/week for 6 weeks",
        creatorId: hassan.id,
        status: "OPEN",
      },
    });
  }
  const kavya = await prisma.user.findUnique({ where: { email: "kavya.reddy@example.com" } });
  if (kavya) {
    await prisma.talentRequest.create({
      data: {
        title: "3D Designer for AR Experience",
        description: "Need a 3D designer to create assets for a web-based AR experience. Blender or Maya.",
        role: "3D Designer",
        requiredSkills: "UI/UX, Figma",
        type: "VOLUNTEER",
        location: "REMOTE",
        commitment: "Flexible, ~5hrs/week",
        creatorId: kavya.id,
        status: "OPEN",
      },
    });
  }
  const grace = await prisma.user.findUnique({ where: { email: "grace.liu@example.com" } });
  if (grace) {
    await prisma.talentRequest.create({
      data: {
        title: "Backend Developer for Data Platform (Paid)",
        description: "Building a real-time data analytics platform. Need a backend dev with Python + PostgreSQL experience.",
        role: "Backend Developer",
        requiredSkills: "Python, PostgreSQL",
        type: "PAID",
        location: "REMOTE",
        commitment: "20hrs/week for 8 weeks",
        creatorId: grace.id,
        status: "OPEN",
      },
    });
  }
  console.log("Created talent requests");

  // Projects
  const sarah = await prisma.user.findUnique({ where: { email: "sarah.khan@example.com" } });
  if (sarah) {
    const p = await prisma.project.create({
      data: {
        name: "StudyBuddy AI",
        description: "AI study companion that generates quizzes from your notes.",
        technologies: "Python, TensorFlow, React, FastAPI",
        githubUrl: "https://github.com/sarahkhan/studybuddy",
        demoUrl: "https://studybuddy.example.com",
        category: "AI / EdTech",
        hackathonId: aiHack,
        ownerId: sarah.id,
        members: { create: { userId: sarah.id } },
      },
    });
  }
  const marcus = await prisma.user.findUnique({ where: { email: "marcus.johnson@example.com" } });
  if (marcus) {
    await prisma.project.create({
      data: {
        name: "ShipFast",
        description: "Boilerplate that gets hackathon teams from 0 to deploy in 10 minutes.",
        technologies: "Next.js, TypeScript, AWS, PostgreSQL",
        githubUrl: "https://github.com/marcusjohnson/shipfast",
        category: "Developer Tools",
        ownerId: marcus.id,
        members: { create: { userId: marcus.id } },
      },
    });
  }

  // Community posts
  const posts = [
    { author: sarah, type: "WIN", content: "Won 2nd place at the AI Builders Hackathon with StudyBuddy AI! 🎉 So proud of the team. Building the adaptive quiz engine in 36 hours was wild." },
    { author: marcus, type: "PROJECT", content: "Just shipped ShipFast — a Next.js + AWS boilerplate that gets hackathon teams deployed in under 10 minutes. Open source, would love feedback." },
    { author: await prisma.user.findUnique({ where: { email: "maya.chen@example.com" } }), type: "MILESTONE", content: "Hit 1k stars on my React component library. Thank you to everyone who contributed!" },
    { author: await prisma.user.findUnique({ where: { email: "priya.sharma@example.com" } }), type: "RECRUITING", content: "EduFlow is looking for a backend developer for the EdTech Buildathon. We have a designer and a frontend lead. DM me!" },
    { author: await prisma.user.findUnique({ where: { email: "carlos.mendez@example.com" } }), type: "ACHIEVEMENT", content: "ICPC regional finalist this year! Looking for an algorithms-heavy hackathon team — hit me up." },
    { author: await prisma.user.findUnique({ where: { email: "aisha.bello@example.com" } }), type: "PROJECT", content: "Published my first NLP paper on lightweight transformer fine-tuning. Code is open source." },
    { author: await prisma.user.findUnique({ where: { email: "liam.obrien@example.com" } }), type: "UPDATE", content: "Released v2 of my Rust log aggregator — now 3x faster. Benchmarks in the repo." },
    { author: await prisma.user.findUnique({ where: { email: "yuki.tanaka@example.com" } }), type: "MILESTONE", content: "Shipped my 10th production Next.js app this year. Full-stack is the way." },
    { author: await prisma.user.findUnique({ where: { email: "ethan.park@example.com" } }), type: "ACHIEVEMENT", content: "Top 50 globally in this month's CTF. Looking for a cybersecurity hackathon team." },
    { author: await prisma.user.findUnique({ where: { email: "sofia.rossi@example.com" } }), type: "RECRUITING", content: "Hiring a frontend dev for a paid Web3 dashboard gig. React + TypeScript. Remote." },
    { author: await prisma.user.findUnique({ where: { email: "diego.santos@example.com" } }), type: "PROJECT", content: "My Flutter app just crossed 50k downloads. Built it solo in 3 months." },
    { author: await prisma.user.findUnique({ where: { email: "olivia.muller@example.com" } }), type: "UPDATE", content: "Migrated our entire infra to Kubernetes. 40% cost reduction. Blog post coming." },
    { author: await prisma.user.findUnique({ where: { email: "zara.ali@example.com" } }), type: "PROJECT", content: "Open-sourced my real-time object detection model. Runs at 60fps on mobile." },
    { author: await prisma.user.findUnique({ where: { email: "raj.patel@example.com" } }), type: "MILESTONE", content: "My distributed queue library hit v1.0. Used in production by 3 startups now." },
    { author: await prisma.user.findUnique({ where: { email: "emma.schmidt@example.com" } }), type: "UPDATE", content: "First hackathon coming up next month! Nervous but excited. Any tips for a first-timer?" },
    { author: await prisma.user.findUnique({ where: { email: "lena.volkov@example.com" } }), type: "PROJECT", content: "Published my accessible React component library. WCAG 2.1 AA compliant out of the box." },
    { author: await prisma.user.findUnique({ where: { email: "felix.anderson@example.com" } }), type: "PROJECT", content: "Just launched my third browser game — a multiplayer racing game built with WebGL. 500 concurrent players on launch day!" },
    { author: await prisma.user.findUnique({ where: { email: "grace.liu@example.com" } }), type: "MILESTONE", content: "My data visualization dashboard got featured in a major tech blog. Open source and free to use." },
    { author: await prisma.user.findUnique({ where: { email: "hassan.khan@example.com" } }), type: "RECRUITING", content: "Looking for a frontend dev for a Web3 hackathon team. Solidity + React. Paid opportunity after the hackathon." },
    { author: await prisma.user.findUnique({ where: { email: "isla.murphy@example.com" } }), type: "UPDATE", content: "Mentoring 3 hackathon teams this season. Love seeing first-time builders ship their first product. DM me if you need a mentor!" },
    { author: await prisma.user.findUnique({ where: { email: "jamal.wright@example.com" } }), type: "PROJECT", content: "Open-sourced my serverless deployment toolkit. Zero-config AWS Lambda + API Gateway. 2k GitHub stars in a week." },
    { author: await prisma.user.findUnique({ where: { email: "kavya.reddy@example.com" } }), type: "ACHIEVEMENT", content: "Won 'Best AR Experience' at the XR Hackathon! Built a web-based AR shopping try-on in 24 hours." },
    { author: await prisma.user.findUnique({ where: { email: "lucas.silva@example.com" } }), type: "PROJECT", content: "Shipped my IoT weather station — solar powered, sends data to AWS every 60 seconds. Open source hardware + software." },
  ];
  for (const p of posts) {
    if (p.author) {
      await prisma.post.create({
        data: {
          authorId: p.author.id,
          content: p.content,
          type: p.type as any,
        },
      });
    }
  }
  console.log("Created community posts");

  // Some likes and comments
  const allPosts = await prisma.post.findMany();
  const allUsers = await prisma.user.findMany();
  for (let i = 0; i < Math.min(20, allPosts.length); i++) {
    const post = allPosts[i];
    const liker = allUsers[(i + 3) % allUsers.length];
    if (liker.id !== post.authorId) {
      await prisma.like.upsert({
        where: { postId_userId: { postId: post.id, userId: liker.id } },
        update: {},
        create: { postId: post.id, userId: liker.id },
      });
    }
  }
  const commenter = allUsers[2];
  if (commenter && allPosts[0]) {
    await prisma.comment.create({
      data: {
        postId: allPosts[0].id,
        authorId: commenter.id,
        content: "Congrats! The adaptive quiz engine sounds amazing.",
      },
    });
  }

  // Saved hackathon for demo user
  await prisma.savedHackathon.create({
    data: { userId: demoUser.id, hackathonId: aiHack },
  });

  // Achievements
  if (sarah) {
    await prisma.achievement.create({
      data: {
        userId: sarah.id,
        title: "2nd Place — AI Builders Hackathon",
        description: "Built StudyBuddy AI in 36 hours.",
        date: "2025-11-01",
      },
    });
  }
  if (marcus) {
    await prisma.achievement.create({
      data: {
        userId: marcus.id,
        title: "4x Hackathon Winner",
        description: "Won 4 hackathons across 2024-2025.",
        date: "2025-12-01",
      },
    });
  }

  console.log("Seed complete!");
  console.log("Demo login: demo@teamconnect.dev / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
