# Server

Node.js/TypeScript backend for the cybersecurity awareness platform. Provides REST APIs for user authentication, quiz management, blog posts, organization management, real-time chat, Stripe payments, and a browser extension integration.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL (Neon serverless) via Drizzle ORM
- **Authentication:** JWT + Passport.js (Google OAuth 2.0)
- **Real-time:** Socket.io (chat DMs & org broadcasts)
- **Payments:** Stripe (subscription plans)
- **AI:** OpenAI API (chat/knowledge base)
- **Email:** Nodemailer + Resend
- **Validation:** Zod

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- [npm](https://www.npmjs.com/) (bundled with Node.js)
- PostgreSQL database (Neon serverless recommended)
- Stripe account (for payment features)
- Google OAuth credentials (for Google sign-in)
- OpenAI API key (for AI features)

## Setup

### 1. Install dependencies

```sh
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3001
DATABASE_URL=postgres://user:password@host/dbname
JWT_SECRET=your_jwt_secret

# CORS
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000

NODE_ENV=development

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3001/api/users/auth/google/callback

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PRO_PRICE_ID=your_stripe_price_id
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# OpenAI
OPENAI_API_KEY=your_openai_api_key
```

### 3. Enable the pgvector extension

Run this once on your PostgreSQL database before pushing the schema:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 4. Push the database schema

```sh
npm run drizzle:push
```

### 5. Start the development server

```sh
npm run dev
```

The server starts on the port specified in `.env` (default: `3001`).

## Scripts

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Start server in development mode with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm run lint` | Lint the codebase |
| `npm run drizzle:push` | Push schema changes to the database |
| `npm run drizzle:pull` | Pull schema from the database |
| `npm run drizzle:generate` | Generate migration files |
| `npm run drizzle:migrate` | Run migrations |
| `npm run db:studio` | Open Drizzle Studio (visual DB browser) |

## Project Structure

```text
src/
├── server.ts               # Entry point — starts HTTP server & Socket.io
├── app.ts                  # Express app setup (middleware, routes)
├── socket.ts               # Socket.io config (chat rooms, auth)
│
├── config/
│   ├── config.ts           # Loads environment variables
│   ├── passport.ts         # Google OAuth strategy
│   └── stripe.config.ts    # Stripe initialization
│
├── db/
│   ├── db.ts               # Drizzle instance (Neon serverless)
│   ├── schema.ts           # All table definitions
│   └── seed.ts             # Database seeding
│
├── routes/                 # Route definitions (20 modules)
├── controllers/            # Request handlers
│   └── org-controllers/    # Organization-specific controllers
├── service/                # Business logic (payments, orgs)
├── middlewares/            # JWT guard, role guard, Zod validation, error handler
├── validators/             # Zod schemas (user DTOs)
├── types/                  # TypeScript type definitions
└── utils/                  # Helpers, mailer, response formatter
```

## API Overview

| Area | Routes |
| ---- | ------ |
| Auth | Register, login, Google OAuth |
| Organizations | CRUD, bulk student upload (CSV/Excel) |
| Students | Management, batch assignment |
| Batches | Create and assign supervisors |
| Quizzes | Create, attempt, score, results |
| Blogs | CRUD, read-time tracking |
| Security Tips | List by category |
| Analytics | Org-level reports |
| Chat | Real-time DM & broadcast (Socket.io) |
| Payments | Stripe checkout, webhooks, subscriptions |
| Browser Extension | Tracking codes, URL safety checks, threat events |
| Admin | Platform administration |

## Database Schema

21 tables including: `users`, `organizations`, `batches`, `quizzes`, `quiz_questions`, `quiz_results`, `blogs`, `blog_reads`, `tips`, `tracking_codes`, `threat_events`, `extension_users`, `supervisors`, `chat_messages`, `knowledge_base` (with 1536-dim pgvector embeddings), and subscription tables.

## Production Build

```sh
npm run build
npm start
```

Make sure to set `NODE_ENV=production` and use a proper secrets manager for environment variables in production.
