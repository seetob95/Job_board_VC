# CLAUDE.md — Job Board VC

This file provides guidance for AI coding assistants (Claude Code and similar tools) working on
the **Job Board VC** repository. Read this before making any changes.

---

## Project Overview

**Job Board VC** is a job-board platform focused on the venture-capital and startup ecosystem.
The application connects job seekers with VC-backed companies and startups.

> **Status:** The repository is freshly initialised. No application code exists yet. This document
> captures the intended architecture, conventions, and workflows that must be followed as the
> project is built out.

---

## Repository Status

- **No application code exists.** Do not assume any framework, language, or file is already
  present.
- Before writing code, confirm the tech stack with the project owner or check for a decision
  record in future ADR documents.
- This CLAUDE.md should be updated each time a meaningful architectural or workflow decision is
  made.

---

## Intended Architecture (Proposed)

The following is the *expected* layout once the project is scaffolded. Confirm with the team
before deviating.

```
Job_board_VC/
├── backend/                  # API server (framework TBD)
│   ├── src/
│   │   ├── routes/           # HTTP route handlers
│   │   ├── controllers/      # Business logic
│   │   ├── models/           # Database models / ORM schemas
│   │   ├── services/         # External integrations, email, auth
│   │   ├── middlewares/      # Auth, validation, error handling
│   │   └── utils/            # Shared helpers
│   ├── tests/                # Backend test suite
│   ├── migrations/           # Database migrations
│   └── ...config files
│
├── frontend/                 # Web client (framework TBD)
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level page components
│   │   ├── hooks/            # Custom React/Vue hooks
│   │   ├── store/            # Global state management
│   │   ├── services/         # API client calls
│   │   └── utils/            # Shared helpers
│   ├── public/               # Static assets
│   └── ...config files
│
├── infra/                    # Infrastructure-as-code (Terraform, Docker, etc.)
├── docs/                     # Architecture decision records (ADRs), diagrams
├── .github/
│   └── workflows/            # CI/CD pipelines
├── .env.example              # Required environment variable template
├── docker-compose.yml        # Local development stack
├── CLAUDE.md                 # This file
└── README.md                 # Human-readable project introduction
```

---

## Core Domain Concepts

Understand these domain terms before touching any code:

| Term | Description |
|---|---|
| **Company** | A VC-backed startup or fund that posts jobs |
| **Job Listing** | A role posted by a Company with title, description, tags, location |
| **Applicant** | A job seeker who creates a profile and applies to listings |
| **Application** | The submitted record linking an Applicant to a Job Listing |
| **VC Firm** | An investor entity that may sponsor or curate job listings |
| **Tag / Sector** | Label applied to companies and listings (e.g. "FinTech", "Series A") |

---

## Development Workflow

### Branch Strategy

- **`main`** — stable, deployable code only. Never push directly.
- **`develop`** — integration branch; all features merge here first.
- **`feature/<short-description>`** — one branch per feature or bug fix.
- **`claude/<session-id>`** — branches created by AI assistants for automated tasks.

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(optional scope): <short imperative summary>

[optional body]
[optional footer]
```

Allowed types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `ci`.

Examples:
```
feat(jobs): add salary range filter to job listings
fix(auth): resolve JWT expiry not being checked on refresh
docs: update CLAUDE.md with backend setup instructions
```

- Keep the subject line under 72 characters.
- Use the body to explain **why**, not **what**.
- Reference issues with `Closes #123` in the footer.

### Pull Requests

1. Open a PR against `develop` (not `main`).
2. Include a description of the change and how to test it.
3. All CI checks must pass before merging.
4. At least one human review is required for non-trivial changes.
5. Squash-merge feature branches to keep `develop` history clean.

---

## Code Conventions

### General

- **No magic numbers or strings.** Extract constants with meaningful names.
- **No commented-out code** committed to the repository. Delete it.
- **No `TODO` comments** merged to `develop` without a linked issue.
- Prefer explicit over implicit. Code should read clearly without needing comments.
- Functions and methods should do one thing. Keep them short.

### Naming

- **Files:** `kebab-case` for all files (`job-listing.service.ts`).
- **Variables / functions:** `camelCase`.
- **Classes / types / interfaces:** `PascalCase`.
- **Constants:** `SCREAMING_SNAKE_CASE`.
- **Database columns:** `snake_case`.
- **CSS classes:** `kebab-case` (BEM if applicable).

### Error Handling

- Never swallow errors silently. Log with context and re-throw or return a typed error.
- Use a consistent error response envelope on the API:
  ```json
  {
    "error": {
      "code": "RESOURCE_NOT_FOUND",
      "message": "Job listing with id 42 does not exist."
    }
  }
  ```
- Use HTTP status codes correctly: `400` for client errors, `401`/`403` for auth, `404` for
  missing resources, `422` for validation failures, `500` for unexpected server errors.

### Security

