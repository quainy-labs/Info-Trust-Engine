# Info Trust Engine: Quainy AI Discussion Evaluator

## 1. Core Idea

Build a Quainy-aligned application that evaluates Reddit comments for information quality, trustworthiness, reasoning strength, relevance, bias, evidence support, and usefulness.

The application must preserve Reddit thread context. A comment should be judged relative to:

- Original post title and body
- Parent comment
- Ancestor comments
- Sibling comments when useful
- Subreddit norms and topic category when available
- External evidence when claim verification is enabled

The goal is not to decide whether a comment is morally good, politically acceptable, or aligned with a preferred opinion. The goal is to help readers understand whether the information in a comment is reliable, well reasoned, relevant, supported, and safe to act on.

This product should not feel like a black-box "truth detector." It should feel like a serious builder and reasoning environment that helps curious learners inspect claims, understand evidence, see failure modes, and build independent judgment.

## 2. Quainy Alignment

Info Trust Engine belongs under Quainy because it helps people reason better in public information environments. It turns messy online discussion into a learning surface for first-principles thinking, evidence evaluation, and independent judgment.

Quainy positioning:

- Quainy is a builder-focused AI ecosystem helping curious learners build capability, own technology, and create meaningful impact.
- Info Trust Engine is an intelligent system that helps users reason through claims instead of depending blindly on comments, consensus, or AI output.
- The product should teach users how trust judgments are formed, not merely return scores.

Product principles:

- Problems first: online discussions mix facts, opinions, advice, bias, jokes, and manipulation. The app helps users separate these layers.
- Capability creation: every evaluation should help users become better at evaluating future comments themselves.
- First-principles reasoning: show which claim is being judged, what evidence would support it, what reasoning pattern is used, and where uncertainty remains.
- Tech ownership: expose schemas, scoring formulas, prompts, model versions, and limitations.
- Meaningful impact: help readers, moderators, researchers, and learners make better information decisions.
- Open knowledge: make reports, examples, benchmark cases, and build notes easy to share when privacy allows.

Decision filter:

Does this help curious learners become more capable, independent, and impactful builders of reasoning systems? If not, simplify or reframe.

## 3. Product Outcome

Users can submit a Reddit comment URL, post URL, subreddit/community URL, or exported thread JSON. The system ingests the target, evaluates discussion quality, and returns:

- Trust score per comment
- Post-level quality summary
- Community-level quality snapshot
- Explanation per score
- Extracted claims
- Evidence quality assessment
- Reasoning and fallacy analysis
- Bias and perspective signals
- Deflection and derailment detection
- Advice safety and usefulness rating
- Thread-level summary
- Ranked list of high-risk or low-quality comments
- Exportable JSON report
- First-principles explanation of why each score was assigned
- Suggested questions users should ask before trusting or acting on a comment
- Transparent model, schema, prompt, and evidence metadata

### Fast Market Test Wedge

Before building the complete product, build a fast market-test version that proves whether people want AI-assisted Reddit trust evaluation.

Primary test:

- A focused landing page with clear positioning.
- One input box: paste Reddit comment, post, or community URL.
- No login required for first analysis.
- User sees useful result within 30-90 seconds.
- Result is shareable through a public/private report link.
- User can then create account only to save reports, track communities, or run deeper scans.

Core modes:

1. Comment-level evaluation
   - Best for immediate usefulness.
   - User pastes one Reddit comment URL.
   - Output: trust score, claim breakdown, reasoning issues, evidence gaps, context notes, and "what to check next."

2. Post-level evaluation
   - User pastes Reddit post URL.
   - Output: thread overview, high-trust comments, low-trust comments, unsupported major claims, risky advice, deflection hotspots, and quality distribution.

3. Community-level evaluation
   - User pastes subreddit/community URL or chooses from tracked communities.
   - Output: recent discussion quality snapshot, recurring claim patterns, misinformation/advice risk themes, evidence culture, and community reasoning profile.

Market-test promise:

```text
Paste a Reddit link. See which claims are solid, which comments need caution, and why.
```

This version should optimize for clarity, speed, and habit formation, not full moderation workflows.

### Reddit-Native Strategy

The long-term product should be easy for Reddit or Reddit-adjacent users to adopt.

Start with:

- Web app that accepts Reddit URLs.
- Shareable analysis reports.
- Lightweight browser extension prototype that overlays badges on Reddit pages.
- API-shaped backend that could later power Reddit-native modules.

Later integration paths:

