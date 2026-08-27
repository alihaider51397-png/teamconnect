import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

const demoEnabled = process.env.DEMO_LOGIN_ENABLED === "true";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/signin",
  },
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
    // Demo / development-only credentials login.
    // Only enabled when DEMO_LOGIN_ENABLED=true. Never weakens OAuth.
    ...(demoEnabled
      ? [
          CredentialsProvider({
            id: "demo",
            name: "Demo Login",
            credentials: {
              email: {
                label: "Email",
                type: "email",
                placeholder: "you@example.com",
              },
              password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
              if (!credentials?.email) return null;
              const email = credentials.email.toLowerCase().trim();
              // Find or create a demo user
              let user = await prisma.user.findUnique({
                where: { email },
                include: { profile: true },
              });
              if (!user) {
                // For the special "demo" account, create a fully-onboarded demo user
                const isDemoAccount = email === "demo@teamconnect.dev";
                const hashed = await bcrypt.hash(
                  credentials.password || "demo1234",
                  10
                );
                user = await prisma.user.create({
                  data: {
                    email,
                    name: isDemoAccount ? "Alex Demo" : email.split("@")[0],
                    password: hashed,
                    profile: isDemoAccount
                      ? {
                          create: {
                            headline: "Full Stack Developer looking for a hackathon team",
                            bio: "Demo account — React + TypeScript developer exploring TeamConnect.",
                            location: "Remote",
                            role: "Full Stack Developer",
                            availability: "Available now",
                            lookingFor: "Hackathon Team, Project Team, Networking",
                            githubUrl: "https://github.com",
                            onboarded: true,
                          },
                        }
                      : undefined,
                  },
                  include: { profile: true },
                });
                if (isDemoAccount) {
                  // attach demo skills
                  const react = await prisma.skill.findFirst({ where: { name: "React" } });
                  const ts = await prisma.skill.findFirst({ where: { name: "TypeScript" } });
                  const next = await prisma.skill.findFirst({ where: { name: "Next.js" } });
                  if (react) await prisma.userSkill.create({ data: { userId: user.id, skillId: react.id, level: 4 } });
                  if (ts) await prisma.userSkill.create({ data: { userId: user.id, skillId: ts.id, level: 4 } });
                  if (next) await prisma.userSkill.create({ data: { userId: user.id, skillId: next.id, level: 3 } });
                }
              } else if (user.password) {
                const valid = await bcrypt.compare(
                  credentials.password || "",
                  user.password
                );
                if (!valid) return null;
              }
              if (!user) return null;
              return {
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
              };
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      // Pull GitHub username from OAuth profile for enrichment
      if (account?.provider === "github" && (account as any).username) {
        token.githubUsername = (account as any).username as string;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).githubUsername = token.githubUsername;
      }
      return session;
    },
    async signIn({ user, account }) {
      // On GitHub sign-in, persist the github username onto the profile
      if (account?.provider === "github" && user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        if (dbUser) {
          await prisma.profile.upsert({
            where: { userId: dbUser.id },
            update: { githubUsername: (account as any).username ?? undefined },
            create: { userId: dbUser.id, githubUsername: (account as any).username ?? undefined },
          });
        }
      }
      return true;
    },
  },
  events: {
    async createUser({ user }) {
      // ensure a profile row exists
      await prisma.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id },
      });
    },
  },
};

// Helper to get the current user id from a session token
export async function getCurrentUserId(session: any): Promise<string | null> {
  return session?.user?.id ?? null;
}
