# Info Trust Engine Validation Plan

Goal: test whether users want AI-assisted Reddit discussion evaluation before building a full product.

## Primary Hypothesis

People who read Reddit for advice, technical claims, research claims, or community signals want a fast way to inspect claim quality, reasoning issues, evidence gaps, and risk before trusting a thread.

## Target Users

- Readers who already copy Reddit threads into AI tools
- Builders and developers evaluating technical comments
- Founders and creators reading advice threads
- Moderators and analysts tracking discussion quality
- Curious learners practicing evidence evaluation

## First Test Flow

1. User lands on app.
2. User pastes Reddit URL.
3. User gets first useful report without login.
4. User can inspect reasoning, claims, gaps, and questions.
5. User can share, export, or give feedback.

## Metrics

Track:

- visitor to scan start
- scan start to scan complete
- scan complete to report viewed
- report share rate
- export click rate
- useful/not useful feedback
- repeat scan intent
- community tracking interest
- extension interest
- median time to useful result

## Strong Market Signals

- Users run more than one scan.
- Users share reports.
- Users ask for browser extension or Reddit-native overlay.
- Users request community tracking.
- Moderators or analysts ask for private workflow.
- Users say they would use it while browsing Reddit.

## Weak Market Signals

- Users only view sample reports.
- Users do not run scans after seeing the landing page.
- Users understand the idea but do not return.
- Reports are viewed but not shared or marked useful.

## Current Blocker

Public Reddit JSON returned `403` from this environment. Before public validation, add one of:

- Reddit API credential flow
- uploaded/exported Reddit JSON fallback
- curated sample input mode for controlled tests

## Launch Readiness Checklist

- First screen explains value in under 10 seconds.
- No login before first value.
- Error messages explain Reddit access limits.
- Sample reports are credible and shareable.
- Metrics page captures core funnel.
- Privacy and limits are visible.