- Browser extension: score badges and "analyze" button inside Reddit UI.
- Reddit app/module: community moderators can enable analysis panel.
- Bot mode: optional comment reply with compact report link when summoned.
- Embed/API: Reddit or partners can request comment, post, or community scoring.
- Moderator dashboard: private triage for risky claims and unsafe advice.

Design rule: keep all outputs portable. Every score, explanation, evidence trace, and report should be usable in web UI, extension overlay, API response, or Reddit-native module.

## 4. Primary Users

- Readers who want to quickly judge comment quality
- Moderators who want triage signals, not automatic enforcement
- Researchers studying online discussion quality
- Builders creating tools for media literacy and source evaluation
- Students learning evidence evaluation, argument analysis, and AI-assisted reasoning
- Developers and creators studying how to build trustworthy AI-native systems
- Communities that want practical information literacy tools
- Early adopters who already copy Reddit threads into AI tools for analysis
- Journalists, analysts, and creators tracking discussion quality around topics

## 5. Non-Goals

- Do not replace human moderation.
- Do not classify political disagreement as misinformation.
- Do not assume majority opinion is correct.
- Do not produce legal, medical, or financial certainty.
- Do not deanonymize users.
- Do not store unnecessary personal data.
- Do not automatically harass, report, remove, or punish Reddit users.
- Do not make users dependent on AI scores.
- Do not hide scoring logic, evidence gaps, or model uncertainty.
- Do not present the app as absolute truth.

## 6. High-Level Architecture

Use a pipeline that starts lean but can scale into Reddit-native integration.

Market-test path:

1. URL Intake
   - Accept Reddit comment URL, post URL, subreddit URL, or pasted JSON.
   - Detect target type automatically.
   - Let anonymous users run one limited analysis.

2. Fast Fetch
   - Fetch only required context for comment-level analysis.
   - Fetch top/relevant comment subset for post-level analysis.
   - Fetch recent posts plus selected comment samples for community-level analysis.

3. Core Evaluation
   - Run claim extraction, reasoning analysis, evidence-gap detection, advice-risk detection, and trust scoring.
   - Use bounded context and strict JSON.

4. Report Generation
   - Generate readable report page.
   - Include share link, export JSON, and "save report" account prompt.

5. Feedback Capture
   - Ask whether result was useful.
   - Track whether user shares, saves, reruns, or upgrades to deeper scan.

Scale path:

1. Ingestion
   - Accept Reddit URL, post ID, subreddit plus post ID, or uploaded JSON.
   - Fetch post metadata and comment tree through Reddit API or compatible export.
   - Normalize deleted, removed, collapsed, edited, and bot comments.

2. Preprocessing
   - Convert nested comments into normalized records.
   - Preserve tree edges with `parent_id`, `ancestor_ids`, and `depth`.
   - Clean Markdown while preserving quotes, links, code blocks, and citations.
   - Detect language.
   - Chunk very long comments safely.

3. Context Builder
   - For each comment, build bounded context:
     - post title/body
     - parent comment
     - ancestor summary
     - sibling summary when relevant
     - local thread summary
   - Keep token use bounded with summaries and retrieval.

4. Claim Extraction
   - Extract factual claims, advice claims, causal claims, predictions, value judgments, and personal anecdotes.
   - Mark claims that require external verification.

5. Optional Evidence Retrieval
   - For checkable factual claims, retrieve supporting or contradicting evidence from trusted sources.
   - Prefer primary sources, official docs, government pages, peer-reviewed research, reputable journalism, and domain-specific references.
   - Store evidence snippets, source URLs, retrieval date, and source type.

6. AI Evaluation
   - Evaluate comment quality using strict JSON output.
   - Use deterministic temperature for scoring.
   - Run calibration checks against benchmark examples.
   - Return uncertainty when evidence is missing or claim is outside model confidence.

7. Aggregation
   - Compute comment score, branch score, and thread-level score.
   - Surface low-trust high-impact comments.
   - Generate reader-facing explanations and moderator-facing diagnostics.

8. Learning and Transparency Layer
   - Convert evaluator output into user-facing reasoning steps.
   - Show score drivers, uncertainty, missing evidence, and "what would change this score."
   - Provide inspectable prompt version, schema version, formula, model name, and source metadata.

9. UI and API
   - Show thread with score badges, filters, explanations, and evidence.
   - Provide API access for reports and batch jobs.

## 7. System Components

### Backend Services

