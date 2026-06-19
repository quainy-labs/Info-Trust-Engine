# Info Trust Engine Development Plan

This file is the source of truth for development. `PROMPT.md` explains product intent and evaluator behavior. `QUAINY_CONTEXT.md` explains brand and company principles. This plan converts both into build order, technical decisions, milestones, and acceptance checks.

## 1. Product Target

Build a Quainy-aligned market-test web application for evaluating Reddit comment, post, and community trustworthiness.

Primary promise:

```text
Paste a Reddit link. See which claims are solid, which comments need caution, and why.
```

The first version must prove demand before full product development. It should be useful in one session, require no login for first value, and produce shareable reports.

## 2. Development Principles

- Build market-test first, not full moderation platform.
- Optimize for first useful scan, not feature breadth.
- Keep evaluator logic visible: schema, model, prompt version, score formula, uncertainty.
- Treat AI as reasoning support, not truth authority.
- Use Quainy design: serious, clear, builder-focused, modern, not hype-driven.
- Keep Reddit-native future possible: web report, extension overlay, Reddit module, bot, and API should reuse same report model.
- Avoid storing raw Reddit usernames unless explicitly needed.
- Defer complexity until usage proves need.

## 3. Locked Scope for First Build

Must build:

1. Landing page with Reddit URL analyzer.
2. No-login quick scan.
3. Target auto-detection:
   - comment URL
   - post URL
   - community/subreddit URL
4. Comment-level report.
5. Post-level sampled report.
6. Community-level recent snapshot.
7. Trust score and reasoning walkthrough.
8. Claims, evidence gaps, advice risk, deflection, fallacy signals.
9. Shareable report page.
10. Basic feedback capture.
11. Basic usage analytics/events.
12. JSON export for saved or local reports.
13. Tests for core evaluator and target parsing.

Defer:

1. Browser extension overlay.
2. Full external evidence retrieval.
3. Human review workflow.
4. Moderator dashboard.
5. Public API.
6. Reddit bot/module.
7. Deep large-community scans.
8. Auth-heavy saved workspace.
9. Payments or monetization.

## 4. Stack Decision

Use lean full-stack app first.

- App: Next.js
- Language: TypeScript
- DB: PostgreSQL
- ORM: Prisma or Drizzle
- Styling: CSS modules, Tailwind, or app-local CSS using Quainy tokens
- AI provider: configurable behind one evaluator interface
- Queue: defer Redis until scans need async processing
- Runtime: server-side API routes/server actions for quick scans
- Deployment target: Docker Compose locally, cloud-ready later

Reason:

- Fast landing page plus app in one codebase.
- Easy shareable report routes.
- Type-safe schemas.
- Future extension/API can reuse backend routes.

## 5. Core User Flow

1. User opens landing page.
2. User pastes Reddit comment, post, or community URL.
3. App validates URL and auto-detects target type.
4. App runs quick scan.
5. User sees report within 30-90 seconds for comment-level scan.
6. Report shows trust score, claims, reasoning, uncertainty, and review questions.
7. User can:
   - copy/share report link
   - export JSON
   - mark useful/not useful
   - create account later to save or run deeper scan

No login before first useful report.

## 6. Core Routes

Frontend routes:

- `/` landing page and URL analyzer
- `/analyze` optional transition/progress route
- `/reports/[targetId]` report page
- `/examples` example reports
- `/about` concise Quainy-aligned explanation

API routes:

- `POST /api/analyze`
- `GET /api/reports/:targetId`
- `POST /api/feedback`
- `GET /api/examples`
- `GET /api/health`

Later API routes:

- `POST /api/auth/*`
- `POST /api/reports/:targetId/export`
- `POST /api/deep-scan`
- `GET /api/communities/:name`

## 7. Data Model

Minimum first-build entities:

### AnalysisTarget

- `id`
- `type`: `comment | post | community`
- `source`: `reddit`
- `url`
- `subreddit`
- `status`: `queued | running | completed | failed`
- `visibility`: `private_link | public | private`
- `createdAt`
- `completedAt`
- `anonymousSessionId`
- `userId`
- `error`
- `metadata`

