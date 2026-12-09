# Session 4 search evaluation

On December 9, 2026, the same five queries ran twice through each public search mode against 14 synthetic books. All 30 requests returned HTTP 200, with identical rankings across the two runs per query and mode. Latency includes the HTTP round trip and reading the response body. Precision@5 divides the number of manually labeled relevant IDs in the first five positions by five. The semantic measurements used the initial index. A subsequent check against the dedicated demo index reproduced all five semantic rankings. [Raw measurements and judgments](../evidence/browser/session4-search-comparison.json) · [Dedicated index verification](../evidence/deployments/session4-demo-smoke.json)

| Query | Mode | Returned book IDs | Median ms | Precision@5 |
| --- | --- | --- | ---: | ---: |
| database | SQL substring | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 | 469.1 | 1.00 |
| database | FTS5 | 1, 2, 3, 4, 5, 7, 8, 9, 10, 11 | 468.2 | 1.00 |
| database | Vectorize | 7, 2, 3, 8, 1 | 1071.0 | 1.00 |
| SQL | SQL substring | 13 | 451.6 | 0.20 |
| SQL | FTS5 | 13 | 503.1 | 0.20 |
| SQL | Vectorize | 13, 7, 8, 3, 2 | 844.9 | 0.40 |
| Beginner books for learning databases | SQL substring | None | 465.9 | 0.00 |
| Beginner books for learning databases | FTS5 | None | 471.1 | 0.00 |
| Beginner books for learning databases | Vectorize | 2, 7, 4, 8, 3 | 815.3 | 0.60 |
| How to organize data | SQL substring | None | 463.4 | 0.00 |
| How to organize data | FTS5 | None | 488.5 | 0.00 |
| How to organize data | Vectorize | 7, 2, 1, 6, 8 | 853.6 | 0.80 |
| Books about financial reporting | SQL substring | None | 466.7 | 0.00 |
| Books about financial reporting | FTS5 | None | 503.9 | 0.00 |
| Books about financial reporting | Vectorize | None | 740.6 | 0.00 |

Vectorize returned relevant books for both natural-language queries, where both lexical modes returned empty results. For the out-of-domain financial-reporting query, all three modes correctly returned no books. The semantic path was slower on every query in this sample. Two samples per cell over a public network are sufficient to document this run and too few to estimate tail latency.

The public `mode=like` uses `instr(lower(...), lower(?))` for literal substring matching. D1's query plan scans `books`. FTS5 uses its virtual-table index, looks up matched books by integer primary key, and sorts with a temporary B-tree for BM25 and book ID. The semantic path embeds text in Workers AI, retrieves candidate IDs in Vectorize, and reads current prices and stock from D1. [D1 query plans](../evidence/sql/session4-search-plans.json)