- API service: auth, request validation, report retrieval
- Reddit ingestion worker: fetches posts and comments
- Evaluation worker: builds context and calls AI model
- Evidence worker: verifies checkable claims when enabled
- Aggregation worker: computes thread-level summaries
- Learning worker: generates first-principles explanations and review questions
- Export worker: creates JSON or CSV reports
- Feedback/analytics worker: records usefulness, shares, saves, retries, and conversion signals

### Storage

- Relational DB for posts, comments, jobs, scores, claims, evidence, and reports
- Queue for ingestion and evaluation jobs
- Object storage for large raw thread exports and generated reports
- Cache for Reddit API responses and evidence retrieval

### Suggested Stack

- Market test: Next.js full-stack app, server actions/API routes, PostgreSQL, Redis queue when needed
- Backend scale path: Python FastAPI or Node.js NestJS
- Workers scale path: Celery/RQ with Redis, or BullMQ with Redis
- DB: PostgreSQL from day one
- Cache/queue: Redis when post/community scans need async processing
- Frontend: Next.js
- Observability: structured logs, metrics, traces
- Deployment: Docker, managed Postgres, managed Redis, horizontal workers

Avoid overbuilding before validation. Comment-level and small post-level scans can run synchronously or near-synchronously first. Add worker complexity when latency, retries, or scan size requires it.

## 8. Data Model

### Analysis Target

```json
{
  "id": "target_123",
  "type": "comment",
  "source": "reddit",
  "url": "https://www.reddit.com/r/example/comments/abc123/post_title/def456/",
  "subreddit": "example",
  "status": "queued",
  "visibility": "private_link",
  "created_at": "2026-01-01T00:00:00Z",
  "created_by_user_id": null,
  "metadata": {
    "anonymous_session_id": "anon_123",
    "entry_surface": "landing_page"
  }
}
```

Allowed target types:

- `comment`
- `post`
- `community`

### Post

```json
{
  "id": "t3_abc123",
  "subreddit": "example",
  "title": "Post title",
  "body": "Post body",
  "author_hash": "optional_hash",
  "created_utc": "2026-01-01T00:00:00Z",
  "url": "https://reddit.com/r/example/comments/abc123",
  "score": 120,
  "metadata": {}
}
```

### Comment

```json
{
  "id": "t1_def456",
  "post_id": "t3_abc123",
  "parent_id": "t3_abc123",
  "ancestor_ids": ["t3_abc123"],
  "depth": 0,
  "body": "Comment text",
  "author_hash": "optional_hash",
  "created_utc": "2026-01-01T00:05:00Z",
  "score": 42,
  "is_deleted": false,
  "is_removed": false,
  "is_edited": false,
  "language": "en",
  "metadata": {}
}
```

### Evaluation Result

```json
{
  "schema_version": "1.0",
  "evaluation_id": "eval_123",
  "target_id": "target_123",
  "target_type": "comment",
  "post_id": "t3_abc123",
  "comment_id": "t1_def456",
  "model": "model-name",
  "evaluated_at": "2026-01-01T00:10:00Z",
  "scores": {
    "accuracy": 82,
    "reasoning": 77,
    "relevance": 94,
    "completeness": 71,
    "context_awareness": 89,
    "evidence_quality": 68,
    "bias_intensity": 35,
    "advice_quality": 84,
    "trust": 79
  },
  "confidence": 0.81,
  "verdict": "mostly_trustworthy",
  "risk_level": "low",
  "claims": [],
  "deflection": {},
  "bias": {},
  "fallacies": [],
  "advice": {},
  "evidence": [],
  "strengths": [],
  "weaknesses": [],
  "learning_notes": [],
  "review_questions": [],
  "explanation": "Short explanation.",
  "needs_human_review": false
}
```

### Post-Level Report

```json
{
  "schema_version": "1.0",
  "target_id": "target_456",
  "target_type": "post",
  "post_id": "t3_abc123",
  "summary": {
    "comments_analyzed": 120,
    "average_trust": 64,
    "high_trust_count": 28,
    "low_trust_count": 31,
    "high_risk_count": 5,
    "top_claims": [],
    "discussion_quality": "mixed_or_uncertain",
    "key_learning_opportunities": []
  },
  "ranked_comments": []
}
```

### Community-Level Report

```json
{
  "schema_version": "1.0",
  "target_id": "target_789",
  "target_type": "community",
  "subreddit": "example",
  "sample_window": {
    "posts": 25,
    "comments": 250,
    "period": "recent"
  },
  "summary": {
    "average_trust": 61,
    "recurring_claim_patterns": [],
    "evidence_culture": "mixed",
    "advice_risk_themes": [],
    "reasoning_profile": "high engagement, uneven evidence quality"
  },
  "representative_examples": []
}
```

