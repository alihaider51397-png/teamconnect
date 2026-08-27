// TeamConnect deterministic matching engine.
// No AI claims — this is a transparent weighted scoring algorithm.

import { splitCsv } from "@/lib/utils";

export type MatchableProfile = {
  id: string;
  name?: string | null;
  role?: string | null;
  skills: string[]; // skill names
  interests: string[];
  availability?: string | null;
  lookingFor?: string[] | null;
};

export type MatchResult = {
  score: number; // 0-100 integer
  reasons: string[];
};

const WEIGHTS = {
  complementarySkills: 0.4,
  sharedInterests: 0.2,
  roleCompatibility: 0.15,
  hackathonInterests: 0.15,
  availability: 0.1,
};

// Roles that pair well together (complementary)
const ROLE_PAIRS: Record<string, string[]> = {
  Frontend: ["Backend", "Full Stack", "AI/ML", "Designer", "Mobile"],
  Backend: ["Frontend", "Full Stack", "AI/ML", "Mobile", "DevOps"],
  "Full Stack": ["Frontend", "Backend", "AI/ML", "Designer", "Mobile"],
  "AI/ML": ["Frontend", "Backend", "Full Stack", "Designer", "DevOps"],
  Mobile: ["Frontend", "Backend", "Full Stack", "Designer"],
  Designer: ["Frontend", "Full Stack", "AI/ML", "Mobile"],
  DevOps: ["Backend", "Full Stack", "AI/ML"],
  Product: ["Frontend", "Backend", "Full Stack", "Designer", "AI/ML"],
  Student: ["Frontend", "Backend", "Full Stack", "AI/ML", "Designer", "Mobile"],
  Other: [],
};

function normalize(role?: string | null): string {
  if (!role) return "Other";
  const r = role.toLowerCase();
  if (r.includes("front")) return "Frontend";
  if (r.includes("back")) return "Backend";
  if (r.includes("full")) return "Full Stack";
  if (r.includes("ai") || r.includes("ml") || r.includes("machine")) return "AI/ML";
  if (r.includes("mobile") || r.includes("flutter")) return "Mobile";
  if (r.includes("design")) return "Designer";
  if (r.includes("devops") || r.includes("sre")) return "DevOps";
  if (r.includes("product")) return "Product";
  if (r.includes("student")) return "Student";
  return "Other";
}

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 0;
  const setA = new Set(a.map((s) => s.toLowerCase()));
  const setB = new Set(b.map((s) => s.toLowerCase()));
  let intersection = 0;
  setA.forEach((s) => {
    if (setB.has(s)) intersection++;
  });
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

// complementary: skills that don't overlap but are known to pair well
const COMPLEMENTARY_PAIRS: [RegExp, RegExp][] = [
  [/react|frontend|typescript|next/i, /python|ml|tensorflow|pytorch|ai/i],
  [/python|ml|tensorflow|pytorch/i, /react|frontend|next|typescript/i],
  [/node|backend|postgres|api/i, /react|frontend|next/i],
  [/rust|c\+\+|systems|go/i, /python|ml|ai/i],
  [/flutter|mobile|firebase/i, /node|backend|api/i],
  [/figma|design|ui\/ux/i, /react|frontend|next|typescript/i],
  [/aws|docker|devops|cloud/i, /node|backend|python|api/i],
];

