# Privacy and Limits

Info Trust Engine is a market-test product. It should help users reason better, not act as an authority that decides truth.

## Privacy Defaults

- Do not store raw Reddit usernames unless a future feature explicitly needs them.
- Prefer Reddit IDs, URLs, and anonymized session data.
- Do not collect private messages or non-public Reddit data.
- Do not use the app to target, harass, report, or punish individual users.
- Generated reports and feedback events currently use in-memory development storage.

## Current Data Stored

Development build stores:

- generated report objects
- feedback events
- scan started/completed/failed events
- report viewed/export/share events

This resets when the server restarts.

## Analysis Limits

- Scores are estimates, not final truth.
- Mock evaluator is active in local development.
- External evidence retrieval is not yet implemented.
- Public Reddit JSON may return `403`; production should use Reddit API credentials or exported JSON upload.
- Community snapshots are samples, not judgments about an entire community.

## High-Stakes Topics

Use extra caution for:

- medical advice
- legal advice
- financial advice
- cybersecurity advice
- physical safety
- elections and civic processes

For these topics, reports should highlight uncertainty and recommend qualified review.

## Copy Rule

Prefer neutral language:

- "needs context"
- "unsupported claim"
- "evidence gap"
- "risky advice"

Avoid overclaiming:

- "this is false"
- "this user is lying"
- "this community is bad"

