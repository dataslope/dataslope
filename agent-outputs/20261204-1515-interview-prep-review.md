# Interview prep review, all six tracks (2026-12-04)

A content review of `content/interview/` (61 files, about 210,000 words), one
reviewer per track, each reading its track end to end, rerunning the code, and
checking every time-sensitive claim against a primary source. It follows the
November review merged in #746 (commit 3bad0849) and does not repeat what that
fixed. The findings were then fixed the same day; "What was fixed" below
says how, and what is left for the videos.

## What was fixed (2026-12-04)

**74 of the 75 findings are fixed; one is withdrawn.** On a second look, the
dbt naming row in "Outdated" was wrong: dbt Labs' own comparison post calls
the Python line "dbt Core v1" and "dbt Core 1.13", which is what the page
says. Every other row was fixed as its "Fix" column proposes, except where
noted here:

- **Late-arriving dimensions (DE and AE banks).** The keyed answer stays the
  shared unknown member followed by a repair. The inferred-member distractor
  is replaced with a plainly wrong one (load the fact with a `NULL` foreign
  key, which an inner join then drops without an error). Both topic pages now
  teach the inferred member as the other standard approach.
- **The Data Scientist power block** prints both effect sizes: the
  standardized 0.2 it always had (393 per variant, which the
  `ds-experiment-design` video narrates as the page's), and the 10% to 12%
  lift through `proportion_effectsize` (3,835, which agrees with the formula
  block's 3,843 and with the `power-vs-n` chart).
- **The service-call circuit breaker** and its chart moved under the retries
  answer on the Data Engineer orchestration page, so the data-quality breaker
  answer no longer contradicts itself.
- **Kafka partitions** now note share groups (production-ready in Kafka 4.2)
  as the exception to one consumer per partition per group.

Code that changed and was re-run: two Python blocks (the CLT simulation and
the power block), whose prepopulated outputs were regenerated; the Data
Analyst `pct_change` query, the Data Engineer SCD2 insert and the funnel
challenge's starting data, all run on PGlite. Every repository check passes
(`check:mcq`, `check:mdx`, `check:mdx-tables`, `check:prose`,
`check:diagrams`, `check:mermaid-code`, and the code and SQL block checks on
each edited page).

### The interview videos

All 64 interview videos' `check.mjs` ran before and after the edits. Before,
63 passed; `mle-coding` failed on a timing ratio measured on the run's
machine (17.5 against a narrated "roughly forty"), and passed on the second
run. After, four failed, each on a phrase it pins from a page that was
reworded. All four now pass:

| Video | Pinned | Fix |
| --- | --- | --- |
| `ae-ai-semantic-layer` | "it restricts `ref()`, not queries." | The page's new access sentence keeps that phrase |
| `ae-dbt` | "…which in practice means `data_tests:`" | Re-pinned to the corrected sentence. The screen showed "Strict YAML: `tests:` → `data_tests:`", now false, and shows test arguments moving under `arguments:` instead |
| `mle-deep-learning` | The two old dropout sentences | Re-pinned; the narration already describes inverted dropout |
| `mle-system-design` | "Feasible only for tiny input spaces" | Re-pinned to the new explanation; the narration already says batch needs every input known in advance |

**Four narrated lines stated what a page corrected, and were re-voiced**
(about 920 characters, one beat per video). The on-screen text beside each
changed with it, and `check:sync` puts every beat of all four videos within
0.09 s of its cue:

| Video | Beat | Said | Says now |
| --- | --- | --- | --- |
| `da-sql` | `nulls-faster` | "Count of one isn't any faster: engines treat the two the same." | "Count of one is no faster, and on Postgres before version nineteen, it's a little slower." |
| `ds-ml-evaluation` | `r-r2-units` | "It has no units, so it compares across datasets." | "It has no units, so it compares models on the same data, but not across datasets." |
| `ae-dbt` | `r-v2` | "It parses and type-checks your SQL, so a misspelled column is caught at compile time, …" | "It parses your SQL, and in its opt-in strict mode, a misspelled column is caught at compile time. And it validates YAML strictly, …" |
| `ae-warehousing` | `arch-rs` | "…with distribution and sort keys you choose, …" | "…with distribution and sort keys it picks automatically unless you set them, …" |

Neither `r-v2` nor `nulls-faster` appears in a kept take (both were voiced
on their own), so splitting them would have saved nothing; each was re-voiced
whole.

**Still true, but narrower than the page now is.** Left as they are:
`de-pipelines-for-ai` (re-embed everything, without the Voyage 4 exception),
`de-streaming` (compaction, without tombstones), `de-distributed` (salting as
the fix, without partial aggregation), `de-orchestration` ("when a task
misses its target"; Airflow's Deadline Alerts are per run),
`ae-changing-dimensions` (two of the three late-arriving approaches),
`ae-metrics` (a ratio's parts as "measures", LookML's term),
`ae-ai-semantic-layer` (`private` without `protected`) and `ae-testing`
(source freshness, without v2's model freshness).

## Summary

| Track | Findings | Fix first | Outdated as of Dec 2026 |
| --- | --- | --- | --- |
| Data Analyst | 12 | 6 | 0 |
| Data Scientist | 14 | 2 | 1 |
| Data Engineer | 13 | 5 | 2 |
| Analytics Engineer | 16 | 4 | 4 |
| ML Engineer | 9 | 4 | 0 |
| Backend Engineer | 11 | 4 | 0 |
| **Total** | **75** | **25** | **7** |

In the question banks and concept checks:
- Four questions have two defensible answers: the two late-arriving
  dimension questions, ML Engineer's batch vs online serving, and Backend's
  stateful sessions.
- Two key an answer that is partly wrong: ML Engineer's attention question
  says memory is quadratic, and Data Analyst's A/B question gives numbers
  that cannot produce p = 0.001.
- Several explanations state something false about an option.

**Automated checks.** Everything already passes on these pages: question-bank
format, answer position and answer length bias, MDX structure, prose rules,
mermaid and diagrams. All 138 Python blocks and 41 SQL blocks run, and the 16
SQL and Python challenge cards pass their own tests. What follows is what
those checks cannot see.

**Freshness.** The pages are current. Almost every late-2026 claim the
November pass added was confirmed from a primary source. It also left four
errors of its own (marked † below), and one explanation in the Backend bank
that its de-duplication broke. Seven claims have gone stale or picked up an
exception since; they are listed together in "Outdated" below.

**Spot checks.** About 20 of the findings were re-checked independently of the
reviewers, by reading the lines, running the code or searching the sources.
All of them held.

### Patterns across tracks

- **Late-arriving dimensions are wrong in two banks.** Data Engineer and
  Analytics Engineer both call "insert a placeholder dimension row" a wrong
  answer that "collides when the real row arrives". That is Kimball's own
  recommended technique, the inferred member, which is overwritten in place,
  so neither question has a single defensible answer.
- **One fix reached one track but not another.** #746 corrected "dropout
  rescales at inference" on the Data Scientist track; the ML Engineer track
  still says it.
- **Explanations that say the same thing twice.** #746 removed 34 of these,
  and 10 are left: 6 in the Data Analyst bank and 4 in the Backend bank.
- **Pages and banks that disagree.** Most of the medium findings are a topic
  page and its own question bank keying opposite answers, for example ML
  Engineer's batch vs online serving and Data Scientist's t-test vs z-test.

## Fix first

These are wrong statements a candidate would be marked down for repeating, or
questions whose keyed answer is wrong or not the only defensible one.

| Track | Where | Problem | Fix |
| --- | --- | --- | --- |
| DA | `multiple-choice-questions.mdx:462` | Says a left merge "preserves the left frame's rows and cardinality". The same bank (:574-583) is about duplicates inflating the row count. | Rows survive; the count holds only if the key is unique on the right. |
| DA | `excel-and-spreadsheets.mdx:47`, `statistics-and-communication.mdx:462-464` | "VLOOKUP is slower than INDEX/MATCH". Microsoft's performance guide says VLOOKUP is about 5% faster. The bank (:1170) says "broadly comparable". | Drop the speed claim; keep left-to-right only, the hard-coded column index and the approximate-match default. |
| DA | `ab-testing-and-metrics.mdx:263-266` | A 0.05% lift on 2M users "with p = 0.001". A relative 0.05% lift gives p ≈ 0.8-0.97 at any base rate. | Use far more users and state the lift in percentage points so p ≈ 0.001 is reachable. |
| DA | `ab-testing-and-metrics.mdx:328-332` | Funnel challenge data goes from 95 users to 1,420 to 610 at later steps; a funnel cannot grow. | Make the counts non-increasing. |
| DA | `statistics-and-communication.mdx:554-559` | Firefighters "per capita" with city size as the keyed confounder; a per-capita rate already removes size. | Drop "per capita", or use the classic fire-size version. |
| DA | `advanced-sql.mdx:184-190` | The `pct_change` query does integer division on Postgres (the page's engine) and returns 0 for every change under 100%. | Multiply by `1.0` and wrap the divisor in `NULLIF(…, 0)`. |
| DS | `statistics.mdx:373-374` | "Software always uses the t-test." Proportion tests are z-tests, and the track's own experimentation page sizes with one. | Limit it to means with estimated variance; proportions use z. |
| DS | `machine-learning.mdx:496` | `LogisticRegression(l1_ratio=…)` for L1 or elastic net raises an error with the default `lbfgs` solver (checked on scikit-learn 1.9.1). | Add `solver="saga"`. |
| DE | `multiple-choice-questions.mdx:401-410`, `data-modeling.mdx:365` | Late-arriving dimension: the inferred-member distractor is Kimball's technique (see Patterns). The page also has the accuracy logic backwards. | Make that option plainly wrong or key it; mention inferred members. |
| DE | `distributed-processing.mdx:54-56` | "Overflow … returned NULL in Spark 3." With ANSI off, integer overflow wrapped around silently (checked on pyspark 4.3.0). | Separate overflow (wraparound) from cast and division by zero (NULL). |
| DE | `streaming.mdx:183-185`, bank `:1117-1118` | Log compaction "never deletes a key's latest value". A tombstone (a null value) does; this is how CDC deletes work. | Add tombstones and `delete.retention.ms`. |
| DE † | `pipelines-for-ai.mdx:180-183` | pgvector "keeps scanning until enough rows pass the filter". Iterative scans are opt-in (`hnsw.iterative_scan`, off by default). | Say they are opt-in and capped. |
| DE † | `pipelines.mdx:282` | Airflow 3 "pins each run to the DAG version it started with". That holds only with a versioned bundle such as Git; the default LocalDagBundle does not version. | Qualify it. |
| AE † | `dbt.mdx:39-41` | dbt v2 "type-checks each model, so a misspelled column is caught at compile time". The default `static_analysis: baseline` flags syntax only, as warnings; column and type checks need opt-in `strict`, which is not in dbt OSS. | Qualify it as strict mode. |
| AE † | `dbt.mdx:43-47` | v2 "means `data_tests:`". `tests:` is still a supported alias; what v2 requires is test inputs under `arguments:`. | Keep `arguments:`, `config:` and `--select` as the hard rules. |
| AE | `multiple-choice-questions.mdx:913-920` | Late-arriving dimension: same problem as the DE bank. | Same fix. |
| AE | `dbt.mdx:118` | The incremental `SyntaxBreakdown` shows `FROM this`; dbt needs `{{ this }}`. | Write `{{ this }}`. |
| MLE | `deep-learning.mdx:135-137` | "At inference … activations are scaled by (1-p)." Every framework uses inverted dropout and rescales during training. | Use the Data Scientist page's corrected wording. |
| MLE | `multiple-choice-questions.mdx:548-551` | Attention "memory scales quadratically". FlashAttention, the default kernel, is linear in memory; only compute is quadratic. The distractor's "linear growth would not be a bottleneck" contradicts the KV-cache page. | Key on quadratic compute and fix the explanation. |
| MLE | `ml-system-design.mdx:363-372` vs bank `:678-688` | The page keys online inference for a 50 ms recommender; the bank keys batch (precomputed) recommendations. A precomputed list in Redis meets 50 ms. | Add request-time context (current session or cart) to the stem. |
| MLE | `multiple-choice-questions.mdx:1368-1369` | "Nondeterministic outputs at temperature zero. > Unrelated to scheduling." Batch composition is the documented main cause (Thinking Machines, Sep 2025). | Say continuous batching is a cause of it, not a fix. |
| BE | `multiple-choice-questions.mdx:513-514` | "A resolved deadlock is a livelock." A livelock never resolves; threads keep running without progress. | Say it was temporary contention. |
| BE † | `multiple-choice-questions.mdx:723-724` | The explanation hinges on "To a degree", a phrase #746's de-duplication deleted from the text. | Restore the qualifier inside the explanation. |
| BE | `multiple-choice-questions.mdx:1078-1079`, `python.mdx:463` | "`finally` does not suppress exceptions." A `return`/`break`/`continue` in `finally` silently drops one, which is why PEP 765 added the warning the same question cites. | Add that case in both places. |
| BE | `multiple-choice-questions.mdx:457-458` | A distractor's explanation concedes it is a valid reason to prefer sessions, so the question has two answers. | Replace the distractor. |

† Written or rewritten by the November pass (#746). The Backend item is the
one its de-duplication broke.

## Outdated as of December 2026

Seven claims, each confirmed against the source cited.

| Track | Where | Was true | Now |
| --- | --- | --- | --- |
| DE | `pipelines-for-ai.mdx:132-133`, bank `:1349-1358` | Switching embedding models means re-embedding everything. | Voyage 4 models share one embedding space (Jan 2026), so there is a documented exception. ([MongoDB](https://www.mongodb.com/products/updates/the-voyage-4-series-now-available)) |
| DE | `multiple-choice-questions.mdx:969` | 200 shuffle partitions is "far too many for a small job". | AQE coalescing (on by default) merges them at runtime; it only fails to *raise* the count for a large job. |
| AE | `dbt.mdx:36` | "dbt Core names only the Python 1.x line". | **Withdrawn.** The same post calls the Python line "dbt Core v1" and "dbt Core 1.13", so the page's wording matches dbt Labs' own. ([dbt](https://docs.getdbt.com/blog/comparing-dbt-and-dbt-oss)) |
| AE | `testing-and-data-quality.mdx:109-115`, `dbt.mdx:266-268, 440-442` | Freshness is for sources, run with `dbt source freshness`. | v2 adds model freshness and a `dbt freshness` command. ([upgrade guide](https://docs.getdbt.com/docs/dbt-versions/dbt-upgrade/upgrading-to-v2)) |
| AE | `metrics-and-semantic-layer.mdx:100` | "Apache Ossie". | Still in the incubator since 2026-06-22, so "Apache Ossie (Incubating)". ([Apache](https://incubator.apache.org/projects/ossie.html)) |
| AE | `data-warehousing.mdx:33-35, 281-282` | Redshift "makes [keys] your job". | Keys default to `AUTO` under automatic table optimization; choosing them is an override. ([AWS](https://docs.aws.amazon.com/redshift/latest/dg/c_ato-enabling-disabling-monitoring.html)) |
| DS | `deep-learning.mdx:178` | "(and increasingly images)". | The one "increasingly" the evergreen pass missed. |

Related: PostgreSQL 19 (released 2026-11-19) rewrites `COUNT(1)` to
`COUNT(*)`, so the Data Analyst claim that they are identical in performance
(`sql.mdx:89-90`) is now true on 19 and false before it. That is listed under
Data Analyst below.

## Should fix

Inconsistencies, imprecise statements, and explanation-level errors.

**Data Analyst**
- `multiple-choice-questions.mdx:1247-1248`: implies `TRIM`/`CLEAN` remove non-breaking spaces; they don't (needs `SUBSTITUTE(…, CHAR(160), " ")`).
- `sql.mdx:151-154`: EXCEPT is "the equivalent of an anti-join"; it de-duplicates and matches NULL to NULL, an anti-join does neither.
- `sql.mdx:89-90`: `COUNT(1)` and `COUNT(*)` "identical performance". Only from Postgres 19; before that `COUNT(*)` is faster, and the site runs 18.
- `data-visualization.mdx:406-411`: over 12 months the "flat line" series reaches about 9,300, a visible hockey stick; fix the horizon or reuse the chart's numbers.
- `sql.mdx:301-302`: an ORDER BY alias is standard SQL, not an engine shortcut (that is GROUP BY).
- Repeated sentences in explanations at bank lines 462, 538, 1018, 1222, 1248, 1291.

**Data Scientist**
- `deep-learning.mdx:152-158, 268`: the example uses `Adam(weight_decay=…)`, which is coupled L2; the bank (:878) explains why AdamW exists. Use `AdamW`.
- `machine-learning.mdx:242`: R² is "useful for comparing across datasets"; it depends on each dataset's variance, and can go negative.
- `statistics.mdx:684-685` vs bank `:219-220`: the page prefers non-parametric tests "for small samples"; the bank rightly says the assumption decides.
- Bank `:104-105`: "non-normality calls for a non-parametric test" contradicts bank `:53` and the page.
- Bank `:1023`: ATE and ATT "diverge whenever treatment is not randomly assigned"; only when effects are heterogeneous.
- `machine-learning.mdx:436`: "ensembles fix the variance"; boosting mainly cuts bias (the same page and bank say so).
- Bank `:615-616`: PCA requires centring, not scaling.
- `deep-learning.mdx:173-174`: convolutions are translation *equivariant*; pooling adds invariance.
- `probability.mdx:238-256`: the prose describes a histogram the block never draws; print the skew instead (about 2.01 vs 0.24).
- `experimentation.mdx:39-53`: `effect_size=0.2` is Cohen's h, not a lift; use `proportion_effectsize` so it agrees with the next block.
- `sql.mdx:353`: "GROUP BY can order its output"; it can't.

**Data Engineer**
- `orchestration-and-reliability.mdx:146-149`: a service-call circuit-breaker paragraph and chart sit under the data-quality circuit-breaker answer and contradict it.
- `pipelines.mdx:352`, `orchestration-and-reliability.mdx:155`: Airflow Deadline Alerts fire when a run *hasn't finished* by the deadline, and are DAG-level (task SLAs were removed in 3.0).
- `distributed-processing.mdx:136-137`: partial aggregation already absorbs skew in sum and count; salting is for non-combinable aggregates.
- `sql.mdx:216-241`: `ROWS 6 PRECEDING` as a 7-day average assumes no missing days; the bank says so, the page doesn't.
- Bank `:1011, 1029`: "one consumer per partition" should say per *consumer* group (share groups break it).
- `data-modeling.mdx:220-231`: the SCD2 `INSERT` omits `customer_key`, giving the new version a NULL surrogate key.

**Analytics Engineer**
- `ai-and-the-semantic-layer.mdx:102-104` and bank `:681-682`: the default `protected` already blocks other projects; `private` narrows to the group, and model versions don't change access.
- Bank `:798-799`: Kimball's Type 4 is the mini-dimension, not a history table.
- `advanced-sql.mdx:44-46`, bank `:121`: the default frame includes peers (RANGE), and is the whole partition without ORDER BY.
- Bank `:692`: dbt builds the DAG from `ref()` at parse time, not from compiled SQL (where `ref()` is gone).
- Bank `:1044-1048`, `metrics-and-semantic-layer.mdx:210`: measures presented without the deprecation the page states; ratio components are metrics.
- Bank `:1140`: "the stated grain is wrong" should be "the table does not have the grain it claims".
- `data-warehousing.mdx:111`: Snowflake's Automatic Clustering only maintains tables with a clustering key.

**ML Engineer**
- Bank `:1191-1192`: float32 "is what GPUs are tuned for"; data-centre GPUs are fastest in bf16/fp16.
- Bank `:526-527`: the hallucination explanation is garbled and implies scale doesn't help.
- `statistics-and-probability.mdx:385-386`: "a small p reduces the Type I error rate"; the rate is α.
- `coding.mdx:331-332` vs bank `:1167-1168`: O(5n) vs "one pass" for argpartition; same order.
- `deep-learning.mdx:213-214` vs bank `:250`: "hundreds of millions of weights" vs the bank's correct ~150M.

**Backend Engineer**
- Bank `:749-750`: preventing phantoms "needs predicate or range locking"; MVCC snapshots do it without (Postgres REPEATABLE READ).
- Bank `:119-120`: Kahn's leftover set "is exactly a cycle"; it contains one plus everything downstream.
- `algorithms.mdx:260-264`, bank `:133`: the prose describes textbook Dijkstra, but the code shown (lazy, re-pushing) returns correct answers with negative edges, just not in O((V+E) log V).
- `algorithms.mdx:571-575`: the stable-sort recipe as written orders by first name, not last.
- `system-design.mdx:151-154`: the CAP lead-in describes the "pick two" triangle the chart below it rejects.
- `concurrency.mdx:213-215`: the free-threaded build first shipped in 3.13 (experimental); 3.14 made it supported. `python.mdx` already says so.
- Repeated sentences in explanations at bank lines 293, 564, 683, 1051.

## Checked and still current

The notable time-sensitive claims verified against primary sources:

- **Python:** 3.14 made the free-threaded build supported, and added lazy annotations, the PEP 765 warning and `InterpreterPoolExecutor`. 3.15 (released 2026-10-09) has `frozendict` (PEP 814), and the default interpreter still has the GIL.
- **pandas:** 3.0's copy-on-write, `str` dtype, removed `applymap`, and microsecond datetimes all reproduce. 3.1 (2026-10-22) deprecates `inplace` for `dropna`.
- **scikit-learn:** 1.8 deprecated `penalty=` in favour of `l1_ratio`.
- **PostgreSQL:** 18 has `uuidv7()` and skip scan. 19 (released 2026-11-19) has `WAIT FOR LSN` and `REPACK`. Still no PIVOT or QUALIFY.
- **HTTP:** QUERY is RFC 10008 (June 2026), and 422 is "Unprocessable Content" (RFC 9110). The RateLimit headers are still a draft.
- **dbt:** v2 went GA on 2026-09-16, with the licensing and naming the page describes. The Fivetran merger closed 2026-06-01. The upgrade rules and the latest semantic-layer spec match the docs, and dbt_utils 1.4.1 is current.
- **Semantic layers:** Snowflake semantic views and Databricks metric views are both current.
- **Airflow 3:** `backfill create`, catchup off by default, Deadline Alerts.
- **Streaming and lakehouse:** Kafka 4.2 share groups, Spark 4 ANSI and AQE defaults, Iceberg v3, pgvector index limits.
- **ML platforms:** Vertex AI became the Gemini Enterprise Agent Platform (Apr 2026). Triton is now Dynamo-Triton. TorchServe is archived, TorchScript is replaced by `torch.export`, MLflow uses aliases instead of stages, and A2A reached 1.0.
- **AI-assisted coding citations:** OWASP LLM Top 10 2026, Karat 2026, Stack Overflow 2025 and 2026, and both METR studies match their sources. The Google, Meta and Anthropic interview-policy citations hold; the Business Insider article itself could not be fetched, so the Google one rests on secondary coverage.
- **Worked numbers:** every probability, sample-size, KV-cache, PSI, chi-square and fan-trap figure the pages quote was recomputed and is correct.