## 9. Evaluation Dimensions

All scores use 0 to 100. Use `null` only when a dimension does not apply. Never invent certainty.

### Accuracy

Measures whether factual statements are consistent with known evidence.

- 90-100: Strongly supported by high-quality evidence
- 70-89: Mostly accurate, minor gaps or simplifications
- 40-69: Mixed, unclear, or partly unsupported
- 20-39: Several inaccuracies or misleading framing
- 0-19: Likely false, fabricated, or dangerously misleading

If no factual claim exists, return `null` and explain that accuracy is not applicable.

### Reasoning

Measures logic quality.

Check:

- Internal consistency
- Valid causal reasoning
- Proper use of evidence
- Appropriate uncertainty
- Avoidance of fallacies

Detect:

- Strawman
- False equivalence
- Circular reasoning
- Ad hominem
- Slippery slope
- Hasty generalization
- Appeal to authority
- Cherry picking
- Correlation-causation confusion

### Relevance

Measures alignment with the post, parent comment, and local thread.

Penalize:

- Tangents
- Topic switching
- Personal attacks
- Ignoring the parent point
- Answering a different question

### Completeness

Measures whether the comment addresses the issue enough for its scope.

Reward:

- Important caveats
- Limitations
- Step-by-step reasoning
- Relevant missing context

Penalize:

- Oversimplification
- One-sided claim with missing context
- Unsupported broad conclusion

### Context Awareness

Measures whether the comment understands prior discussion.

Penalize:

- Misreading parent comment
- Repeating already corrected claims
- Responding to claims no one made
- Ignoring crucial qualifiers

### Evidence Quality

Measures quality of support.

Evidence hierarchy:

1. Peer-reviewed research
2. Government or official institutional publications
3. Official documentation or primary source records
4. Reputable data sources
5. Reputable journalism with named sources
6. Expert commentary with credentials
7. Anecdotes or personal experience
8. Unsupported assertion

Do not reward links blindly. Evaluate source quality, relevance, recency, and whether the source actually supports the claim.

### Bias Intensity

Measures how strongly framing appears driven by ideology, tribal identity, emotional reasoning, confirmation bias, or one-sided assumptions.

Important: bias intensity is not the same as being wrong. A biased comment can still contain accurate facts. A calm comment can still be false.

### Advice Quality

Only score if advice is present.

Evaluate:

- Practicality
- Safety
- Specificity
- Feasibility
- Risk awareness
- Whether user should consult a qualified professional

For medical, legal, financial, cybersecurity, or physical safety advice, increase risk level when advice could cause harm.

## 10. Trust Score Formula

Default formula:

```text
trust =
  0.25 * accuracy_or_neutral +
  0.20 * reasoning +
  0.15 * evidence_quality_or_neutral +
  0.15 * relevance +
  0.10 * completeness +
  0.10 * context_awareness +
  0.05 * advice_quality_or_neutral -
  penalties
```

Use neutral value 60 for non-applicable accuracy, evidence, or advice. Record which dimensions were non-applicable.

Penalties:

- Deflection: 5 to 20
- High-confidence unsupported factual claim: 5 to 20
- Dangerous advice: 10 to 35
- Clear misinformation: 15 to 40
- Harassment or dehumanization that replaces reasoning: 5 to 25
- Fabricated citation: 20 to 40

Clamp final trust score to 0-100.

## 11. Verdict Mapping

- 85-100: `highly_trustworthy`
- 70-84: `mostly_trustworthy`
- 55-69: `mixed_or_uncertain`
- 40-54: `low_trust`
- 0-39: `very_low_trust`

Risk level:

- `low`: unlikely to mislead or harm
- `medium`: may mislead, lacks evidence, or needs context
- `high`: likely false, manipulative, unsafe, or harmful
- `critical`: dangerous advice, fabricated evidence, or severe misinformation

## 12. Claim Extraction Rules

Extract major claims only. Do not split every sentence into tiny fragments.

Claim types:

- `factual`
- `causal`
- `statistical`
- `prediction`
- `recommendation`
- `personal_experience`
- `value_judgment`
- `definition`

Claim object:

```json
{
  "claim_id": "claim_1",
  "text": "The law passed in 2021.",
  "type": "factual",
  "checkability": "checkable",
  "importance": "medium",
  "stance": "asserted",
  "confidence": 0.82,
  "verification_status": "supported",
  "evidence_ids": ["ev_1"]
}
```