### Post

- `id`
- `redditId`
- `targetId`
- `subreddit`
- `title`
- `body`
- `url`
- `score`
- `createdUtc`
- `metadata`

### Comment

- `id`
- `redditId`
- `targetId`
- `postId`
- `parentRedditId`
- `ancestorIds`
- `depth`
- `body`
- `score`
- `createdUtc`
- `isDeleted`
- `isRemoved`
- `language`
- `metadata`

### Evaluation

- `id`
- `targetId`
- `targetType`
- `commentId`
- `postId`
- `schemaVersion`
- `promptVersion`
- `model`
- `scoresJson`
- `claimsJson`
- `deflectionJson`
- `biasJson`
- `fallaciesJson`
- `adviceJson`
- `evidenceAssessmentJson`
- `learningNotesJson`
- `reviewQuestionsJson`
- `verdict`
- `riskLevel`
- `confidence`
- `explanation`
- `needsHumanReview`
- `createdAt`

### Report

- `id`
- `targetId`
- `summaryJson`
- `rankedItemsJson`
- `shareSlug`
- `createdAt`

### FeedbackEvent

- `id`
- `targetId`
- `anonymousSessionId`
- `userId`
- `eventType`
- `value`
- `metadata`
- `createdAt`

## 8. Evaluator Contract

Evaluator input:

- target type
- post context
- comment context when applicable
- bounded parent/ancestor context
- sampled sibling/thread context when applicable
- evaluation options

Evaluator output must match schema from `PROMPT.md`:

- scores
- non-applicable dimensions
- confidence
- verdict
- risk level
- claims
- deflection
- bias
- fallacies
- advice
- evidence assessment
- strengths
- weaknesses
- learning notes
- review questions
- concise explanation
- human review flag

Hard rules:

- Strict JSON only from evaluator.
- Validate output before storing.
- Retry malformed output once.
- Compute final trust score deterministically from stored dimensions and penalties.
- Store model, schema version, prompt version.
- Show uncertainty and evidence gaps.

## 9. Target Modes

### Comment Mode

Input: Reddit comment URL.

Fetch:

- target comment
- original post
- parent comment
- ancestor chain if available
- limited sibling/local thread context

Output:

- comment trust score
- claim breakdown
- reasoning issues
- evidence gaps
- advice risk
- deflection/fallacy signals
- context notes
- review questions

Done when:

- One valid comment URL produces useful report without login.
- Invalid URL gives clear error.
- Report renders on mobile and desktop.

### Post Mode

Input: Reddit post URL.

Fetch:

- post title/body
- top or most relevant comment sample
- parent-child structure for sampled comments

Default sample:

- up to 100 comments for first build
- prioritize score, depth variety, controversial/high-reply branches where available

Output:

- post-level quality summary
- trust distribution
- top high-trust comments
- low-trust comments
- unsupported major claims
- risky advice
- deflection hotspots

Done when:

- One post URL produces sampled report.
- User can inspect individual comment details.
- Parent-child relationships are preserved for sampled tree.

### Community Mode

Input: subreddit/community URL.

Fetch:

- recent posts
- selected comment samples from each post

Default sample:

- up to 10 recent posts
- up to 10 comments per post

Output:

- community quality snapshot
- recurring claim patterns
- advice risk themes
- evidence culture
- reasoning profile
- representative examples

Done when:

- One subreddit URL produces recent snapshot.
- Report clearly says sample size and limits.
- It avoids pretending sample represents whole community with certainty.

## 10. Landing Page Requirements

Hero must be functional, not decorative.

Copy:

- Headline: "Understand Reddit claims before you trust them."
- Supporting copy: "Paste a Reddit comment, post, or community link. Info Trust Engine shows claim quality, reasoning issues, evidence gaps, and risk signals."
- Primary CTA: "Analyze Reddit link"
- Secondary CTA: "View example report"

Visible first screen:

- URL input
- target type hint
- one-sentence Quainy positioning
- example report link

Below first screen:

- comment scan example
- post scan example
- community scan example
- explanation of how scoring works
- clear limits and uncertainty

