# SkillPath

SkillPath is a modern full-stack career skill tracking platform built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB, Mongoose, Auth.js/NextAuth Google OAuth, and Framer Motion.

## Features

- Google OAuth sign-in with Auth.js / NextAuth v5
- User-scoped progress tracking for learning resources, notes, projects, evidence links, statuses, and completion dates
- Career path explorer with expandable paths, layers, and technology bubbles
- Dashboard with completed skills, percentage completion, recently updated skills, and per-career progress visualization
- Validated JSON upload page for creating/updating career paths
- MongoDB/Mongoose models for users, career paths, and progress
- Responsive glassmorphism UI with dark mode and animations
- Render-ready deployment configuration

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Google OAuth setup

Create a Google OAuth Client ID in Google Cloud Console and add these redirect URIs:

```text
http://localhost:3000/api/auth/callback/google
https://YOUR_RENDER_DOMAIN.onrender.com/api/auth/callback/google
```

Then set:

```env
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
AUTH_SECRET=...
AUTH_URL=http://localhost:3000
```

Generate a local secret with:

```bash
openssl rand -base64 32
```

## MongoDB setup

Create a database named `skillpath` in MongoDB Atlas or your MongoDB instance and set `MONGODB_URI`.

## Seed starter career paths

The app ships with starter paths in `data/sample-career-paths.json`.

```bash
npm run seed
```

You can also sign in and upload the same file from `/admin/upload`.

## Upload authorization

By default, any signed-in user can upload validated career path JSON because the project brief requested uploads for users/admins.

For stricter production use:

```env
REQUIRE_ADMIN_UPLOAD=true
ADMIN_EMAILS=you@example.com,teammate@example.com
```

Users with emails listed in `ADMIN_EMAILS` are promoted to `admin` the next time they sign in.

## JSON upload shape

Single career path:

```json
{
  "name": "Cyber Security",
  "description": "Security learning path from reconnaissance to persistence.",
  "layers": [
    {
      "name": "Reconnaissance",
      "technologies": ["Nmap", "Shodan", "WHOIS"]
    }
  ]
}
```

Bulk upload is also supported with an array of the same objects.

## API routes

- `GET /api/career-paths` - fetch all career paths
- `POST /api/admin/career-paths/upload` - upload one or many validated career paths
- `GET /api/progress` - fetch current user's progress
- `GET /api/progress?careerPathId=...` - fetch current user's progress for one path
- `POST /api/progress` - create/update current user's technology progress
- `PATCH /api/progress/:id` - update current user's progress entry
- `DELETE /api/progress/:id` - delete current user's progress entry
- `GET|POST /api/auth/*` - Auth.js routes

## Deploy on Render

Use the included `render.yaml` or create a Render Web Service manually.

Recommended values:

```text
Build command: npm install && npm run build
Start command: npm start
Node version: 22.11.0 or newer
```

Set `MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_TRUST_HOST`, `ADMIN_EMAILS`, and `REQUIRE_ADMIN_UPLOAD` in Render.

## Project structure

```text
app/                  App Router pages and route handlers
components/           Reusable server/client UI components
models/               Mongoose schemas and models
lib/                  DB, auth actions, serializers, validation, stats
app/api/              API route handlers
api/                  Shared API route constants
types/                Shared TypeScript types and Auth.js augmentation
data/                 Sample career path JSON
scripts/              Seed script
```
