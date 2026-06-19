# Info Trust Engine

Quainy-aligned market-test app for evaluating Reddit comment, post, and community trustworthiness.

Primary promise:

```text
Paste a Reddit link. See which claims are solid, which comments need caution, and why.
```

## Current Status

Built:

- Next.js TypeScript app
- Quainy landing page
- Reddit URL parser
- Sample reports for comment, post, and community scans
- Evaluator schemas, trust score formula, retry wrapper, mock evaluator
- Reddit fetcher and normalizer with mocked tests
- `/api/analyze` flow using mock evaluator
- Report pages and JSON export
- Feedback events and `/metrics`

Known live-data limit:

- Public Reddit JSON returned `403` from this environment.
- Next live-data path should use Reddit API credentials or exported thread JSON upload.

## Local Setup

```bash
npm install
npm run dev
```

Open:

- App: `http://localhost:3000`
- Examples: `http://localhost:3000/examples`
- Metrics: `http://localhost:3000/metrics`

## Environment

Copy `.env.example` to `.env.local` when adding provider credentials.

```bash
cp .env.example .env.local
```

Current placeholders:

- `AI_EVALUATOR_ENDPOINT`
- `AI_EVALUATOR_API_KEY`
- `AI_EVALUATOR_MODEL`
- `REDDIT_CLIENT_ID`
- `REDDIT_CLIENT_SECRET`
- `REDDIT_USER_AGENT`

## Scripts

```bash
npm run lint
npm run test
npm run build
```

## Product Scope

First market-test build focuses on:

- no-login first scan
- comment, post, and community targets
- shareable reports
- claim/reasoning/evidence-gap walkthrough
- feedback and usage signals

Deferred:

- browser extension
- full Reddit API OAuth integration
- PostgreSQL persistence
- external evidence retrieval
- moderator dashboard
- public API

## Source of Truth

- `DEVELOPMENT_PLAN.md`: development source of truth
- `PROMPT.md`: product and evaluator specification
- `QUAINY_CONTEXT.md`: company and brand context
- `VALIDATION_PLAN.md`: market-test validation plan
- `PRIVACY_AND_LIMITS.md`: privacy, safety, and current limits