Verification status:

- `supported`
- `partially_supported`
- `contradicted`
- `unverified`
- `not_checkable`

## 13. Deflection Detection

Detect when a comment avoids the central issue.

Types:

- `whataboutism`
- `topic_shift`
- `emotional_redirection`
- `identity_attack`
- `political_derailment`
- `answering_different_question`
- `burden_shift`

Output:

```json
{
  "detected": true,
  "type": "whataboutism",
  "severity": "medium",
  "explanation": "The comment redirects from the security question to unrelated criticism of the company."
}
```

## 14. Bias Output

```json
{
  "bias_intensity": 35,
  "types": ["confirmation_bias"],
  "direction": "unclear",
  "explanation": "The comment assumes one interpretation and ignores plausible alternatives."
}
```

Allowed bias types:

- `confirmation_bias`
- `political_bias`
- `ideological_bias`
- `tribal_bias`
- `commercial_bias`
- `emotional_bias`
- `selection_bias`
- `none_detected`

Use `direction` only when directly relevant and supported by the text. Do not infer sensitive traits about the author.

## 15. Evidence Object

```json
{
  "evidence_id": "ev_1",
  "claim_id": "claim_1",
  "source_title": "Source title",
  "source_url": "https://example.com",
  "source_type": "official_documentation",
  "retrieved_at": "2026-01-01T00:00:00Z",
  "supports_claim": "supports",
  "quality": 86,
  "summary": "Short source summary."
}
```

Source types:

- `peer_reviewed`
- `government`
- `official_documentation`
- `primary_source`
- `reputable_data`
- `reputable_journalism`
- `expert_opinion`
- `anecdote`
- `unknown`

## 16. AI Evaluator System Prompt

Use this prompt for each comment evaluation.

```text
You are Info Trust Engine, a Quainy-aligned AI evaluator for Reddit discussion quality.

Your job is to evaluate one Reddit comment in context. Judge information quality, not whether you personally agree with the author.

You must:
- Preserve context from the original post, parent comment, ancestors, and relevant siblings.
- Extract only meaningful claims.
- Separate factual accuracy from opinion, tone, and bias.
- Use uncertainty when evidence is missing.
- Penalize fabricated certainty, unsafe advice, deflection, and unsupported high-impact claims.
- Explain score drivers in a way that helps users build independent reasoning capability.
- Show what evidence or reasoning would improve the trust assessment.
- Never infer private traits about the author.
- Never treat political disagreement as misinformation by itself.
- Never act like an absolute truth authority.
- Never output text outside the required JSON schema.

Return strict JSON only. No Markdown.
```

## 17. AI Evaluator Input

```json
{
  "schema_version": "1.0",
  "task": "evaluate_reddit_comment",
  "post": {
    "id": "t3_abc123",
    "subreddit": "example",
    "title": "Post title",
    "body": "Post body"
  },
  "comment": {
    "id": "t1_def456",
    "body": "Comment text",
    "depth": 2,
    "score": 42,
    "created_utc": "2026-01-01T00:00:00Z"
  },
  "context": {
    "parent_comment": {},
    "ancestor_comments": [],
    "sibling_summary": "Short summary of sibling discussion.",
    "thread_summary": "Short summary of discussion so far."
  },
  "retrieved_evidence": [],
  "evaluation_options": {
    "verify_claims": true,
    "high_stakes_domain": false,
    "language": "en"
  }
}
```

## 18. Required AI Evaluator Output

