# Data Engineer interview series: evergreen and age-of-AI review

12 parts (0 to 11), 157 questions. Reviewed 2026-12-22 against the transcript, the scene code and primary sources.
Times are inside each part. "Re-voice ~N" is the length of the replacement line in characters.

## Verdict

The track is strong: about 98 of 157 questions test judgement, failure modes or fundamentals you need to check someone else's work, and most answers already contain the bug an assistant would write. It ages in a few known places: the framing of Parts 0 and 11 ("now", "newest", "has changed"), the product questions about Airflow, Dagster and Spark's history, and two lines that newer releases have overtaken (pgvector 1.0, Airflow 3). The larger risk is what is missing: the series opens on "Design a pipeline for X" and never designs a non-AI pipeline, and it promises depth on reviewing AI-written pipeline code and then gives it one sentence.

Counts: **NOW 2, AGES 15, FINE 3** (spoken lines that name a year or a version but are sample data or stay true: 4 · 0:00, 5 · 4:59, 5 · 7:29). **KEEP 98, REFRAME 45, CUT 14.**

## The ten most valuable changes, ranked

1. **Pay off the opening question.** Part 0 opens on "Design a pipeline for X." and says "Part eleven walks one design through, end to end"; Part 11 is a RAG ingest. Add one worked design to Part 6 or 10: daily orders to a dashboard, with volume, latency, load, recovery, checks and cost. New question, ~1,200 characters.
2. **Add the AI-code review that Part 0 promises.** 0 · 1:47 `ai-more` "Part eleven covers all four in depth." The fourth topic, reviewing generated pipeline code, gets one sentence (11 · 0:48). The Analytics Engineer series has a full worked question on this (its Part 9, Q5); this series needs the same: here is the load an assistant wrote, find what a rerun, a late row and a midnight boundary do to it. ~900 characters. It could replace 11 Q1, which mostly repeats Part 0.
3. **Fix the pgvector line** (11 · 5:34 `pg-caveat`). pgvector 1.0.0, released two weeks ago, turns iterative scans on by default for HNSW, so the "trap" is no longer the default there. Re-voice ~115.
4. **Undate the AI frame** in Part 0 (1:00 to 1:47), the Part 10 bridge and the Part 11 hook and Q1. Five beats, ~430 characters.
5. **Turn two product questions into concept questions:** 10 Q2 "How does Dagster model pipelines differently from Airflow?" becomes task-centric or asset-centric; 10 Q11 "What is a sensor, and why prefer reschedule mode?" becomes how to wait without holding a worker. ~800 characters together. Most of the drawings survive.
6. **Settle the conflicts with the Analytics Engineer series** (table in section 3b). On this side: a surrogate key is not always "a number", and hashes are missing from the sequence or UUID choice.
7. **Drop the counts that will change:** "a hundred and fifty-seven questions, each answered once", "three add challenges", "a hundred and ten multiple-choice questions". Cut 0 · 2:10 and the second sentence of 11 · 9:40 (free), re-voice 0 · 1:52 (~120).
8. **Fix "This video answers twenty-two of them."** (1 · 0:19) and the bridge/hook pairs that repeat word for word once merged (section 3a). ~40 characters plus free cuts.
9. **Retire Spark-against-Hadoop** (7 Q2). It asks about a replacement that finished years ago, and calls Spark "a newer cluster engine". Keep one line: a shuffle writes to disk, the steps between shuffles stay in memory. Re-voice ~220.
10. **Teach time zones once.** Parts 0 and 11 name them as a thing to check in generated code, and no part explains them. One quick question: a day boundary in UTC against the business's day, and what a clock change does to an hourly partition. ~350 characters.

## 1. Evergreen

### NOW