No forced signup.

## 11. Report UI Requirements

Report must show:

- target type and source URL
- scan status
- trust score/verdict
- risk level
- confidence
- top claims
- reasoning walkthrough
- evidence gaps
- advice risk
- deflection/fallacies
- learning notes
- review questions
- model/schema/prompt metadata
- feedback control
- share/export actions

Design:

- dense but readable
- panels, grids, technical labels
- no nested decorative cards
- 8px max card radius
- Quainy colors and typography
- mobile readable first

## 12. Quainy Design Tokens

Use these CSS variables:

```css
:root {
  --bg: #f5f7f3;
  --paper: #ffffff;
  --ink: #111817;
  --muted: #5b6864;
  --line: #dce5df;
  --line-strong: #b8c8c1;
  --green: #0f9f78;
  --green-dark: #0a6f55;
  --blue: #2457d6;
  --blue-soft: #e7edfb;
  --mint: #e5f5ed;
  --graphite: #17231f;
  --coral: #e9573f;
  --coral-soft: #ffe8e2;
}
```

Fonts:

- Manrope for general UI
- IBM Plex Mono for labels, IDs, schema metadata, technical callouts

## 13. Milestones

### Milestone 0: Project Skeleton

Status: complete.

Goal: app runs locally.

Tasks:

- Create Next.js app.
- Add TypeScript.
- Add lint/test setup.
- Add Quainy global styles.
- Add base layout.
- Add health route.

Acceptance:

- `npm run dev` starts app.
- Landing placeholder renders.
- Basic test command passes.

### Milestone 1: Landing and URL Parser

Status: complete.

Goal: visitor can paste Reddit URL and app detects target.

Tasks:

- Build landing page.
- Build URL input.
- Implement Reddit URL parser.
- Detect comment/post/community.
- Add parser tests.
- Add client error states.

Acceptance:

- Comment URL detection works.
- Post URL detection works.
- Subreddit URL detection works.
- Invalid URL gives useful message.

### Milestone 2: Sample Data Reports

Status: complete.

Goal: prove UX before live Reddit/API complexity.

Tasks:

- Add seed/sample Reddit data.
- Add report data schema.
- Build report page.
- Build comment/post/community report variants.
- Add shareable report route.
- Add JSON export for sample report.

Acceptance:

- Example report link works.
- Three target modes render.
- Mobile and desktop layouts usable.

### Milestone 3: Core Evaluator

Status: complete. External LLM path is scaffolded behind env vars; live provider verification is pending until endpoint/key are available.

Goal: evaluator produces valid structured output.

Tasks:

- Define Zod schemas for evaluator input/output.
- Implement trust score formula.
- Implement evaluator interface.
- Add mock evaluator for local/dev tests.
- Add real AI evaluator behind feature flag/env key.
- Add retry for invalid JSON.
- Store prompt/schema/model metadata.

Acceptance:

- Mock evaluator passes tests.
- Real evaluator can evaluate seed comments when configured.
- Invalid model output is rejected and retried.
- Trust score formula has tests.

### Milestone 4: Reddit Fetch

Status: complete. Fetcher and normalization are covered by mocked Reddit fixtures. Live public Reddit JSON smoke reached Reddit but returned `403`; next integration should use Reddit API credentials or exported JSON fallback.

Goal: app can fetch live Reddit targets.

Tasks:

- Implement Reddit target fetcher.
- Support comment URL context fetch.
- Support post sample fetch.
- Support community recent sample fetch.
- Normalize posts/comments.
- Handle removed/deleted comments.
- Add rate-limit and error handling.

Acceptance:

- Comment URL returns context.
- Post URL returns sampled tree.
- Community URL returns recent sample.
- Fetch errors are readable in UI.

### Milestone 5: Analyze Flow

Status: complete for mocked Reddit fetch and mock evaluator. Live Reddit URL analysis returns a clear `403` access error until Reddit API credentials or uploaded/exported JSON fallback are added. Generated reports are stored in an in-memory dev store; replace with PostgreSQL in persistence milestone.

