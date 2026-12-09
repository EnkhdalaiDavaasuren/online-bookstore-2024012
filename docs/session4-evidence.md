# Session 4 evidence index

| Area | Evidence |
| --- | --- |
| Specifications 001–004 and convergence | [Acceptance traceability](traceability.md) |
| Regression and CI | [GitHub Actions run](https://github.com/EnkhdalaiDavaasuren/online-bookstore-2024012/actions/runs/48267364935) · [Build and test output](../evidence/ci/session4-verification.txt) |
| Local Chrome and D1 | [Browser report](browser-test-report.md) · [Local D1 purchase results](../evidence/sql/session4-local-purchase.json) · [Foreign keys, course join and sales projection](../evidence/sql/session4-integrity.json) |
| Search | [Evaluation, query plans and raw data](search-evaluation.md) |
| Cloudflare | [Release, restore points, and remote Queue verification](deployment-report.md) · [Public catalog screenshot](../evidence/deployments/session4-catalog.png) · [Write guard screenshot](../evidence/deployments/session4-write-guard.png) |
| Knowledge audit | [Lab 4 wiki entry](llm-wiki/wiki/lab4-verification-and-release.md) |
| Reflection | [Capstone reflection draft](reflection.md) |

The isolated Cloudflare run confirms duplicate Queue delivery, scheduled recovery, and an empty drain. Local D1 regression covers purchase concurrency and injected Queue failures. The public demo intentionally keeps purchases disabled. The reflection is available for the reviewer to personalize before submission.

## Review findings

- The acceptance matrix contains all 48 distinct criteria in specifications 001–004. It records partial coverage where browser evidence omits catalog loading and recovery scenarios. The approved specifications were used as the requirement source.
- The inherited package manifest had an invalid JSX flag and a dependency name with trailing spaces. Restoring the manifest to its tracked version recovered the build and the dependency key. The clean GitHub Actions install, build and test run independently reproduced the result.
- Chrome first failed a purchase stock assertion after the purchase had committed. The retry used the existing UTF-8 test source directly. D1 and the receipt evidence record both committed purchases.