- **Never commit secrets, API keys, or credentials.** Use environment variables.
- Validate and sanitise all user input on the server side, regardless of frontend validation.
- Apply authentication middleware before any route that requires a logged-in user.
- Use parameterised queries / ORM methods — never concatenate user input into raw SQL.
- Apply rate limiting on authentication and public-facing endpoints.
- Sanitise any HTML displayed from user-supplied content to prevent XSS.

---

## Environment Variables

All secrets and runtime configuration must be provided via environment variables. An
`.env.example` file **must** be kept up to date as new variables are added.

Expected variables (expand as the project grows):

```dotenv
# Application
NODE_ENV=development          # development | test | production
PORT=3000                     # API server port
APP_URL=http://localhost:3000  # Public URL used in emails/links

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/jobboard_vc

# Authentication
JWT_SECRET=change_me_in_production
JWT_EXPIRES_IN=7d

# Email
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@jobboardvc.com

# Storage (e.g., S3 for resumes/logos)
STORAGE_BUCKET=
STORAGE_REGION=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=

# Optional integrations
STRIPE_SECRET_KEY=            # Payments if job-post credits are required
SENTRY_DSN=                   # Error monitoring
```

---

## Testing

- Write tests **alongside** the code being written, not as an afterthought.
- Aim for meaningful coverage of business logic; do not chase a percentage target.
- Test structure mirrors source structure: `tests/routes/` mirrors `src/routes/`.

### Test Types

| Type | Scope | Tool (TBD) |
|---|---|---|
| Unit | Individual functions / services | Jest / Vitest |
| Integration | Route + DB together | Supertest / Playwright API |
| E2E | Full browser flows | Playwright |

### Running Tests

Once a testing framework is configured, document the exact commands here. Expected commands:

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

---

## Database

- Use **migrations** for all schema changes. Never mutate the database manually in non-local
  environments.
- Migration files must be named with a timestamp prefix: `20240101120000_create_jobs_table`.
- Seed files in `migrations/seeds/` should be idempotent (safe to run multiple times).
- Use soft-deletes (`deleted_at` column) for user-facing entities that may need audit history.

---

## Local Development Setup

Once the project is scaffolded, the setup process should follow this pattern:

```bash
# 1. Clone and enter the repository
git clone <repo-url>
cd Job_board_VC

# 2. Copy environment variables and fill in values
cp .env.example .env

# 3. Start backing services (database, cache, etc.)
docker compose up -d

# 4. Install dependencies
npm install          # or pip install / bundle install depending on stack

# 5. Run database migrations
npm run migrate

# 6. Seed development data
npm run seed

# 7. Start the development server
npm run dev
```

> Update this section with the exact commands once the stack is decided.

---

## CI/CD

A GitHub Actions pipeline should be configured at `.github/workflows/ci.yml` to run on every
pull request and push to `develop` / `main`.

Minimum pipeline steps:

1. **Lint** — fail fast on style or type errors.
2. **Test** — run the full unit + integration test suite.
3. **Build** — confirm the application compiles / bundles without errors.
4. **Security scan** — run `npm audit` or equivalent for dependency vulnerabilities.

Deployment to staging/production should be triggered only from `develop` / `main` respectively,
after all checks pass.

---

## AI Assistant Guidelines

When Claude Code or another AI assistant works on this repository, follow these rules:

### Always Do

- **Read this file first** before touching any code.
- **Read the files you are about to edit** before making changes.
- **Use `TodoWrite`** to plan multi-step tasks and track progress visibly.
- **Commit incrementally.** Small, focused commits are easier to review and revert.
- **Update `.env.example`** whenever you add a new environment variable.
- **Update this CLAUDE.md** whenever a significant architectural or workflow decision is made.
- **Validate all user input** server-side; never trust the client.

### Never Do

- Never push directly to `main`.
- Never commit `.env` or any file containing real secrets.
- Never leave `console.log` / `print` debug statements in committed code.
- Never merge code with failing tests or linting errors.
- Never add speculative features not requested by the current task.
- Never duplicate logic — search the codebase for existing helpers before creating new ones.
- Never use `any` types (TypeScript) or equivalent escape hatches without justification.

### Decision-Making

- If a task is ambiguous, ask a clarifying question rather than guessing.
- If multiple implementation approaches exist, briefly explain the trade-offs and recommend one.
- Prefer the simplest solution that fulfils the requirement — avoid over-engineering.

---

## Updating This File

This CLAUDE.md is a **living document**. Update it when:

- A tech stack decision is made.
- A new major dependency is added.
- A new service or integration is introduced.
- A workflow (branching, testing, deployment) changes.
- A new convention or code style rule is agreed upon.

Include the date and a one-line summary of what changed in a comment at the bottom of this file.

---

## Changelog

| Date | Change |
|---|---|
| 2026-02-23 | Initial CLAUDE.md created for empty repository |
