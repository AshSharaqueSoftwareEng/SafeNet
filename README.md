<div align="center">

 <p align="center">
  <img src="./UI_Design_References/logo.png"
       alt="SafeNet Logo"
       width="100"
       height="100" />
</p>
 

# SafeNet

**Cybersecurity Awareness and Advisory System for Students and Interns**

*Real-Time Protection While You Browse. Learning That Happens Where The Risk Is.*

![Status](https://img.shields.io/badge/status-academic%20project-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-AI%20assistant-1C3C3C?logo=langchain&logoColor=white)
![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)


<p align="center">
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#key-features">Features</a>
  ·
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#-screenshots">Screenshots</a>
  ·
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#system-architecture">Architecture</a>
  ·
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#%EF%B8%8F-installation--setup">Setup</a>
  ·
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#-api-reference">API</a>
  ·
  <a href="https://github.com/AshSharaqueSoftwareEng/SafeNet/blob/main/README.md#%E2%80%8D-author">Author</a>
</p>

</div>

---

## 📖 Overview

Students and remote interns face phishing, malicious websites, unsafe downloads and social engineering during everyday browsing. Traditional awareness training is delivered away from the browser, so it is often forgotten at the moment it matters.

**SafeNet** closes that gap with:

- A **Chrome extension** that checks sites and warns users in real time,
- A **web platform** where organisations manage students and follow their progress,
- A **learning hub** with blogs, quizzes and security tips, and
- An **AI assistant** and **live messaging** for guidance.

**Target users:** students, interns, supervisors, organisation administrators, system administrators and public visitors.

**What makes it different:** detection, education and institutional oversight work together in one system.

## Key Features

| Area | Features |
|---|---|
| **Threat detection** | 6 engines: URL pattern analysis, typosquatting detection, domain age (RDAP), certificate transparency, Google Safe Browsing, VirusTotal |
| **Browser extension** | On-page safety shield, full-screen warning page, scan counters, security tips, tracking-code activation |
| **Organisations** | Batches, bulk student upload, email invitations, supervisor assignment, live threat feed |
| **Learning** | Blogs with read tracking, quizzes with difficulty levels, curated tips |
| **AI assistant** | LangGraph agent that can check a URL, search the knowledge base, list blogs, give tips and report progress |
| **Real time** | Supervisor–student direct messages and organisation announcements (Socket.io) |
| **Automation** | Invitation and tracking-code emails, scan logging, Stripe subscription webhooks |
| **Pro plan** | Analytics dashboards and CSV/PDF reports |

## 📸 Screenshots

### Landing Page
![SafeNet landing page](UI_Design_References/landing.png)

### Public URL Checker
![URL checker showing six detection engines](UI_Design_References/url-checker.png)

### SignIn
![Sign-in page with email and Google options](UI_Design_References/sign-in.png)

### System Administrator Dashboard
![Administrator dashboard](UI_Design_References/admin-dashboard.png)

### Organisation Dashboard
![Organisation overview dashboard](UI_Design_References/organisation-dashboard.png)


## System Architecture

```mermaid
flowchart TB
    subgraph Clients
        WEB["Next.js web app"]
        EXT["Chrome extension"]
    end
    subgraph Services
        API["Express API<br/>REST + Socket.io"]
        AI["AI service<br/>LangGraph + Socket.io"]
    end
    DB[("PostgreSQL (Neon)<br/>relational + pgvector")]
    subgraph External
        INTEL["Safe Browsing · VirusTotal<br/>RDAP · crt.sh"]
        LLM["OpenAI"]
        PAY["Stripe"]
        ID["Google OAuth"]
        MAIL["Email (SMTP / Resend)"]
    end
    WEB -->|REST, WebSocket| API
    WEB -->|WebSocket chat| AI
    EXT -->|REST| API
    EXT --> INTEL
    API --> DB
    API --> INTEL
    API --> PAY
    API --> ID
    API --> MAIL
    AI --> DB
    AI --> LLM
    AI --> INTEL
    AI -->|user context| API
```

**Frontend:** Next.js App Router with role-specific dashboards, Tailwind CSS and Radix UI components.
**Backend:** Express in TypeScript, organised into routes, controllers, services, middleware and Zod validators.
**Database:** PostgreSQL through Drizzle ORM, with pgvector for knowledge-base search.



### Data flow: Scanned Page

```mermaid
sequenceDiagram
    actor S as Student
    participant E as Extension
    participant T as Threat sources
    participant A as API
    participant D as Database
    participant O as Dashboard
    S->>E: Visits a website
    E->>E: Local checks
    E->>T: Remote reputation checks
    T-->>E: Results
    E-->>S: Safe indicator or warning
    E->>A: Report scan result
    A->>D: Store threat event
    O->>A: Request activity feed
    A-->>O: Scan history and summary
```

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Languages | TypeScript, JavaScript, HTML, CSS |
| Frontend | Next.js 15, React 19, Tailwind CSS 4, Radix UI, Recharts, React Hook Form, Framer Motion |
| Backend | Node.js, Express, Socket.io, Zod, Passport, JWT, bcrypt, Multer, PDFKit |
| AI | LangChain, LangGraph, OpenAI (`gpt-4o-mini`, `text-embedding-3-small`) |
| Database | PostgreSQL (Neon), Drizzle ORM, pgvector |
| Extension | Chrome Manifest V3 |
| Services | Stripe, Google OAuth, Nodemailer, Resend |
| Tools | ESLint, Prettier, Nodemon, Drizzle Kit, Git |

## 📁 Project Structure

```text
SafeNet/
├── client-main/             # Next.js web application
│   └── src/
│       ├── app/             # Pages: admin, dashboard, supervisor, url-checker...
│       ├── components/      # UI and feature components
│       ├── services/        # API client services
│       └── middleware.ts    # Route protection
├── server-main/             # Express REST API and real-time messaging
│   └── src/
│       ├── routes/          # Endpoint definitions
│       ├── controllers/     # Request handling
│       ├── middlewares/     # Auth, roles, validation, errors
│       ├── validators/      # Zod schemas
│       ├── db/              # Drizzle schema and seed
│       ├── socket.ts        # Socket.io events
│       └── server.ts        # Entry point
├── ai-service-main/         # LangGraph assistant service
├── tip-extention-main/      # Chrome extension
└── docs/                    # Logo and screenshots
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 20 or later and npm
- PostgreSQL with the `vector` extension (a Neon database works)
- API keys: OpenAI, Google Safe Browsing, VirusTotal
- Google OAuth credentials, Stripe test keys and an email provider
- Google Chrome

### 1. Clone and Install

```bash
git clone https://github.com/AshSharaqueSoftwareEng/SafeNet.git
cd SafeNet

(cd server-main && npm install)
(cd client-main && npm install)
(cd ai-service-main && npm install)
```

### 2. Configure Environment Variables

`server-main/.env`

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB
JWT_SECRET=replace_with_a_long_random_value
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
OPENAI_API_KEY=
SAFE_BROWSING_API_KEY=
VIRUSTOTAL_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
RESEND_API_KEY=
RESEND_FROM=
SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

`client-main/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB
```

`ai-service-main/.env`

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB
OPENAI_API_KEY=
SERVER_URL=http://localhost:5000/api
SAFE_BROWSING_API_KEY=
VIRUSTOTAL_API_KEY=
```

### 3. Set up the database

Run `CREATE EXTENSION IF NOT EXISTS vector;` on your database, then:

```bash
cd server-main
npm run drizzle:push          # create tables
npx tsx src/db/seed.ts        # seed Free and Pro plans
```

### 4. Start The Services

Use one terminal for each, from the repository root:

```bash
cd server-main && npm run dev       # API        → http://localhost:5000
cd ai-service-main && npm run dev   # AI service → http://localhost:8080
cd client-main && npm run dev       # Web app    → http://localhost:3000
```

### 5. Load The Extension

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select `tip-extention-main`.
3. For local development, set `BASE_URL` in `background.js` and `BACKEND_URL` in `popup.js` to your local API, and add it to `host_permissions` in `manifest.json`.

## 🧭 Usage Guide

| Role | Steps |
|---|---|
| **Visitor** | Open `/url-checker`, paste a link and select **Scan** |
| **Organisation** | Register → create batches → upload students → invite supervisors → send tracking codes |
| **Student** | Accept the invitation → install the extension → enter the tracking code → browse, read and take quizzes |
| **Supervisor** | Accept the invitation → open assigned batches → review analytics → message students |
| **Administrator** | Manage organisations, students, blogs, knowledge base and plans |

**Example:** scanning `https://github.com` returns a verdict, a score and one finding per engine. To see a warning safely, use Google's test page `malware.testing.google.test/testing/malware/`.

## 🔌 API Reference

Base URL: `http://localhost:5000/api`. Protected endpoints accept the `token` cookie or an `Authorization: Bearer <token>` header.

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/user/register` | Create an account | Public |
| POST | `/user/login` | Sign in | Public |
| GET | `/user/me` | Current user | Required |
| POST | `/user/forgot-password` | Request a reset code | Public |
| POST | `/url-check` | Scan a URL | Public |
| POST | `/extension/activate` | Activate a tracking code | Public |
| POST | `/extension/scan-result` | Record a scan | Public |
| GET | `/activity/:orgId/feed` | Threat activity feed | Required |
| GET | `/analytics/org/:orgId` | Organisation analytics | Required |
| GET | `/reports/org/:orgId/pdf` | PDF report (also `/csv`) | Required |
| POST | `/students/org/:orgId/bulk` | Bulk upload (`file`) | Required |
| GET / POST | `/batches/org/:orgId` | List or create batches | Required |
| GET | `/chat/dm/:supervisorId/:studentId` | Message history | Required |

Other route groups: `/organization`, `/blog`, `/quiz`, `/tips`, `/supervisors`, `/tracking-codes`, `/payments`, `/knowledge-base` and `/admin`.

**Sign-in request** (`username` accepts the sign-in identifier)

```json
{ "username": "student@example.com", "password": "your-password" }
```

**URL scan request**

```json
{ "url": "https://example.com" }
```

**URL scan response data** (abridged)

```json
{
  "url": "https://example.com",
  "domain": "example.com",
  "isSafe": true,
  "severity": null,
  "score": 0,
  "engines": [
    { "engine": "URL Pattern Analysis", "type": "local", "status": "clean" }
  ]
}
```

*Values are illustrative.*

**Error format**

```json
{ "status": "error", "message": "No token provided" }
```

## 🗄 Database Design

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : has
    ORGANIZATIONS ||--o{ BATCHES : has
    ORGANIZATIONS ||--o{ SUPERVISORS : employs
    ORGANIZATIONS ||--o{ QUIZZES : owns
    ORGANIZATIONS ||--o{ BLOGS : publishes
    ORGANIZATIONS ||--o{ ORGANIZATION_SUBSCRIPTIONS : holds
    SUBSCRIPTION_PLANS ||--o{ ORGANIZATION_SUBSCRIPTIONS : defines
    BATCHES ||--o{ USERS : groups
    BATCHES ||--o{ BATCH_SUPERVISORS : assigned
    SUPERVISORS ||--o{ BATCH_SUPERVISORS : covers
    QUIZZES ||--o{ QUIZ_QUESTIONS : contains
    QUIZZES ||--o{ QUIZ_RESULTS : records
    USERS ||--o{ QUIZ_RESULTS : submits
    USERS ||--o{ BLOG_READS : makes
    BLOGS ||--o{ BLOG_READS : receives
    USERS ||--o{ TRACKING_CODES : receives
    ORGANIZATIONS ||--o{ THREAT_EVENTS : logs
    SUPERVISORS ||--o{ CHAT_MESSAGES : participates
    USERS ||--o{ CHAT_MESSAGES : participates
```

Additional tables include `tips`, `extension_users` and `knowledge_base`. The schema is in `server-main/src/db/schema.ts`. Use `npm run drizzle:push` for local setup and `npm run db:studio` to browse data.

## ✅ Testing & Quality Assurance

A risk-based test plan was designed with **79 test cases**:

| Module | Cases |
|---|---|
| Authentication and authorisation | 12 |
| Browser extension | 15 |
| Student and organisation management | 10 |
| Educational content | 10 |
| Dashboard and analytics | 8 |
| Security and privacy | 10 |
| UI and responsiveness | 8 |
| End-to-end and user acceptance | 6 |

The plan covers unit, integration, system, acceptance, regression, security and performance testing. Automated test suites are not yet included in this repository. Linting is available with `npm run lint`.

## 🔒 Security

- JWT authentication with `httpOnly` cookies
- Google OAuth sign-in
- Password hashing with bcrypt
- Role checks on administrator endpoints
- Request validation with Zod on key endpoints
- CORS allow-list on the API
- Secrets loaded from environment variables on the server

This is an academic project. Complete a security review before any production use.

## ⚡ Performance & Scalability

- Lightweight local checks complement the remote reputation services.
- The web app, API and AI service are separate, so each can be deployed and scaled independently.
- A serverless PostgreSQL option (Neon) reduces database operations work.

The test plan sets a target of extension alerts within 2 seconds. Formal benchmarks have not been published.

## 🚀 Deployment

| Component | Build | Start |
|---|---|---|
| Web app | `npm run build` | `npm start` |
| API | `npm run build` | `npm start` |
| AI service | `npm run build` | `npm start` |

Set each service's environment variables on the host, replace `localhost` URLs, add the web origin to `FRONTEND_URL`, register the OAuth callback and configure the Stripe webhook.

## 🧩 Challenges & Solutions

| Challenge | Solution |
|---|---|
| No single source catches every threat | Combined local heuristics with external reputation services |
| Look-alike domains | Typosquatting detector that compares against popular domains |
| Different needs for several user roles | Separate dashboards and role-aware access |
| Controlling AI assistant access | Guests get a limited tool set; some roles are blocked |
| Timely supervisor guidance | Socket.io rooms for direct messages and announcements |
| Onboarding many students | Bulk upload with email invitations |

## 🗺 Roadmap

- [ ] Firefox, Edge and Safari support
- [ ] Machine-learning-based threat detection
- [ ] Mobile application
- [ ] Learning management system integration
- [ ] Automated tests and CI pipeline
- [ ] Proxy all threat-intelligence calls through the API

## 🎓 Lessons Learned

- Designing a multi-service system: web, API, AI agent and browser extension
- Modelling relational data for multiple organisations and roles
- Integrating authentication, payments, email and third-party security APIs
- Building real-time features with WebSockets
- Working within Chrome's Manifest V3 model

## 👨‍💻 Author

**Mohamed Najeeb Ahamed Ash Sharaque**

- GitHub: [AshSharaqueSoftwareEng](https://github.com/AshSharaqueSoftwareEng)
- LinkedIn: [mn-ahamed-ash-sharaque](https://www.linkedin.com/in/mn-ahamed-ash-sharaque-b308b0202/)
- Email: [asharaque777@gmail.com](mailto:asharaque777@gmail.com)


## 📄 License & Acknowledgements

No open-source license is currently granted. All rights are reserved by the project author. Third-party libraries remain under their own licenses.
