import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  headline: z.string().max(120).optional().or(z.literal("")),
  bio: z.string().max(1000).optional().or(z.literal("")),
  location: z.string().max(120).optional().or(z.literal("")),
  role: z.string().max(80).optional().or(z.literal("")),
  availability: z.string().max(60).optional().or(z.literal("")),
  lookingFor: z.array(z.string()).default([]),
  githubUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  linkedinUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  portfolioUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  githubUsername: z.string().max(80).optional().or(z.literal("")),
  skills: z.array(z.string()).default([]),
  interests: z.array(z.string()).default([]),
});

export const onboardingSchema = profileSchema;

export const teamSchema = z.object({
  name: z.string().min(2, "Team name must be at least 2 characters").max(80),
  description: z.string().max(2000).optional().or(z.literal("")),
  projectIdea: z.string().max(2000).optional().or(z.literal("")),
  category: z.string().max(80).optional().or(z.literal("")),
  hackathonId: z.string().optional().or(z.literal("")),
  maxSize: z.coerce.number().int().min(2).max(20),
  requiredSkills: z.array(z.string()).default([]),
  openRoles: z.array(z.string()).default([]),
});

export const teamJoinRequestSchema = z.object({
  teamId: z.string().min(1),
  message: z.string().max(500).optional().or(z.literal("")),
});

export const connectionRequestSchema = z.object({
  receiverId: z.string().min(1),
  message: z.string().max(500).optional().or(z.literal("")),
});

export const talentRequestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().max(2000).optional().or(z.literal("")),
  role: z.string().max(80).optional().or(z.literal("")),
  requiredSkills: z.array(z.string()).default([]),
  type: z.enum(["PAID", "VOLUNTEER"]).default("VOLUNTEER"),
  location: z.enum(["REMOTE", "ONSITE", "HYBRID"]).default("REMOTE"),
  commitment: z.string().max(120).optional().or(z.literal("")),
  hackathonId: z.string().optional().or(z.literal("")),
});

export const talentApplicationSchema = z.object({
  talentRequestId: z.string().min(1),
  message: z.string().max(500).optional().or(z.literal("")),
});

export const postSchema = z.object({
  content: z.string().min(1, "Post cannot be empty").max(2000),
  type: z.enum([
    "ACHIEVEMENT",
    "PROJECT",
    "WIN",
    "MILESTONE",
    "RECRUITING",
    "UPDATE",
  ]).default("UPDATE"),
  projectId: z.string().optional().or(z.literal("")),
  hackathonId: z.string().optional().or(z.literal("")),
});

export const commentSchema = z.object({
  postId: z.string().min(1),
  content: z.string().min(1, "Comment cannot be empty").max(1000),
});

export const messageSchema = z.object({
  conversationId: z.string().min(1),
  content: z.string().min(1, "Message cannot be empty").max(2000),
});

export const projectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters").max(120),
  description: z.string().max(2000).optional().or(z.literal("")),
  technologies: z.array(z.string()).default([]),
  githubUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  demoUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  category: z.string().max(80).optional().or(z.literal("")),
  hackathonId: z.string().optional().or(z.literal("")),
});

export const hackathonSchema = z.object({
  name: z.string().min(2).max(160),
  organizer: z.string().max(160).optional().or(z.literal("")),
  description: z.string().max(4000).optional().or(z.literal("")),
  startDate: z.string().min(1),
  endDate: z.string().optional().or(z.literal("")),
  regDeadline: z.string().optional().or(z.literal("")),
  location: z.string().max(160).optional().or(z.literal("")),
  mode: z.enum(["ONLINE", "ONSITE", "HYBRID"]).default("ONLINE"),
  prizePool: z.string().max(80).optional().or(z.literal("")),
  teamSize: z.string().max(40).optional().or(z.literal("")),
  theme: z.string().max(120).optional().or(z.literal("")),
  technologies: z.array(z.string()).default([]),
  websiteUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type TeamInput = z.infer<typeof teamSchema>;
export type TalentRequestInput = z.infer<typeof talentRequestSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type HackathonInput = z.infer<typeof hackathonSchema>;