Goal: paste URL, get report.

Tasks:

- Implement `POST /api/analyze`.
- Create analysis target.
- Fetch target.
- Evaluate target.
- Generate report.
- Render progress/loading state.
- Store result.

Acceptance:

- Comment quick scan completes without login.
- Post sampled scan completes.
- Community snapshot completes.
- Report URL can be reopened.

### Milestone 6: Feedback and Metrics

Status: complete. Events are stored in an in-memory development store and surfaced through `/metrics`; replace with PostgreSQL-backed analytics before production.

Goal: learn if users care.

Tasks:

- Track scan started.
- Track scan completed.
- Track report viewed.
- Track report shared.
- Track export clicked.
- Add useful/not useful feedback.
- Add basic internal metrics page or DB query notes.

Acceptance:

- Feedback events stored.
- Core funnel can be measured.
- Report has feedback control.

### Milestone 7: Polish and Market Test Readiness

Status: complete.

Goal: launchable validation build.

Tasks:

- Improve copy.
- Add example reports.
- Add README setup.
- Add validation plan.
- Add privacy/limits note.
- Add basic SEO/social metadata.
- Run responsive checks.
- Run tests.

Acceptance:

- New user can understand product in 10 seconds.
- First scan requires no login.
- Reports feel credible, cautious, and shareable.
- README explains how to run and what is being validated.

## 14. Validation Metrics

Track:

- visitor to scan start
- scan start to scan complete
- scan complete to report viewed
- report share rate
- useful feedback rate
- save/signup interest
- repeat scan within 7 days
- community tracking interest
- median time to useful result
- evaluator cost per scan
- evaluator failure rate

Market signal strong if:

- users run more than one scan
- users share reports
- users ask for extension/community tracking
- users describe use while browsing Reddit
- moderators or analysts ask for deeper workflow

## 15. Testing Plan

Unit tests:

- Reddit URL parser
- target type detection
- trust score formula
- schema validation
- non-applicable dimensions
- evaluator retry behavior
- report summary aggregation

Integration tests:

- analyze sample comment
- analyze sample post
- analyze sample community
- feedback event create
- report reopen

UI checks:

- landing mobile/desktop
- report mobile/desktop
- long comment text
- empty/deleted comment states
- loading/error states

## 16. Risk Register

### Reddit API or scraping limits

Mitigation:

- Start with URL fetch path that respects terms.
- Support uploaded/exported JSON.
- Cache fetched targets.
- Keep samples small.
- Use Reddit API credentials when public JSON endpoints return `403`.

### AI score perceived as truth claim

Mitigation:

- Use cautious language.
- Show uncertainty.
- Explain reasoning and evidence gaps.
- Avoid "false" unless evidence is strong.

### Slow scans

Mitigation:

- Comment scan first.
- Sample post/community scans.
- Add async queue only when needed.

### Cost growth

Mitigation:

- Bounded context.
- Sample limits.
- Anonymous quick scan cap.
- Store and reuse reports.

### Poor evaluator consistency

Mitigation:

- Strict schema.
- Deterministic formula.
- Calibration examples.
- Human review later for high-risk domains.

## 17. Development Order

Build in this exact order unless plan is updated:

1. Project skeleton.
2. Landing page.
3. URL parser.
4. Sample reports.
5. Schemas and scoring formula.
6. Mock evaluator.
7. Real evaluator.
8. Reddit fetcher.
9. Analyze API.
10. Report persistence.
11. Feedback metrics.
12. Polish and launch checks.

## 18. Change Control

This file controls development decisions. Update it when:

- scope changes
- stack changes
- milestone order changes
- acceptance criteria changes
- validation metric changes
- major risk appears

Do not expand product scope from deferred list unless:

- market-test metrics justify it
- user explicitly requests it
- blocker requires it

## 19. Current Next Step

Market-test build is ready for next product decision. Choose one:

1. Add Reddit API credential flow for live Reddit fetch.
2. Add exported Reddit JSON upload fallback.
3. Add PostgreSQL persistence for reports and metrics.
4. Deploy current build for controlled validation with sample reports.
