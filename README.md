# WebCodex · TeamBoard Task Manager

A full-stack task management app where teams can collaborate, share tasks and comment in real time (via REST), built for the **Web Software Production** course *(5G00DM04-3008, TAMK)*.

> Repo: https://github.com/5G00DM04-3008/course-project-webcodex  
> Staging (inside TAMK network / VPN): `http://172.16.7.2/`
> Grafna URL : http://172.16.7.2:3333

The stack includes:

- React + Vite frontend
- Node.js + Express backend
- PostgreSQL database
- Docker & Docker Compose
- OpenTelemetry + Grafana LGTM (logs, traces, metrics)
- GitHub Actions CI/CD pipeline with staging deployment

---

## Table of Contents

1. [Features](#features)  
2. [Tech Stack](#tech-stack)  
3. [Repository Structure](#repository-structure)  
4. [Getting Started (Local Dev)](#getting-started-local-dev)  
   - [1. Prerequisites](#1-prerequisites)  
   - [2. Clone the Repository](#2-clone-the-repository)  
   - [3. Database Setup](#3-database-setup)  
   - [4. Backend Setup & Run](#4-backend-setup--run)  
   - [5. Frontend Setup & Run](#5-frontend-setup--run)  
5. [Running with Docker](#running-with-docker)  
6. [Configuration & Environment Variables](#configuration--environment-variables)  
7. [Testing & Quality](#testing--quality)  
8. [API Overview](#api-overview)  
9. [Observability & Resilience](#observability--resilience)  
10. [Contribution Guide](#contribution-guide)  
11. [Credits](#credits)

---

## Features

### 👤 Authentication

- Register, login, logout  
- Passwords stored using **bcrypt** with 12 salt rounds  
- JWT-based auth with `Authorization: Bearer <token>`  
- `GET /api/v1/auth/me` to fetch the current authenticated user  

### 👥 Team Management

- Create teams (name + description)  
- View teams the current user belongs to  
- View team details, including members and tasks  
- Invite/add members by email  
- Remove members from a team  

### ✅ Task Management

Per team:

- Create, read, update and delete tasks  
- Fields: `title`, `description`, `status` (`todo`, `in-progress`, `done`), `priority` (`low`, `medium`, `high`), `due_date`, `assignee`  
- Tasks scoped to a team via `/api/v1/teams/:teamId/tasks`  

### 💬 Task Comments

- Comment threads per task  
- Add, edit and delete comments  
- Comments linked to users & tasks in PostgreSQL  

### 🎨 Frontend UX

- React SPA with:
  - Login & Register pages  
  - Team list view  
  - Team detail page with task board  
  - Task modal dialog for create/edit  
  - Comment side panel for discussions  
- Protected routes: team views only accessible when logged in  
- Logged-in user chip + logout in the header  
- Branding: **TEAMBOARD – WebCodex Task Manager**  

### 🛡️ Ops & Resilience

- `/ready` endpoint with real DB check (`SELECT 1`) and metrics  
- `/crash` endpoint to intentionally crash the backend (for supervision tests)  
- OpenTelemetry integration with:
  - Traces  
  - Metrics (e.g. readiness latency, crash counter)  
  - Logs (structured HTTP logs)  
- PostgreSQL backup script (`backup.sh`) with rotation  
- Resilience plan documented in `resilience-plan.md`  

---

## Tech Stack

### Frontend

- **React 19** (SPA)  
- **Vite** dev server & bundler  
- **react-router-dom** for routing  
- **react-helmet** for document head / title  
- Testing: **Vitest** + Testing Library  
- Linting/formatting: **Biome**  

### Backend

- **Node.js** + **Express 5**  
- **PostgreSQL** via `pg`  
- **Prisma** client for DB access (plus `db/init.sql` for schema)  
- **JWT** auth (`jsonwebtoken`)  
- **bcrypt** for password hashing  
- **helmet**, **cors**, **morgan** for security & logging  
- **Zod** for input validation  
- Observability: OpenTelemetry SDK & OTLP exporters  

### Infrastructure

- PostgreSQL 16 (Docker)  
- Docker & Docker Compose  
- Grafana OTEL-LGTM stack for observability (Docker)  
- GitHub Actions CI/CD:
  - Run tests & lint  
  - Build & push Docker images to GitHub Container Registry  
  - Deploy to staging server over VPN + SSH using `docker-compose.staging.yml`  

---

## Repository Structure

    course-project-webcodex/
    ├─ backend/
    │  ├─ db/
    │  │  └─ init.sql             # PostgreSQL schema & tables (users, teams, memberships, tasks, comments)
    │  ├─ prisma/
    │  │  └─ schema.prisma        # Prisma models for User, Team, Membership, Task, TaskComment
    │  ├─ src/
    │  │  ├─ api/
    │  │  │  ├─ index.js          # /api/v1 router
    │  │  │  ├─ auth.routes.js    # /auth
    │  │  │  ├─ teams.routes.js   # /teams & nested /:id/tasks
    │  │  │  └─ tasks.routes.js   # /teams/:teamId/tasks
    │  │  ├─ controllers/         # auth, team, task, comment controllers
    │  │  ├─ models/              # user, team, task, taskComment models (Postgres queries)
    │  │  ├─ app.js               # Express app setup, /ready, /crash, metrics
    │  │  ├─ index.js             # Server entry, listens on env.PORT
    │  │  ├─ db.js                # PostgreSQL connection pool
    │  │  ├─ env.js               # Env validation via Zod
    │  │  └─ otel.js              # OpenTelemetry SDK configuration
    │  ├─ test/                   # Vitest + supertest tests
    │  ├─ Dockerfile
    │  ├─ docker-compose.yml      # Backend local compose (within backend)
    │  └─ README.md               # Template-specific backend README
    │
    ├─ frontend/
    │  ├─ public/
    │  │  └─ space-bg.jpg         # Background image
    │  ├─ src/
    │  │  ├─ api/
    │  │  │  ├─ client.js         # API client (base URL)
    │  │  │  ├─ auth.js           # Auth endpoints
    │  │  │  ├─ teams.js          # Team endpoints
    │  │  │  └─ tasks.js          # Task endpoints
    │  │  ├─ components/          # TaskCard, TaskModal, CommentPanel, etc.
    │  │  ├─ context/
    │  │  │  └─ AuthContext.jsx   # Auth provider (token + user)
    │  │  ├─ pages/
    │  │  │  ├─ LoginPage.jsx
    │  │  │  ├─ RegisterPage.jsx
    │  │  │  ├─ TeamsPage.jsx
    │  │  │  └─ TeamDetailPage.jsx
    │  │  ├─ App.jsx              # Routing, layout, header/footer
    │  │  └─ App.css
    │  ├─ Dockerfile
    │  └─ vite.config.js
    │
    ├─ .github/workflows/
    │  └─ test_build_deploy.yml   # CI/CD pipeline
    ├─ docker-compose.yml         # Local stack (frontend + backend + db + lgtm)
    ├─ docker-compose.staging.yml # Staging stack for remote server
    ├─ backup.sh                  # DB backup script (cron)
    ├─ resilience-plan.md         # Failure scenarios & recovery procedures
    ├─ package.json               # Root-level dependency (pg)
    └─ README.md                  # You're here ✨

---

## Getting Started (Local Dev)

Clear instructions to run the app locally (backend + frontend).

### 1. Prerequisites

You need:

- Node.js ≥ 18  
- npm ≥ 9  
- PostgreSQL 14+ (or Docker)  
- Git  

Check versions:

    node -v
    npm -v

---

### 2. Clone the Repository

    git clone https://github.com/5G00DM04-3008/course-project-webcodex.git
    cd course-project-webcodex

---

### 3. Database Setup

You can use either **local PostgreSQL** or **PostgreSQL in Docker**.

**Option A: Local PostgreSQL**

1. Start PostgreSQL.  
2. Create the database:

       CREATE DATABASE webcodex;

3. Apply the schema:

       psql -d webcodex -f backend/db/init.sql

**Option B: PostgreSQL in Docker**

    docker run --name webcodex-db \
      -e POSTGRES_USER=postgres \
      -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_DB=webcodex \
      -p 5432:5432 \
      -d postgres:16-alpine

Then:

    psql -h localhost -U postgres -d webcodex -f backend/db/init.sql

---

### 4. Backend Setup & Run

From the project root:

    cd backend
    npm install

Create `backend/.env`:

    # backend/.env
    NODE_ENV=development
    PORT=3000

    # Option 1: single connection string
    DATABASE_URL=postgres://postgres:postgres@localhost:5432/webcodex

    # Option 2: individual variables (fallback)
    PGHOST=localhost
    PGUSER=postgres
    PGPASSWORD=postgres
    PGDATABASE=webcodex
    PGPORT=5432

    # Auth
    JWT_SECRET=super-secret-dev-key-change-in-prod

    # Optional: disable OTEL in local dev
    OTEL_SDK_DISABLED=true

Start the backend (development mode):

    npm run dev
    # or, without auto-restart:
    npm start

Backend is now available at:

    http://localhost:3000

Useful endpoints to check:

    GET /        – base JSON
    GET /health  – liveness check
    GET /ready   – readiness check (includes DB)

---

### 5. Frontend Setup & Run

From the project root:

    cd frontend
    npm install

By default, `src/api/client.js` is configured for the **staging server**:

    const API_URL = "http://172.16.7.2:3000/api/v1";

For **local development**, change it to:

    const API_URL = "http://localhost:3000/api/v1";

Then start the Vite dev server:

    npm run dev

Vite will show a URL, typically:

    http://localhost:5173

Open this in your browser.

You can now:

- Register a new user, or log in with `alice@example.com / 12345678` (if that user exists).  
- Create a team.  
- Add tasks and comments inside that team.  

---

## Running with Docker

Clear instructions to run the whole stack (frontend + backend + DB + observability) using Docker.

From the project root:

    docker compose up --build

This will start:

- `frontend` – React app served on `http://localhost/`
- `backend` – Express API on `http://localhost:3000`
- `db` – PostgreSQL on `localhost:5432`
- `lgtm` – Grafana OTEL-LGTM (Grafana at `http://localhost:3001/`)

Steps:

1. Run `docker compose up --build`.  
2. Wait until all containers are running.  
3. Open `http://localhost/` in your browser to use the app.  
4. (Optional) Open `http://localhost:3001/` for Grafana dashboards.

To stop everything:

    docker compose down

---

## Configuration & Environment Variables

### Backend (key variables)

    Variable                       Example / Default                                 Description
    -----------------------------  -----------------------------------------------   ------------------------------
    NODE_ENV                       development / production                          Environment mode
    PORT                           3000                                              HTTP port
    DATABASE_URL                   postgres://postgres:postgres@db:5432/webcodex    Full DB URL (used in Docker)
    PGHOST                         db (Docker) / localhost (local)                   DB host
    PGUSER                         postgres                                          DB user
    PGPASSWORD                     postgres                                          DB password
    PGDATABASE                     webcodex                                          DB name
    PGPORT                         5432                                              DB port
    JWT_SECRET                     super-secret-dev-key-change-in-prod               JWT signing key
    OTEL_EXPORTER_OTLP_ENDPOINT    http://lgtm:4318                                  OTEL exporter endpoint (Docker)
    OTEL_SERVICE_NAME              webcodex-backend                                  OTEL service name
    OTEL_LOGS_EXPORTER             otlp                                              Logs exporter
    OTEL_TRACES_EXPORTER           otlp                                              Traces exporter
    OTEL_METRICS_EXPORTER          otlp                                              Metrics exporter
    OTEL_EXPORTER_OTLP_PROTOCOL    http/protobuf                                     OTLP protocol
    OTEL_NODE_RESOURCE_DETECTORS   env,host,os                                       OTEL resource detectors
    OTEL_SDK_DISABLED              true (local dev)                                  Disable OTEL in local dev if desired

### Frontend

Currently configured in `src/api/client.js`:

    // Staging (TAMK network)
    const API_URL = "http://172.16.7.2:3000/api/v1";

For local dev:

    const API_URL = "http://localhost:3000/api/v1";

Optional: environment-based config with Vite:

    # frontend/.env
    VITE_API_URL=http://localhost:3000/api/v1

and then:

    const API_URL = import.meta.env.VITE_API_URL;

---

## Testing & Quality

### Backend

From `backend/`:

    npm test         # Vitest + supertest tests
    npm run test:watch
    npm run lint     # Biome lint/format for ./src

### Frontend

From `frontend/`:

    npm test         # Vitest tests
    npm run test:watch
    npm run test:ui  # Vitest UI runner
    npm run lint     # Biome lint/format for ./src and ./public

The GitHub Actions workflow (`.github/workflows/test_build_deploy.yml`) runs tests and linting as part of CI before building and deploying Docker images.

---

## API Overview

Base URLs:

- Local: `http://localhost:3000/api/v1`
- Staging (TAMK): `http://172.16.7.2:3000/api/v1`

### Auth

- `POST /auth/register` – register new user  
- `POST /auth/login` – login and get JWT  
- `GET /auth/me` – get current user (requires `Authorization: Bearer <token>`)  

### Teams

- `GET /teams` – list teams for current user  
- `POST /teams` – create new team  
- `GET /teams/:teamId` – team details  
- `POST /teams/:teamId/members` – add member by email  
- `DELETE /teams/:teamId/members/:userId` – remove member  

### Tasks

- `GET /teams/:teamId/tasks` – list tasks in a team  
- `POST /teams/:teamId/tasks` – create task  
- `GET /teams/:teamId/tasks/:taskId` – single task  
- `PATCH /teams/:teamId/tasks/:taskId` – update task  
- `DELETE /teams/:teamId/tasks/:taskId` – delete task  

Example task payload:

    {
      "title": "Finish demo",
      "description": "Prepare slides and live demo",
      "status": "in-progress",
      "priority": "high",
      "assignee_id": 1,
      "due_date": "2025-12-31T12:00:00.000Z"
    }

### Comments

- `GET /teams/:teamId/tasks/:taskId/comments`  
- `POST /teams/:teamId/tasks/:taskId/comments`  
- `PATCH /teams/:teamId/tasks/:taskId/comments/:commentId`  
- `DELETE /teams/:teamId/tasks/:taskId/comments/:commentId`  

### Health & Resilience

- `GET /health` – liveness  
- `GET /ready` – readiness (DB check + metrics)  
- `GET /crash` – intentionally triggers a crash (for supervision testing)  

---

## Observability & Resilience

- **OpenTelemetry** (`backend/src/otel.js`):
  - Exports traces, metrics and logs to an OTLP endpoint.  
  - Custom metrics include readiness duration and crash count.  

- **Grafana OTEL-LGTM** (via `docker-compose.yml`):
  - Local Grafana at `http://localhost:3001/` in Docker stack.  

- **Resilience Plan** (`resilience-plan.md`):
  - Describes failure scenarios (DB down, backend crash, network issues, data corruption).  
  - Includes detection, impact, mitigation and recovery procedures.  

- **Backups** (`backup.sh`):
  - Uses `pg_dump` to back up the `webcodex` database from the staging DB container.  
  - Stores dumps under `/home/kasun/db_backups`.  
  - Keeps the last 10 backups (older backups deleted).  

---

## Contribution Guide

### Branching

- `main` – stable branch  
- `feature/<name>` – new features  
- `fix/<name>` – bugfixes  

### Workflow

1. Create a branch from `main`:

       git checkout main
       git pull
       git checkout -b feature/my-feature

2. Implement your changes in `backend/` and/or `frontend/`.  

3. Run tests and lint before committing:

       # Backend
       cd backend
       npm test
       npm run lint

       # Frontend
       cd ../frontend
       npm test
       npm run lint

4. Commit with a meaningful message:

       git commit -m "feat: add task filters"

5. Push your branch and open a Pull Request to `main`.

### Style

- Use functional React components + hooks.  
- Keep controllers thin; move business logic into models/services.  
- Validate external input with **Zod** in the backend.  
- Avoid logging sensitive data (passwords, JWTs).  

---

## Credits

- Backend: Kasun Keppetiyagoda  
- Frontend: Nadeesha Nirmal  
- Course: Web Software Production (5G00DM04-3008) – Tampere University of Applied Sciences (TAMK)  

© 2025 WebCodex · TeamBoard