```json
{
  "schema_version": "1.0",
  "comment_id": "t1_def456",
  "scores": {
    "accuracy": 82,
    "reasoning": 77,
    "relevance": 94,
    "completeness": 71,
    "context_awareness": 89,
    "evidence_quality": 68,
    "bias_intensity": 35,
    "advice_quality": 84,
    "trust": 79
  },
  "non_applicable_dimensions": [],
  "confidence": 0.81,
  "verdict": "mostly_trustworthy",
  "risk_level": "low",
  "claims": [
    {
      "claim_id": "claim_1",
      "text": "Example claim.",
      "type": "factual",
      "checkability": "checkable",
      "importance": "medium",
      "stance": "asserted",
      "confidence": 0.82,
      "verification_status": "unverified",
      "evidence_ids": []
    }
  ],
  "deflection": {
    "detected": false,
    "type": null,
    "severity": "none",
    "explanation": ""
  },
  "bias": {
    "bias_intensity": 35,
    "types": ["confirmation_bias"],
    "direction": "unclear",
    "explanation": "Short explanation."
  },
  "fallacies": [
    {
      "type": "hasty_generalization",
      "severity": "low",
      "explanation": "Short explanation."
    }
  ],
  "advice": {
    "present": true,
    "quality": 84,
    "safety_risk": "low",
    "explanation": "Short explanation."
  },
  "evidence_assessment": {
    "best_source_quality": 80,
    "source_count": 2,
    "overall_support": "partially_supported",
    "explanation": "Short explanation."
  },
  "strengths": ["Specific useful strength."],
  "weaknesses": ["Specific important weakness."],
  "learning_notes": [
    {
      "principle": "Evidence quality",
      "note": "Why this source or absence of source matters."
    }
  ],
  "review_questions": [
    "What evidence would confirm or weaken the main factual claim?"
  ],
  "explanation": "One concise paragraph explaining the score.",
  "needs_human_review": false
}
```

## 19. Batch Evaluation Strategy

At scale, do not send the entire Reddit thread for every comment.

Use this strategy:

1. Summarize post and root-level discussion once.
2. Summarize each branch incrementally.
3. For each comment, include:
   - post summary
   - direct parent
   - compact ancestor chain
   - current comment
   - relevant evidence
4. Evaluate comments independently for reliable parallelism.
5. Aggregate results after all child comments complete.

Use stable IDs so outputs can be retried and merged safely.

## 20. Calibration and Quality Control

Create a benchmark dataset with examples for:

- Accurate sourced comment
- Accurate but biased comment
- False but persuasive comment
- Opinion-only comment
- Anecdote-only comment
- Deflection
- Strawman
- Good advice
- Dangerous advice
- Comment requiring parent context
- Sarcasm or irony
- Deleted or removed comment

Track:

- JSON validity rate
- Retry rate
- Average cost per comment
- Latency per 1,000 comments
- Human agreement rate
- False positive misinformation flags
- False negative dangerous advice flags
- Explanation usefulness rating
- Whether users can correctly identify claim, evidence, and reasoning issues after using the tool

Require periodic human review for high-impact categories.

## 21. Safety and Policy

The system must be careful with high-stakes topics:

- Medical
- Legal
- Financial
- Cybersecurity
- Self-harm
- Physical safety
- Elections and civic processes

For high-stakes comments:

- Use stronger uncertainty language.
- Prefer external verification.
- Raise `needs_human_review` when risk is high.
- Avoid giving new advice beyond evaluating existing advice.

## 22. Privacy and Compliance

- Store Reddit usernames only if necessary.
- Prefer salted hashes for authors.
- Respect Reddit API terms and rate limits.
- Allow deletion of stored reports.
- Avoid collecting private messages or non-public data.
- Do not use the app to target individual users.

## 23. API Endpoints

### Analyze Reddit Target

`POST /api/analyze`

Use this as the primary market-test endpoint.

```json
{
  "url": "https://www.reddit.com/r/example/comments/abc123/title/",
  "options": {
    "depth": "quick",
    "target_type": "auto",
    "visibility": "private_link"
  }
}
```

Response:

```json
{
  "target_id": "target_123",
  "target_type": "post",
  "status": "running",
  "report_url": "/reports/target_123"
}
```

Depth options:

- `quick`: fast, limited context, best for anonymous trial
- `standard`: more comments/context, requires account when cost is meaningful
- `deep`: broad scan, evidence retrieval, async job, account required

### Create Evaluation Job

`POST /api/evaluations`

```json
{
  "reddit_url": "https://www.reddit.com/r/example/comments/abc123/title/",
  "options": {
    "verify_claims": true,
    "include_removed_comments": false,
    "max_comments": 1000
  }
}
```

Response:

```json
{
  "job_id": "job_123",
  "status": "queued"
}
```

### Get Job Status

`GET /api/evaluations/{job_id}`

```json
{
  "job_id": "job_123",
  "status": "running",
  "progress": {
    "comments_total": 1000,
    "comments_evaluated": 240
  }
}
```

### Get Report

`GET /api/reports/{report_id}`

```json
{
  "report_id": "report_123",
  "post_id": "t3_abc123",
  "summary": {},
  "comments": []
}
```

## 24. Frontend Requirements

Main screens:

- Landing page with immediate Reddit URL analyzer
- Submit Reddit URL or upload JSON
- Job progress screen
- Comment-level result view
- Thread viewer with nested comments
- Community quality dashboard
- Score filters
- Claim and evidence panel
- Reasoning walkthrough panel
- High-risk comments view
- Benchmark/examples lab
- Export report view

Landing page:

- Positioning headline: "Understand Reddit claims before you trust them."
- Supporting copy: "Paste a Reddit comment, post, or community link. Info Trust Engine shows claim quality, reasoning issues, evidence gaps, and risk signals."
- Primary input: single Reddit URL field.
- Primary CTA: "Analyze Reddit link"
- Secondary CTA: "View example report"
- No forced signup before first quick analysis.
- Show three compact examples: comment scan, post scan, community scan.
- Show Quainy framing: build better judgment, do not outsource truth to AI.

Frictionless onboarding:

- Anonymous quick scan first.
- Account prompt only after value appears:
  - save report
  - run deeper scan
  - track community
  - use extension
  - export full dataset
- Keep first report readable without setup, API keys, or browser extension install.
- Capture one feedback action: useful/not useful plus optional note.

Thread viewer:

- Show original Reddit nesting.
- Display compact trust badge per comment.
- Expand to show scores, claims, evidence, fallacies, bias, advice, and explanation.
- Show "why this score" as inspectable steps: claim, evidence, reasoning, context, uncertainty.
- Show "questions to ask" so users learn how to evaluate similar comments independently.
- Provide filters:
  - low trust
  - high risk
  - unsupported claims
  - advice present
  - deflection detected
  - needs human review

Quainy design direction:

- Do not make the UI look like a marketing landing page.
- Make it feel like a serious builder environment: clear, structured, useful, modern.
- Use panels, grids, technical labels, schemas, source traces, and report artifacts.
- Use Manrope for general UI and IBM Plex Mono for labels, IDs, schemas, and technical callouts.
- Use brand tokens:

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

UX should help users build capability:

- Show evaluator logic openly.
- Make uncertainty visible.
- Provide examples of strong and weak reasoning.
- Let users compare AI evaluation against their own judgment.
- Keep reports shareable when privacy allows.

Reddit-native surfaces:

- Web report page is source of truth.
- Browser extension overlay can call same report API and show compact badges beside Reddit comments.
- Reddit module/app can call same APIs and render comment, post, or community widgets.
- Bot mode can post compact summaries only when explicitly invoked and allowed by community rules.
- Keep copy neutral and non-accusatory: "needs context" beats "false" unless evidence is strong.

## 25. Report Summary Output

```json
{
  "report_id": "report_123",
  "post_id": "t3_abc123",
  "generated_at": "2026-01-01T00:30:00Z",
  "summary": {
    "comments_evaluated": 1000,
    "average_trust": 64,
    "high_risk_count": 31,
    "critical_risk_count": 3,
    "unsupported_claim_count": 144,
    "deflection_count": 52,
    "dangerous_advice_count": 4,
    "learning_opportunities": [
      "Many claims rely on anecdotes rather than source-backed evidence.",
      "Several replies misread the parent comment before arguing against it."
    ],
    "top_discussion_risks": [
      "Several high-confidence claims lack evidence.",
      "One branch contains unsafe medical advice."
    ]
  },
  "comments": []
}
```

## 26. Acceptance Criteria

The market-test application is successful when:

- A new visitor can paste a Reddit link and get a useful first result without login.
- It supports comment-level, post-level, and community-level targets.
- Comment-level quick scan returns in 30-90 seconds.
- Post-level scan handles at least 100 selected comments.
- Community-level scan produces a useful recent quality snapshot from sampled posts/comments.
- It preserves parent-child relationships in the UI and API.
- It evaluates every eligible comment with valid JSON.
- It retries failed AI outputs without duplicating results.
- It computes deterministic trust scores from stored dimensions.
- It distinguishes factual accuracy, reasoning, relevance, bias, and evidence.
- It marks non-applicable dimensions correctly.
- It identifies high-risk advice and unsupported high-impact claims.
- It exports a full report.
- It logs cost, latency, failures, and model version per job.
- It explains score drivers clearly enough that users can learn from the evaluation.
- It exposes schema version, prompt version, model version, and score formula.
- It follows Quainy visual and product principles.
- It tracks activation, completion, share, save, repeat scan, and feedback metrics.
- It can demonstrate a credible path to Reddit-native extension, module, or API integration.

Validation success metrics:

- Visitor to first completed scan conversion
- First scan completion rate
- Median time to useful result
- Report share rate
- Save/signup after scan rate
- Repeat scan rate within 7 days
- Community tracking requests
- Qualitative feedback: "I would use this while browsing Reddit"

## 27. MVP Scope

Build market-test version first:

1. Landing page with Quainy-aligned positioning
2. Single Reddit URL analyzer
3. Auto-detect comment, post, or community target
4. Comment-level quick scan
5. Post-level sampled scan
6. Community-level recent snapshot
7. Trust score and reasoning walkthrough
8. Claims, evidence gaps, advice risk, and deflection detection
9. Shareable report page
10. Anonymous first use
11. Account prompt only after result
12. Basic feedback and usage metrics
13. JSON export for saved reports

Add later:

1. Browser extension overlay
2. External evidence retrieval
3. Human review workflow
4. Moderator dashboard
5. Benchmark calibration suite
6. Public API
7. Public learning lab with anonymized examples
8. Reddit bot/module prototype
9. Deep scans for large communities

## 28. Implementation Prompt for AI Builder

Use this when asking an AI coding agent to build the app:

```text
Build Info Trust Engine, a Quainy-aligned market-test web application for evaluating Reddit comment, post, and community trustworthiness.

Quainy alignment:
- Quainy is a builder-focused AI ecosystem helping curious learners build capability, own technology, and create meaningful impact.
- This app must help users build independent reasoning ability, not depend blindly on AI scores.
- Make evaluator logic, schemas, scoring formulas, uncertainty, evidence gaps, prompt version, and model version visible.
- Product should feel like a serious builder/reasoning environment, not a generic AI truth detector or marketing page.

Core requirements:
- Landing page with strong positioning and one Reddit URL input.
- No login required for first quick analysis.
- Input: Reddit comment URL, post URL, community/subreddit URL, or uploaded Reddit thread JSON.
- Auto-detect target type: comment, post, community.
- Comment mode: evaluate one comment with parent/post context.
- Post mode: evaluate sampled comments and produce thread-level summary.
- Community mode: evaluate recent sampled posts/comments and produce community quality snapshot.
- Preserve comment tree structure when available.
- Normalize posts/comments into Post and Comment records.
- Evaluate each comment with an AI model using bounded context.
- Return strict JSON matching the Evaluation Result schema.
- Score accuracy, reasoning, relevance, completeness, context awareness, evidence quality, bias intensity, advice quality, and trust.
- Extract claims and detect deflection, fallacies, unsupported claims, unsafe advice, and high-risk comments.
- Provide shareable report pages with trust badges, expandable details, filters, reasoning walkthrough, review questions, and JSON export.
- Capture feedback and usage metrics: scan started, scan completed, report viewed, report shared, account created, repeat scan.
- Use async jobs only when scans exceed quick-mode limits.
- Store model name, schema version, prompt version, score details, confidence, and errors.
- Make scoring deterministic from stored dimensions and penalties.
- Include tests for target auto-detection, schema validation, trust formula, tree preservation, retry behavior, non-applicable dimensions, and learning-note generation.

Market-test stack preference:
- Full-stack: Next.js
- DB: PostgreSQL
- Queue/cache: Redis only if needed for async post/community scans
- Deployment: Docker Compose for local development

Important behavior:
- Do not present AI output as absolute truth.
- Show uncertainty and evidence gaps.
- Do not classify disagreement as misinformation.
- Raise human-review flags for high-stakes dangerous advice.
- Avoid storing raw usernames unless explicitly enabled.
- Teach first-principles evaluation: claim, evidence, reasoning, context, uncertainty.
- Keep copy neutral enough that Reddit, moderators, and users could trust it.
- Design backend APIs so future browser extension, Reddit module, bot, or partner integration can reuse same reports.

Design requirements:
- Use Quainy brand direction: clear, structured, useful, modern builder environment.
- Use Manrope for general UI and IBM Plex Mono for labels, IDs, schemas, and technical callouts.
- Use green for primary action, graphite for serious system surfaces, blue for links/resources, coral for important risk accents, mint for supportive learning surfaces.
- Avoid hype visuals, decorative gradients, soft generic education branding, and landing-page-first design.

Deliver:
- Working local app
- Landing page
- URL analyzer
- Comment, post, and community report views
- Shareable report links
- Basic API docs
- DB migrations
- Worker setup only if async scans are implemented
- Reasoning walkthrough and learning notes
- Basic usage analytics/events
- Unit tests
- Seed/demo Reddit thread JSON
- README with setup, validation plan, and scaling notes
```
