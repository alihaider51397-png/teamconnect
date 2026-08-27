# TeamConnect

> Find the right people for what you're building.

TeamConnect is a full-stack networking and matchmaking platform for developers. Discover teammates, form teams, find hackathons, recruit talent, and share your wins — all in one place.

## Core Loop

**Create Profile → Discover → Match → Connect → Form Team → Find Hackathon → Build Project → Share Achievement**

## Features

- **Smart Discovery** — Swipe deck + filterable grid of developers ranked by skill overlap, shared interests, and availability.
- **Connections** — Send/accept connection requests; only connections can message each other.
- **Teams** — Create a team, define open roles and required skills, recruit via join requests or direct invitations.
- **Hackathons Directory** — Browse upcoming hackathons, save them, and find teams forming for each event.
- **Talent Requests** — Post open roles (paid/volunteer) and accept applications from the community.
- **Community Feed** — Share updates, projects, wins, and milestones. Like and comment on posts.
- **Messaging** — Real-time-style chat with your connections.
- **Notifications** — Connection requests, team invites, applications, likes, comments, and messages.
- **Rich Profiles** — Skills, experience, projects, achievements, GitHub stats, and looking-for tags.
- **Personalized Dashboard** — Recommended developers, teams, and hackathons based on your profile.
- **Dark / Light Theme** — Persisted via localStorage.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom design system |
| UI Primitives | shadcn-style components (Radix UI, Lucide icons) |
| Animation | Framer Motion |
| Database | PostgreSQL via Prisma ORM (SQLite for local demo) |
| Auth | NextAuth / Auth.js (GitHub + Google OAuth + demo credentials) |
| State | Zustand, React Context |
| Forms | React Hook Form + Zod |

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone <repo-url> teamconnect
cd teamconnect

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Environment Variables

Edit `.env` and set at minimum:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="generate-a-random-string"
NEXTAUTH_URL="http://localhost:3000"
DEMO_LOGIN_ENABLED="true"
```

Optional (for OAuth providers):

```env
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

> The demo credentials login works without any OAuth setup.

### Database Setup

```bash
# Create the SQLite database and run migrations
npx prisma migrate dev --name init

# Seed demo data (12 developers, hackathons, teams, posts, skills)
npx prisma db seed
```

### Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Login

A demo account is pre-seeded and ready to use:

- **Email:** `demo@teamconnect.dev`
- **Password:** `demo1234`

Or use the one-click **"Try Demo Account"** button on the sign-in page.

The seed script also creates 12 additional developer profiles with skills, projects, and achievements so you can immediately test discovery, connections, and matching.

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/          # Authenticated app routes
│   │   ├── dashboard/        # Personalized recommendations
│   │   ├── discover/         # Swipe deck + filterable discovery
│   │   ├── teams/            # Teams list + detail + create
│   │   ├── hackathons/       # Hackathon directory + detail
│   │   ├── talent/           # Talent requests + applications
│   │   ├── community/        # Feed + posts + comments
│   │   ├── messages/         # 1:1 conversations
│   │   ├── notifications/    # Notification center
│   │   ├── profile/          # User profiles
│   │   └── settings/         # Edit profile + preferences
│   ├── api/                  # API route handlers
│   │   ├── auth/             # NextAuth routes
│   │   ├── connections/      # Connection requests
│   │   ├── conversations/    # Messaging
│   │   ├── messages/         # Messages
│   │   ├── teams/            # Teams + join + invite
│   │   ├── talent/           # Talent requests + applications
│   │   ├── hackathons/       # Save/unsave hackathons
│   │   ├── posts/            # Community posts
│   │   ├── comments/         # Post comments
│   │   ├── likes/            # Post likes
│   │   ├── notifications/    # Notification management
│   │   ├── profile/          # Profile updates
│   │   └── skills/           # Skills directory
│   ├── signin/               # Sign-in page
│   ├── onboarding/           # Multi-step onboarding
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Landing page
├── components/
│   ├── ui/                   # Reusable UI primitives
│   ├── layout/               # App shell, navbar, logo
│   ├── discovery/            # Swipe deck, developer card, filters
│   ├── teams/                # Create team dialog, team detail
│   ├── talent/               # Create talent dialog
│   ├── community/            # Feed client
│   ├── messaging/            # Messages client
│   ├── notifications/        # Notifications client
│   ├── profiles/             # Profile client
│   ├── settings/             # Settings client
│   ├── marketing/            # Landing page components
│   └── providers.tsx         # Client-side providers
├── lib/
│   ├── db.ts                 # Prisma client
│   ├── auth.ts               # NextAuth config
│   ├── session.ts            # Server-side session helper
│   ├── matching/             # Matching algorithm
│   ├── recommendations.ts    # Recommendation engine
│   ├── validation.ts         # Zod schemas
│   └── utils.ts              # Utilities
├── types/
│   └── next-auth.d.ts        # NextAuth type augmentation
└── middleware.ts             # Route protection
prisma/
├── schema.prisma             # Database schema
└── seed.ts                   # Seed script
```

## Matching Algorithm

The discovery engine scores developers using:

1. **Skill overlap** — weighted by proficiency level
2. **Shared interests** — hackathon themes, technologies
3. **Complementary roles** — frontend ↔ backend pairing
4. **Availability match** — both available for the same time commitment
5. **Location proximity** — bonus for same timezone/region

Scores are normalized 0–100 and developers are sorted descending.

## API Overview

All API routes are under `/api/` and require authentication (session cookie) unless noted.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/*` | GET/POST | NextAuth (signin, callback, session) |
| `/api/skills` | GET | List all skills (public) |
| `/api/profile` | GET/PUT | Get/update own profile |
| `/api/connections` | GET/POST | List/send connection requests |
| `/api/connections/request` | PATCH | Accept/decline a request |
| `/api/teams` | GET/POST | List/create teams |
| `/api/teams/join` | POST | Request to join a team |
| `/api/teams/join/request` | PATCH | Accept/decline join request |
| `/api/teams/invite` | POST/PATCH | Invite / accept-decline invite |
| `/api/hackathons/save` | POST/DELETE | Save/unsave a hackathon |
| `/api/talent` | GET/POST | List/create talent requests |
| `/api/talent/apply` | POST/PATCH | Apply / accept-decline application |
| `/api/posts` | GET/POST | List/create community posts |
| `/api/comments` | POST | Create a comment |
| `/api/likes` | POST | Toggle like on a post |
| `/api/conversations` | GET/POST | List/start conversations |
| `/api/messages` | GET/POST | Get/send messages |
| `/api/notifications` | POST/PATCH | Mark notifications as read |

## Scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run start      # Start production server
npm run lint       # Run ESLint
npx prisma studio  # Visual database browser
npx prisma db seed # Seed demo data
```

## Production Notes

- Swap SQLite for PostgreSQL: update `DATABASE_URL` and `prisma/schema.prisma` provider
- Set a strong `AUTH_SECRET`
- Configure GitHub/Google OAuth credentials
- Set `DEMO_LOGIN_ENABLED="false"` to disable the demo credentials fallback
- Consider adding rate limiting, email verification, and real-time messaging (WebSockets)

## License

MIT
