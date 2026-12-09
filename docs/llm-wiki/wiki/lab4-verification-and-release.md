# Lab 4 verification and release

- All four approved specifications have acceptance-criteria entries. The release build, typecheck, 42 Worker/D1 tests and 10 React tests passed. The traceability matrix records the browser scenarios still missing. [Traceability](../../traceability.md) · [CI evidence](../../../evidence/ci/session4-verification.txt)
- An isolated local browser purchase updated stock and reached processed status. The public purchase returned HTTP 403 and the remote order, item and event counts remained zero. [Browser report](../../browser-test-report.md) · [Deployment report](../../deployment-report.md)
- Two runs per query compared SQL substring search, FTS5 and live Vectorize on 14 synthetic books. The evaluation records result IDs, latency, relevance labels and D1 query plans. [Search evaluation](../../search-evaluation.md)
- Wiki lint found no unresolved local Markdown or wiki links. The earlier “No Ingest, Query, or Lint operation has been run yet” line in [[log]] records the initial state. D1 data cited in [[lab3-events-search-and-textbooks]] is historical. Refer to the deployment report for the public demo's current verification.