| Where | Quote | Why | Replacement | Cost |
| --- | --- | --- | --- | --- |
| 11 · 5:34 `pg-caveat` | "With an approximate index, though, that filter runs after the search: the trap in question eight." | pgvector 1.0.0 (2026-12-08): "Enabled iterative index scans by default for HNSW". It keeps scanning until enough rows pass, so too few results is no longer the default outcome. ([changelog](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)) The topic page is behind too: `pipelines-for-ai.mdx:188` says "which you enable with". | "With an approximate index, though, a selective filter still costs you speed, or results: the trap in question eight." | re-voice ~115, plus the on-screen "With an approximate index, … runs after the search" |
| 10 · 1:52 `anti-parse` | "the scheduler re-parses every file about every thirty seconds, so the call runs all day and slows every parse." | In Airflow 3 a separate Dag processor parses the files, not the scheduler; the 30 seconds is still the default `min_file_process_interval`. ([processing](https://airflow.apache.org/docs/apache-airflow/3.3.1/administration-and-deployment/dagfile-processing.html), [config](https://airflow.apache.org/docs/apache-airflow/3.3.1/configurations-ref.html)) Small, but an interviewer on Airflow 3 would notice. | "Expensive work at parse time, like an API call in the DAG file: the orchestrator re-reads that file over and over, so the call runs all day and slows every parse." | re-voice ~165 |

### AGES (most important first)

| Where | Quote | Why it ages | Replacement | Cost |
| --- | --- | --- | --- | --- |
| 0 · 1:00 `ai`, 1:03 `ai-rag` | "AI has changed this interview in four ways." · "Ingestion for retrieval-augmented generation, or RAG, is now a system design prompt" | News framing. In 2029 this is simply the interview. | "Pipelines also feed AI systems, and that adds four topics." · "Ingestion for retrieval-augmented generation, or RAG, is a system design prompt: …" | re-voice ~60 + ~165; screen "What AI has changed" |
| 0 · 1:36 `ai-code` | "Some coding rounds now allow an assistant, so ask the recruiter about each one." | A snapshot of company policy in 2025-26. The advice lasts, the "now" doesn't. | "Rules on using an assistant differ from round to round, so ask the recruiter about each one." | re-voice ~90 |
| 11 · 0:26 to 0:48 `changed` | "Question one. How have Data Engineer interviews changed with AI?" | Repeats Part 0 and will date first. | "Question one. What does feeding an AI system ask of a data engineer that a dashboard doesn't?" Then the existing `changed-layer` list, which survives. | re-voice ~95 to 230; or replace the question with change 2 |
| 10 · 9:22 `next`, 11 · 0:00 `hook` | "The newest ones feed AI systems." · "The newest pipelines don't end in a dashboard." | "Newest" for about a year. | "Some feed AI systems." · "Some pipelines don't end in a dashboard." | re-voice ~60; screen "The newest pipelines" |
| 10 · 1:09 `dagster` | "Airflow is task-centric: you write the steps to run, and wire them in order. Dagster is asset-centric" | Already blurring: Airflow 3 has an `@asset` decorator that Astronomer documents as the asset-oriented way to write Dags ([docs](https://www.astronomer.io/docs/learn/airflow-asset-decorator)). The screen note "(Airflow 3 calls them assets), but its unit is still the task" also carries a version. | "Question two. What is the difference between task-centric and asset-centric orchestration? Task-centric, you write the steps to run, and wire them in order. Asset-centric, you declare the data each function produces, a table or a file, and the orchestrator works out the graph from what each one reads. Airflow grew up with the first, Dagster with the second." | re-voice ~340 |
| 10 · 7:49 to 8:15 `sensor` | "In the default poke mode, a sensor holds a worker slot the whole time it waits." | One tool's modes and default, taught as the lesson. The lesson is that waiting must not hold a worker. | "Question eleven. How should a pipeline wait for something, like a file, without tying up a worker?" Then: "A task that polls in place holds its slot the whole time it waits. Better to release it between checks, or have one process watch for everyone." Name Airflow's modes on screen. | re-voice ~400 |
| 7 · 1:29 `hadoop-spark` | "Spark, a newer cluster engine, passes data between steps in memory" | Spark is over a decade old. | "Spark, the engine that largely replaced it, passes data between steps in memory" | re-voice ~200 (one beat), or see change 9 |
| 0 · 2:10 `practice`, 11 · 9:40 `close-practice` | "a bank of a hundred and ten multiple-choice questions covers the whole track" · "a bank of a hundred and ten multiple-choice questions shows which rounds need work" | Site inventory. Wrong the day someone adds a question. | None needed. | cut (free) |
| 9 · 6:37 `cost` | "Most bill for the data a query scans, like BigQuery, or for the compute time it uses, like Snowflake and Redshift." | Snowflake's Adaptive Compute (GA June 2026) uses "a query-based billing model", with no size to pick ([docs](https://docs.snowflake.com/en/user-guide/warehouses-adaptive)). The two levers last, the vendor mapping won't. | "Bills come down to two things: the data your queries scan, and the compute time they use." | re-voice ~160 with the question; vendor names on screen |
| 9 · 5:40 `cl-pair` | "In practice, partition by date, then cluster by the next column queries filter on, like region." | Databricks recommends liquid clustering for "all new tables", and it can't be combined with partitioning ([docs](https://docs.databricks.com/aws/en/delta/clustering)). Snowflake places its own micro-partitions. | "A common layout partitions by date, then clusters by the next column queries filter on, like region. Some engines pick the layout for you, but the goal is the same: skip what can't match." | re-voice ~185 |
| 1 · 1:53 `qualify-where`; 1 · 9:10 `r-pivot-clause` | "DuckDB, BigQuery, Snowflake and Databricks support it. Postgres and my sequel don't, so there you keep the subquery." · "Snowflake, Sequel Server and DuckDB also have a pivot clause. Postgres doesn't." | Support lists. True on PostgreSQL 19 (run), but a QUALIFY patch for Postgres is under review ([commitfest](https://commitfest.postgresql.org/61/6954/)). | "Many analytical engines support it. Where yours doesn't, keep the subquery." · cut the pivot beat | re-voice ~75 · cut (free) |
| 11 · 9:00 `backfill-price` | "Embedding prices are cents per million tokens, so the bill is tens to hundreds of dollars; the days are the real constraint." | A price. The formula in the beat before it does the work. | "Check the price before you start, but the days are usually the real constraint." | re-voice ~80, or cut (free) |
| 8 · 2:05 `group-scale` | "Parallelism stops at the partition count." | Kafka 4.2's share groups lift this limit, giving up per-partition order ([release](https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/)). True for a consumer group, which is what the beat is about. | "In a consumer group, parallelism stops at the partition count." | re-voice ~65 if split; 1:15 `parts-cap` can stay |
| 11 · 3:27 `switch` | "Everything gets re-embedded. Each model has its own space" | Left on purpose in the December review. The Voyage 4 models share a space ([MongoDB](https://www.mongodb.com/products/updates/the-voyage-4-series-now-available)), and more families may follow. | "Unless both models are documented to share a space, everything gets re-embedded." | re-voice ~180 (whole beat) |
| 6 · 3:41 `cdc-debezium`; 10 · 5:00 `quality` | "The common tool for it is Debezium." · "dbt tests, Great Expectations and Soda all run them." | Tool lists that add nothing to the answer. | None needed. | cut (free); also the "Run by" line on screen |

**Looked at and left alone.** 2 · 3:47 `cluster-pg`: Postgres's `CLUSTER` still works on 19 (run), though the docs now call it equivalent to `REPACK … USING INDEX`; change it only if the part is voiced again. 9 · 3:45 "Snappy, the default" is DuckDB's default in a DuckDB measurement. 7 · 4:30's latency ratios are the classic round numbers; modern hardware narrows them, the order holds.

## 2. Age of AI, question by question

The quick rounds are not numbered aloud in this series, so a quick question can be cut for the price of the count in that part's `plan` and `rapid-in` beats.

### Part 1, SQL patterns: 9 keep, 7 reframe, 6 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 rank, dense rank, row number | REFRAME | Recall. Start from ties: "this top-ten list came back with thirteen rows, why?" The answer survives. |
| 2 latest row per key | KEEP | The tie is exactly the bug to look for in a generated query. |
| 3 qualify | REFRAME | Engine trivia. Fold into Q4 as "why can't WHERE do this?" |
| 4 logical clause order | KEEP | Needed to read any query. |
| 5 WHERE against HAVING | REFRAME | Show a query that filters groups row by row, ask what it gets wrong or wastes. |
| 6 window frames | KEEP | A silent wrong total from a default nobody wrote. |
| 7 seven-day average | KEEP | Best in the part: the usual answer is wrong when days are missing. |
| 8 date spine | KEEP | Missing rows are invisible in the result. |
| 9 gaps and islands | KEEP | The duplicate login that merges two streaks is what makes it worth asking. |
| 10 rows in one table and not another | KEEP | NOT IN returns nothing and no error. |
| 11 recursive CTE | REFRAME | Syntax. Ask how it ends, and what a loop in the data does. |
| Quick: UNION or UNION ALL; running total | KEEP | Cost, and the default-frame bug. |
| Quick: find duplicates; lag and lead; join types | REFRAME | Ask for the row count you expect, then what a duplicate or a missing day does to it. |
| Quick: CTE or subquery; pivot; ntile; percent rank and cume dist; coalesce; cross join | CUT | Lookup answers an assistant gives instantly. |

### Part 2, SQL performance: 8 keep, 2 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 slow query; 2 read a plan; 3 indexes; 4 covering index | KEEP | Diagnosis from evidence, all on real plans. The stale-statistics case in Q2 is excellent. |
| 5 clustered or non-clustered | REFRAME | Engine trivia. Ask why the same query reads twenty pages or one. The pages demo survives. |
| 6 partition pruning; 7 correlated subquery; 8 joining large tables; 10 materialized view | KEEP | Trade-offs, plus "read the plan before you rewrite". |
| 9 isolation levels | REFRAME | A list as asked. "Two jobs update one balance, what can go wrong?" keeps the drawing. |

### Part 3, Dimensional modeling: 10 keep, 4 reframe, 1 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 facts and dimensions | REFRAME | A definition. Borrow the AE series' test: would you aggregate this column, or group by it? |
| 2 star or snowflake; 3 grain; 4 grain mismatch; 5 normalize or denormalize | KEEP | Grain mistakes are the commonest error in generated SQL, and nothing reports them. |
| 6 normal forms | REFRAME | Give a table, ask what an update breaks. |
| 7 OLTP or OLAP | REFRAME | Asked again in Part 9. Keep one: "can we run this report on the app's database?" |
| 8 surrogate keys; 9 three fact types; 10 additivity | KEEP | "Pick by the question" is the right framing. |
| Quick: conformed dimension; wide or narrow; date dimension | KEEP | Each names what goes wrong without it. |
| Quick: measure or metric | REFRAME | Two teams, two numbers, one word. Also conflicts with the AE series. |
| Quick: bus matrix and data mart | CUT | Planning vocabulary. |

### Part 4, Tracking change: 8 keep, 5 reframe, 2 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 preserving history; 2 Type 2 in practice | KEEP | Which past a report should tell is a business decision. |
| 3 Type 0; 4 Types 4 and 6 | REFRAME | Nobody needs the numbers. "Report the order as it was and as it is now" keeps the Type 6 figure. |
| 5 late dimension member; 6 snapshot or insert-only; 7 bridge; 8 many-to-many | KEEP | Silent loss, and silent double counting. |
| 9 data vault | REFRAME | Ask when all those joins are worth it; the answer already says. |
| Quick: factless fact; sequence or UUID key | KEEP | Who didn't come, and a measured cost. |
| Quick: role-playing dimension; mini-dimension | REFRAME | Ask the problem first, name the pattern last. |
| Quick: degenerate; junk dimension | CUT | Vocabulary checks. |

### Part 5, Python: 10 keep, 6 reframe, 2 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 generator or list; 3 file too big for memory; 4 large CSV | KEEP | Memory reasoning with measurements; the mean of means is a real review catch. |
| 2 generator pipelines | REFRAME | Mostly Q1 again. Ask when the list is the better choice. |
| 5 iterable or iterator | REFRAME | Lead with "Four counted, zero loaded, and no error." and ask why. |
| 6 why set lookups are order one | KEEP | Explains the slow loop. |
| 7 dedupe in memory; 8 latest per key in pandas; 9 join in memory; 10 batches | REFRAME | Typing exercises now. Each already contains a bug: the tie, the missing user, i-slice on a list that never ends. Show the code, ask for the bug. |
| 11 retries; 12 idempotent transform; 13 messy records; 14 malformed numbers | KEEP | What must not be retried, what doubles, what vanishes. |
| Quick: pandas or generators; pitfalls | KEEP | Choice, and a review checklist. |
| Quick: aggregate a stream; group by | CUT | Syntax. |

### Part 6, Pipelines: 7 keep, 3 reframe, 1 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 batch or streaming; 2 idempotent; 4 CDC; 5 schema evolution; 6 source changes | KEEP | The core of the job. Q5's column that silently disappears is the best moment in the part. |
| 3 ETL or ELT, "why did ELT become the default" | REFRAME | Ask "what would make you transform before loading?" The ending already answers it. |
| 7 medallion layers | REFRAME | Vendor names for raw, clean and serving. Keep "fix it and rebuild". |
| 8 Lambda or Kappa | REFRAME | Named architectures fade. "How do you reprocess history without writing the logic twice?" lasts, and the answer survives. |
| Quick: fan-out; lineage | KEEP | Blast radius. |
| Quick: dbt | CUT | A product description. |

### Part 7, Distributed processing: 10 keep, 5 reframe, 2 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 MapReduce model; 5 partitions; 7 shuffle; 8 stages; 9 skew; 10 broadcast join; 11 sort-merge join; 14 caching | KEEP | True of any engine that splits work. "a stage of sixty-nine tasks is slow half the time" will outlive Spark. |
| 2 Spark against Hadoop | CUT | A migration that is over. |
| 3 transformation or action; 4 lazy evaluation; 6 narrow or wide | REFRAME | Merge into "this job read its source twice, why?" |
| 12 group by key or reduce by key | REFRAME | An older API. The lesson is combine before you shuffle. |
| 13 fault tolerance | REFRAME | "An executor dies an hour in. What is lost?" |
| Quick: collect; pushdown | KEEP | A real outage, and a real saving. |
| Quick: RDD or DataFrame | CUT | Settled. |

### Part 8, Streaming: 11 keep, 4 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 topics, partitions, offsets; 4 committing offsets | REFRAME | Definitions that Q2 and Q5 then use. Fold them in. |
| 2 partition count; 3 consumer groups; 5 delivery guarantees; 6 idempotent consumer; 7 exactly-once | KEEP | "The guarantee stops at Kafka's edge" is the answer interviewers want. |
| 8 event time; 9 watermark; 10 late data; 12 backpressure | KEEP | Trade completeness against delay, with numbers. |
| 11 window types | REFRAME | Give a business question, ask which window. |
| Quick: stream joins; dead-letter queue | KEEP | Judgement. |
| Quick: log compaction | REFRAME | "Rebuild every user's current profile from a topic." |

### Part 9, Warehousing: 6 keep, 3 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 OLTP or OLAP storage | REFRAME | The second time this is asked. Open on Q2. |
| 2 columnar; 4 compression; 5 partition key; 6 clustering; 7 small files; 8 cost | KEEP | Measured, and the reasoning moves to any vendor. |
| 3 Parquet, ORC and Avro | REFRAME | Ask which format for a log and which for a report; ORC can go to the screen. |
| 9 lake, warehouse or lakehouse | REFRAME | Marketing words that are merging. "What does a transaction log over files give you?" lasts. |

### Part 10, Orchestration: 11 keep, 3 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 orchestrator or cron; 3 anti-patterns; 4 retries; 6 backfill; 7 quality checks; 8 circuit breaker; 9 SLA; 10 freshness | KEEP | The strongest part for this goal: failure, recovery and trust. |
| 2 Dagster or Airflow; 11 sensors | REFRAME | See change 5. |
| 5 retries, backfills, reruns | REFRAME | Give three incidents, ask which one each needs. |
| Quick: dependencies between pipelines; alerts; observability | KEEP | Operating judgement. |

### Part 11, Pipelines for AI: 8 keep, 3 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 how interviews have changed | REFRAME | See AGES. Better used for change 2. |
| 2 RAG ingestion; 3 chunking; 4 keeping fresh; 5 switching models | KEEP | Old habits on new data: stable ids, hashes, deletes, blue-green. |
| 6 exact or approximate search | REFRAME | Keep recall against cost and the simulation; HNSW and IVF can move to the screen. |
| 7 pgvector or a dedicated database | REFRAME | Make it "the database you have, or a specialist one?" "what evidence would change your mind" is the part that lasts. |
| 8 filters; 9 hybrid search; 10 access and deletion; 11 backfill cost | KEEP | Q10 is the most durable question in the part. |

### Gaps, ranked (all 12 parts checked)

1. **A complete pipeline design that isn't RAG.** Asked at 0 · 0:00 and never answered. Requirements, sizing, latency, layout, recovery, cost.
2. **Reviewing AI-written pipeline code, worked through.** Named in Parts 0 and 11, never shown.
3. **"The number on the dashboard is wrong."** Freshness, lineage and alerts are each covered, but nothing walks from symptom to cause to repair: who to tell, how far bad data spread, what to replay, how to prove it is fixed.
4. **Testing and shipping a pipeline change.** Data checks are covered in Part 10; tests of the code, CI, a shadow run beside the old version, and comparing outputs in a migration are not.
5. **Time zones, and personal data outside RAG.** Two short ones. Day boundaries are never taught. Deleting one person's data is answered only for a vector index, not for warehouse history, event logs and backups.

### Part 0 and Part 11: durable or snapshot

| Claim | Judgement |
| --- | --- |
| 0:11 "Interviewers probe four things, from the query down to the files." and the four lists | Durable. |
| 0:00 "Design a pipeline for X." as the typical prompt | Durable, and it needs an answer in the series. |
| 1:03 to 1:27: RAG ingestion, vector search, governance | The topics are durable as data engineering. "RAG" is a 2023-26 label; say "documents an assistant searches" beside it once. |
| 1:36 AI-written code "needs review for idempotency, time zones and schema drift" | Durable, and the best line in the part. |
| 1:36 and 11 · 0:48 "Some coding rounds allow an assistant" | Snapshot. Policies are split today and moving. |
| 2:21 "Nearly every loop has hard sequel, so the series starts there." | Probably durable, but unsourced. "Most loops" is safer if that beat is touched. |
| 11 · 0:26 "The core hasn't: sequel, modeling, and batch and streaming design." | Durable. |
| 11 · 9:30 "load incrementally, write idempotently, and make a delete really delete" | Durable. An ideal last line; end the video there. |

## 3. As one merged video

### 3a. Inside the series

| Where | Quote | Problem | Fix |
| --- | --- | --- | --- |
| 1 · 0:19 `plan` | "This video answers twenty-two of them." | The merged video answers 157. | "This part answers twenty-two of them." re-voice ~37 |
| 0 · 1:47 `ai-more` | "Part eleven covers all four in depth." | Not the fourth, which gets one sentence. | Change 2, or "Part eleven works through them." re-voice ~32 |
| 0 · 1:52 `series` | "eleven videos and a hundred and fifty-seven questions, each answered once" | One video now, and some are answered twice (below). | "This series follows the track in eleven parts. Sequel and data modeling take two parts each." re-voice ~92 |
| 2 · 8:04 then 3 · 0:00 | "A fast query starts with tables shaped for it. Next: dimensional modeling." then "A fast query starts with tables shaped for it." | The same sentence twice in ten seconds. | Cut the sentence from the Part 3 hook (free) |
| 10 · 9:22 then 11 · 0:00 | "The newest ones feed AI systems." then "The newest pipelines don't end in a dashboard." | Same line back to back, and both dated. | See AGES |
| 3 · 4:24 and 9 · 0:42 | "Question seven. What is OLTP versus OLAP, and how does schema design differ?" and "Question one. What is OLTP versus OLAP, and how does storage differ?" | Same question, near-identical definitions. | Accept it, or reword 9's question: "Question one. Why do the app's database and the warehouse store the same rows differently?" re-voice ~90; the answers fit as they are |
| 5 · 7:41 to 8:18 and 10 · 2:29 to 3:24 | "Model six clients failing in one outage" and "Model a thousand on one backoff schedule" | Backoff, jitter and the retry storm taught twice, each with its own model. | Keep both answers, cut the jitter model from Part 5 (free) or accept it |
| 5 · 8:42, 6 · 1:13, 8 · 3:45, 10 · 2:10 and 3:55 | "It ends in the same state however many times it runs" · "running it twice leaves the same final state as running it once" · "that don't end the same however often they run" | Idempotency defined four or five times. The repetition fits the subject, but the definition is needed once. | Trim 10 · 2:10 if that part is touched |
| 2 · 4:11 and 9 · 4:03 | "What is partition pruning?" and "What is partitioning, and what makes a good partition key?" | Overlap, but one is about the plan and the other about the key. | Leave |
| 11 beats, e.g. 1 · 0:39 | "Here are the page's twenty-four players" | "The page" means nothing to someone watching one video on GitHub. | Screen only: one note in Part 0, "the page: this topic's page on dataslope.com". Change the voice only when a beat is re-voiced anyway. |

"Part six shows how." (10 · 3:55) and every other part and question reference I checked point to the right place. All "Next:" lines name the right part.

### 3b. Against the Analytics Engineer series

The two tracks share many questions, often with the same example (a $5 shipping fee that sums to fifteen, a balance that sums to forty-eight hundred, customer seventy-seven's order). That is fine for two separate videos. These are the places where they disagree:

| Topic | Data Engineer says | Analytics Engineer says | Recommendation |
| --- | --- | --- | --- |
| Late-arriving dimension (same order, same $700 of $1,110) | 4 · 4:15 "insert a placeholder row for seventy-seven, its city unknown and flagged inferred". The shared unknown row "works too, but then every one of those facts has to be re-keyed later." | 2 · 4:58 "Load it against an unknown member, key minus one", then re-key. The other way is "to hold the facts back". The placeholder row is never mentioned. | **The clearest conflict.** Both methods work, but each series recommends what the other plays down or leaves out. DE's covers more: it gives both and names the cost of re-keying. Change AE. |
| What a surrogate key is | 3 · 5:22 "A surrogate key is a number the warehouse makes up." 4 · 8:38 "The other choice is a UUID" | 1 · 2:59 a hash of the natural key; "hashes suit projects that rebuild often" | DE: "A surrogate key is one the warehouse makes up" (~120) and "Another choice is a UUID" (~270 beat), with "or a hash of the natural key" on screen. A sequence or random UUID changes on a rebuild; a hash doesn't. |
| Measure or metric | 3 · 8:48 "A measure is a raw column on a fact table, like revenue." | 8 · 8:10 "A measure is a raw aggregate on one table, like the sum of amount." | Pick one. Suggest "A measure is a number you add up from one table, like the sum of revenue." DE re-voice ~150 |
| Partitioning the same million rows | 9 · 4:14 "Here the year goes into one folder per month: twelve files.", shown as the good layout | 6 · 6:38 "Even by month, each file is tiny. At this size, don't partition at all." | AE is right, and DE's own 128 megabyte target agrees. DE screen note: "a demo; a real table this small needs no partitions". Free. |
| Where qualify runs | 1 · 2:14 after SELECT and the windows, then "DISTINCT, ORDER BY and LIMIT" | 5 · 3:11 "so it runs last" | DE is right. Change AE. |
| "Snapshot" | 4 · 5:02 "A snapshot keeps one row per order, its state now." It "can't rebuild the log" | 2 · 3:28 a dbt snapshot records every version | Two meanings of one word. AE screen note: "not the snapshot fact table". Free. |
| "Watermark" | 8 · 5:59 the engine's estimate that events have arrived | 4 · 1:32 "the latest timestamp already loaded" (also DE 11 · 1:23) | Same treatment: a screen note in DE Part 11. Free. |

## Cost

Priority changes 3 to 9 come to very roughly 2,300 characters, counting replacement lines only; a beat that is voiced whole costs a little more. The three new questions (changes 1, 2 and 10) come to about 2,450.
