# Implementation Plan: Events, Semantic Search, and Recommendations

## Summary
Extend the existing Worker and React app in three increments. Preserve the Core A purchase contract and use D1 for all book and order facts.

## Technical context
TypeScript, React, Wrangler, D1, Queue and Cron, Workers AI, Vectorize, Vitest and Testing Library. Extend src/, client/, migrations/, tests/ and Wrangler bindings. Repair the existing JSX build flag as part of bringing up the browser demo.

## Constitution check
Use additive migrations, constrained keys, parameterized queries and an atomic sales projection. Preserve purchase rollback and request-key replay. Verify with synthetic fixtures and live evidence where authorized. Keep purchase keys and credentials out of evidence.

## Phase 0
See [research.md](research.md) for delivery, projection and AI decisions.

## Phase 1
See [data-model.md](data-model.md), [API contracts](contracts/api.md) and [quickstart.md](quickstart.md).

## Post-design check
Inbox uniqueness and atomic aggregation protect against duplicate delivery. Derived sales can be compared with the authoritative JOIN. Rate limiting and status authorization run before sensitive work. Live cloud provisioning and verification require student approval.