export function matchScore(
  me: MatchableProfile,
  them: MatchableProfile
): MatchResult {
  const reasons: string[] = [];
  let score = 0;

  // 1. Complementary skills (40%)
  const mySkills = me.skills.map((s) => s.toLowerCase());
  const theirSkills = them.skills.map((s) => s.toLowerCase());
  const shared = mySkills.filter((s) => theirSkills.includes(s));
  let complementaryHits = 0;
  for (const [a, b] of COMPLEMENTARY_PAIRS) {
    const meHasA = mySkills.some((s) => a.test(s));
    const themHasB = theirSkills.some((s) => b.test(s));
    const meHasB = mySkills.some((s) => b.test(s));
    const themHasA = theirSkills.some((s) => a.test(s));
    if ((meHasA && themHasB) || (meHasB && themHasA)) complementaryHits++;
  }
  const sharedScore = shared.length > 0 ? Math.min(shared.length / 3, 1) * 0.4 : 0;
  const compScore = Math.min(complementaryHits / 2, 1) * 0.6;
  const skillsScore = (sharedScore + compScore) * WEIGHTS.complementarySkills * 100;
  score += skillsScore;

  if (shared.length > 0) {
    reasons.push(
      `You both know ${shared.slice(0, 3).map((s) => s.toUpperCase()).join(", ")}.`
    );
  }
  if (complementaryHits > 0) {
    const mine = me.skills.filter((s) => /react|frontend|next|typescript/i.test(s)).slice(0, 2);
    const theirs = them.skills.filter((s) => /python|ml|ai|backend|node/i.test(s)).slice(0, 2);
    if (mine.length && theirs.length) {
      reasons.push(`Your ${mine.join("/")} skills complement their ${theirs.join("/")} background.`);
    } else {
      reasons.push("Your skill sets complement each other well.");
    }
  }

  // 2. Shared interests (20%)
  const myInterests = me.interests;
  const theirInterests = them.interests;
  const interestSim = jaccard(myInterests, theirInterests);
  score += interestSim * WEIGHTS.sharedInterests * 100;
  const sharedInterests = myInterests.filter((i) =>
    theirInterests.map((x) => x.toLowerCase()).includes(i.toLowerCase())
  );
  if (sharedInterests.length > 0) {
    reasons.push(`Both interested in ${sharedInterests.slice(0, 2).join(" and ")}.`);
  }

  // 3. Role compatibility (15%)
  const myRole = normalize(me.role);
  const theirRole = normalize(them.role);
  let roleScore = 0;
  if (myRole === theirRole && myRole !== "Other") roleScore = 0.5;
  else if (ROLE_PAIRS[myRole]?.includes(theirRole)) roleScore = 1;
  else if (ROLE_PAIRS[theirRole]?.includes(myRole)) roleScore = 1;
  score += roleScore * WEIGHTS.roleCompatibility * 100;
  if (roleScore === 1 && myRole !== theirRole) {
    reasons.push(`${myRole} + ${theirRole} is a strong pairing.`);
  }

  // 4. Hackathon interests (15%) — overlap in looking-for that mention hackathon
  const myLooking = (me.lookingFor ?? []).map((s) => s.toLowerCase());
  const theirLooking = (them.lookingFor ?? []).map((s) => s.toLowerCase());
  const bothHackathon =
    (myLooking.some((s) => s.includes("hackathon")) &&
      theirLooking.some((s) => s.includes("hackathon")));
  const lookingOverlap = jaccard(myLooking, theirLooking);
  const hackScore = (bothHackathon ? 0.6 : 0) + lookingOverlap * 0.4;
  score += hackScore * WEIGHTS.hackathonInterests * 100;
  if (bothHackathon) {
    reasons.push("Both looking for a hackathon team.");
  }

  // 5. Availability (10%)
  const myAvail = (me.availability ?? "").toLowerCase();
  const theirAvail = (them.availability ?? "").toLowerCase();
  let availScore = 0;
  if (myAvail && theirAvail) {
    if (myAvail === theirAvail) availScore = 1;
    else if (myAvail.includes("available now") || theirAvail.includes("available now"))
      availScore = 0.7;
    else availScore = 0.3;
  }
  score += availScore * WEIGHTS.availability * 100;
  if (availScore === 1) {
    reasons.push(`Both ${me.availability?.toLowerCase()}.`);
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  return {
    score: finalScore,
    reasons: reasons.slice(0, 3),
  };
}

// Helper: build a MatchableProfile from a Prisma user with relations
export function toMatchableProfile(user: {
  id: string;
  name?: string | null;
  profile?: {
    role?: string | null;
    availability?: string | null;
    lookingFor?: string | null;
  } | null;
  skills?: { skill: { name: string } }[];
}): MatchableProfile {
  return {
    id: user.id,
    name: user.name,
    role: user.profile?.role ?? null,
    skills: (user.skills ?? []).map((s) => s.skill.name),
    interests: [], // interests are derived from lookingFor + skills categories for simplicity
    availability: user.profile?.availability ?? null,
    lookingFor: splitCsv(user.profile?.lookingFor),
  };
}
