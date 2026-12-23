# Data Engineer: cuts and wording fixes, handed back

All twelve parts changed. "(kept)" is a sentence cut free from its kept take. Beat ids marked (new) come from splitting a beat.

## Spoken changes

| Part | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| 0 | probe-design, probe-parts | ...The series builds each layer, and Part eleven walks one design through, end to end. | (kept) + "The series builds each layer, and Part eleven walks through one design: a pipeline that feeds an AI assistant." | Top ten 1: stop promising a full ordinary design; say what Part 11 does |
| 0 | ai | AI has changed this interview in four ways. | AI adds four topics to this interview. | News |
| 0 | ai-rag | ...is now a system design prompt:... | ...is a system design prompt of its own:... | "now" |
| 0 | ai-rules (new) | Some coding rounds now allow an assistant, so ask the recruiter about each one. | Rules on using an assistant differ from round to round, so ask the recruiter about each one. | "now"; true either way the rules go |
| 0 | ai-more | Part eleven covers all four in depth. | Part eleven works through the first three. | Top ten 2: no part works a code review |
| 0 | series | This series follows the track: eleven videos and a hundred and fifty-seven questions, each answered once. ... two videos each. | This series covers all of it in eleven parts. Sequel and data modeling take two each. | "videos", site count |
| 0 | series-how | Each video works through... | Each part works through... | "video" |
| 0 | practice | Every topic page has concept checks... | (cut) | Website content |
| 1 | plan | This video answers twenty-two of them. | Here are twenty-two of them. | "this video" |
| 1 | rank-players, rank-ties | Here are the page's twenty-four players, ordered by score. Four of them tie at eighty. | Take twenty-four players, ordered by score. / (kept) | "the page" |
| 1 | qualify-where, qualify-else | ...Postgres and my sequel don't, so there you keep the subquery. | (list of engines kept) + "Where your engine doesn't, keep the subquery." | A negative claim about two engines can expire |
| 1 | r-pivot-clause | Snowflake, Sequel Server and DuckDB also have a pivot clause. Postgres doesn't. | (cut) | Vendor list |
| 1 | r-pivot-dyn | ...the case version takes dynamic sequel. | If the values aren't known in advance, that takes dynamic sequel. | "The case version" had nothing left to contrast with |
| 1 | next, next-topic | ...The same queries get harder when the table is too big to scan. Next: ... | Every table here held a few dozen rows. / Next: sequel performance. | Part 2 opens on the same idea |
| 2 | hook-table | ...so every plan in this video can be run again. | ...so every plan here can be run again. | "this video" |
| 2 | next, next-topic | ...A fast query starts with tables shaped for it. Next: ... | (first sentence kept) / Next: dimensional modeling. | Part 3 opens on those exact words |
| 3 | surrogate | A surrogate key is a number the warehouse makes up. | A surrogate key is a key the warehouse makes, a number or a hash. | Agrees with the AE series and dbt practice |
| 3 | versions-keys (new) | The page's dimension keeps both,... | The dimension keeps both,... | "the page" |
| 3 | r-date-here (new) | On the page's orders, revenue by... | Here, revenue by... | "the page" |
| 3 | r-metric | A measure is a raw column on a fact table, like revenue. | A measure is a raw number from one table, like total revenue. | Agrees with the AE series |
| 3 | r-metric-teams | On the page's orders, it's a hundred eighty-six dollars... | On one set of orders, average order value is a hundred eighty-six dollars with holidays and a hundred sixty-three without. Two teams could each report one. | "the page" |
| 3 | next, next-history | ...But customers move and products get renamed, so the model has to keep history. | (first sentence kept) / Next: modeling history. | Part 4 opens on it |
| 4 | r-uuid-other (new) | The other choice is a UUID,... | Another choice is a UUID,... | A hash is a third (Part 3 says so) |
| 4 | next, next-topic | ...Loading the model takes code. Next: ... | (first sentence kept) / Next: Python for data engineering. | Part 5 opens on it |
| 5 | gen-parser (new) | The page's parser reads... | This parser reads... | "the page" |
| 5 | retry-herd, retry-herd-name, retry-jitter | Then add jitter. Model six clients failing in one outage... That's a thundering herd. Wait a random time up to each delay instead, and their retries spread out. | Then add jitter, a random part of each wait, so clients that failed together don't all come back together. | Top ten: jitter is simulated twice; Part 10 keeps the simulation |
| 5 | idem-upsert, idem-upsert-run | Write by key instead. The page's upsert sets... | (kept) / This upsert sets... | "the page" |
| 5 | next | Put these together, run them every night on a schedule, and one script has become a pipeline. Next: ... | Next: pipelines and systems. | Part 6 opens on it |
| 6 | idem-blind | Here the page's events table loads... | Here an events table loads one day at a time. | "the page" |
| 6 | cdc-debezium | The common tool for it is Debezium. | (cut) | Tool name that ages |
| 6 | next, next-topic | ...When a day of events outgrows it, the work has to split across many. Next: ... | Every example here ran on one machine. / Next: distributed processing. | Part 7 opens on it |
| 7 | hadoop, hadoop-disk, hadoop-spark, hadoop-cache | Question two. How is Spark different from classic Hadoop MapReduce? Hadoop, the open-source MapReduce system, writes its results to disk between every map and reduce. Spark, a newer cluster engine, passes data between steps in memory; only a shuffle writes to local disk. ... | Question two. In a distributed job, what goes to disk, and what stays in memory? Early systems, like Hadoop, wrote every step's result to disk, and the next step read it back. Spark, the engine in the rest of these questions, passes data from step to step in memory. Only a shuffle still writes to local disk. Cache a dataset, ... (kept) | Top ten: product comparison to concept |
| 7 | hadoop-api | It also adds DataFrames, sequel and streaming, and optimizes whole queries. | (cut) | Product feature list |
| 7 | stage-tail | From the page's fan-out chart: if each task... | If each task... | "the page" |
| 7 | bc-model | The page's case: a two terabyte... | Take a two terabyte... | "the page" |
| 7 | next, next-topic | ...In streaming, it never does. Next: ... | (first sentence kept) / Next: streaming and messaging. | Part 8 opens on it |
| 8 | plan | ...most on one small stream of the video's own, twelve clicks... | Fifteen questions. Twelve are worked through, most on one small example stream: twelve clicks from four users. Then three quick ones. | "the video's own" |
| 8 | group-limit (new) | Parallelism stops at the partition count. | In a consumer group, parallelism stops at the partition count. | Kafka 4.2's share groups lift that limit |
| 8 | next | Every one of these streams lands somewhere,... Next: ... | Next: data warehousing and storage. | Part 9 opens on it |
| 9 | hook, hook-sales, hook-files | Here are a million sales, made up for this video, written twice. | Here are a million made-up sales, written twice. | "this video" (other sentences kept) |
| 9 | rows | Question one. What is OLTP versus OLAP, and how does storage differ? | Question one. Why do the app's database and the warehouse store the same rows differently? | Part 3 already asks OLTP versus OLAP |
| 9 | cols-three (new) | The page's query names three of six:... | The revenue query names three of six:... | "the page" |
| 9 | part-small (new) | (nothing) | And a million rows is too small to split outside a demo. Wait until each folder would hold about a gigabyte. | The AE series says don't partition a small table |
| 9 | cl-pair | In practice, partition by date, then cluster by the next column... | A common layout partitions by date, then clusters by the next column queries filter on, like region. Some engines pick the layout for you, but the goal is the same: skip what can't match. | Automatic clustering is becoming the default in several engines |
| 9 | cost, cost-two | Most bill for the data a query scans, like BigQuery, or for the compute time it uses, like Snowflake and Redshift. | (question kept) / Mostly two things: the data your queries scan, and the compute time they use. | Vendor billing changes |
| 9 | next-round | Keeping it running on time is the next round. Next: ... | Next: orchestration and reliability. | Said twice |
| 9 | lake-gives | (unchanged words) | (unchanged words) | Re-voiced only because the lexicon says ACID as "acid" since this part was last narrated |
| 10 | dagster, dagster-why, dagster-both | Question two. How does Dagster model pipelines differently from Airflow? Airflow is task-centric... Dagster is asset-centric... It also has stronger typing and testing primitives. | Question two. What is the difference between task-centric and asset-centric orchestration? Task-centric means you write the steps to run, and wire them in order. Asset-centric means you declare the data each function produces, a table or a file, and the orchestrator works out the graph from what each one reads. (lineage line kept) Airflow grew up task-centric, Dagster asset-centric, and each can do some of the other. | Top ten: product to concept (Airflow 3 has assets) |
| 10 | anti-parse | ...the scheduler re-parses every file about every thirty seconds, so... | ...the orchestrator re-reads that file over and over, so... | A default as a fact |
| 10 | kinds-safe, kinds-part | All three are safe only on idempotent tasks, which end the same however often they run. Part six shows how. | All three are safe only on idempotent tasks. / (kept) | The definition is told four times in the merged video; Question 3's telling stays |
| 10 | quality | ...dbt tests, Great Expectations and Soda all run them. | (sentence cut) | Tool list |
| 10 | sensor, sensor-poke, sensor-release, sensor-watch | Question eleven. What is a sensor, and why prefer reschedule mode? ... In the default poke mode, ... Reschedule mode releases the slot between checks. Use it, or a deferrable sensor, for anything that waits more than briefly. | Question eleven. How should a pipeline wait for something without tying up a worker? (definition kept) If it polls in place, it holds a worker slot the whole time it waits. (pool line kept) Better to release the slot between checks. (five minutes line kept) Or let one process watch for every sensor at once, and none of them holds a slot. | Top ten: product setting to concept |
| 10 | next, next-topic | ...The newest ones feed AI systems. Next: ... | All of these pipelines feed tables and dashboards. / Next: pipelines for AI. | "newest"; Part 11 opens on it |
| 11 | hook | The newest pipelines don't end in a dashboard. | Some pipelines don't end in a dashboard. | "newest" |
| 11 | changed, changed-layer, changed-verify | Question one. How have Data Engineer interviews changed with AI? The core hasn't:... On top: system design for AI data... And AI in your own workflow. Some coding rounds allow an assistant, and grade how you check its code:... | Question one. What does an AI system need from your pipeline that a dashboard doesn't? The core is the same: sequel, modeling, and batch and streaming design. On top, it needs unstructured data, PDFs and tickets, parsed into clean text. A vector index, kept fresh as they change. And a filter on who may read what. And if an assistant writes the pipeline code, check what a quick read misses: idempotency, partition overwrites, time zones, schema drift. | News, and it repeated Part 0 |
| 11 | fresh-run, fresh-gone | In the page's example, doc one, chunk one... | Here, doc one, chunk one changed, and doc three is new: embed those two. / (rest kept) | "the page" |
| 11 | switch, switch-all | Everything gets re-embedded. Each model has its own space, so... | (question kept) / Everything gets re-embedded, unless both models are documented to share a space. Usually each has its own, so a new model's query can't be compared with old documents. | Shared-space model families exist (the page says so) |
| 11 | pg-caveat | With an approximate index, though, that filter runs after the search: the trap in question eight. | With an approximate index, though, check when that filter runs. After the search, it can leave you short: the trap in question eight. | pgvector's HNSW index keeps scanning by default since 1.0.0 |
| 11 | backfill-price | Embedding prices are cents per million tokens, so the bill is tens to hundreds of dollars; the days are the real constraint. | Check the price before you start, but the days are usually the real constraint. | A price |
| 11 | close-practice | That closes the series. Every topic page has concept checks, and a bank... | (cut) | Website content; the habits line is the better last line |

## On-screen-only changes

- Part 0: kicker "AI in this interview", headline "AI adds four topics.", series headline "All of it, in eleven parts.", bar note "On each bar, the questions that part answers" (was a count of the topic pages' questions), practice row gone. The bracket's note is "Part 11 walks through one: a pipeline that feeds an AI assistant".
- Part 1: "the page's" gone from the logins, players, orders and user 1 labels; the QUALIFY note reads "Runs in" the four engines and "Anywhere else: keep the subquery from question 2".
- Part 3: surrogate key panel "a key the warehouse makes: a number or a hash", "an integer, as here (1001), or a fixed-length hash"; measure panel "a raw number from one table", `SUM(fact_orders.amount)`; two bridge notes gone.
- Part 5: titles "A parser that yields", "read_lines, with a print where it opens the file", "A keyed upsert"; "timed in CPython 3.13" without the course video's name; "As a rule of thumb, a column operation is 10-100× faster than iterrows". Question 11's six-client figure is gone; the jitter line and its reason sit under the listing. The last quick answer stays up under "Next".
- Part 6: the op-code legend no longer names Debezium.
- Part 7: question 2's title; the "Spark also adds" chip row is gone; "How often a stage is slow"; "An example" for the broadcast sizes.
- Part 8: "one small example stream"; the last quick answer (the dead-letter queue) stays up under "Next".
- Part 9: "made-up rows, six columns each"; "The query"; "the revenue query on the million sales"; "too small to split outside a demo. Wait until each folder would hold about 1 GB."; the cost panel says "like BigQuery on demand" and "like a running Redshift cluster", so neither line claims a vendor's whole price list; "A common layout".
- Part 10: question 2's columns are headed Task-centric and Asset-centric, with "Airflow grew up here, and can run on assets too" and "Dagster grew up here, and can run plain steps too"; question 11's bars are headed "Polling in place" and "Releasing the slot between checks", with Airflow's mode names in small type; "2,880 times a day at Airflow's default"; the "Run by dbt tests..." line is gone.
- Part 11: question 1's figure has three layers (documents into clean text, a vector index kept fresh, a filter on who may read what) and the four checks beside them; "(the latest time already loaded)" after "an updated-at watermark", since Part 8 uses "watermark" for something else; "A tiny space" without the course's name; the cost line has no price range; "Salary bands, by level" (was "for 2026"); "Made-up chunks and a made-up user"; the closing practice list is gone.

## Where I departed from the report

- Part 1 `qualify-else`: the report offers "Many analytical engines support it." I kept the four engines (a positive list stays true) and dropped only the claim about Postgres and MySQL, which is the half that can expire.
- Hand-offs 2 to 3 and 6 to 7: the repeated sentence is cut from the closing side, as the brief says, not from the next part's opening.
- Part 10 idempotency: the definition is trimmed in question 5, not at its first use in question 3, which needs it when the part plays alone.
- Part 10 question 2 ends "each can do some of the other", which the report's wording leaves out: without it, "grew up" sounds as if neither has moved.
- Part 7 question 2: "Early systems, like Hadoop, wrote every step's result to disk", history rather than "Spark largely replaced it".
- Part 9 `hook`: not in the report. "Made up for this video" was spoken, so I split it out.

## Not applied, and why

- Top ten 1, 2 and 10: out of scope by your note. Part 0 no longer promises 1 or 2.
- 2 · `cluster-pg`, 8 · `parts-cap`, 9 · "Snappy, the default", 7 · latency ratios: the report says leave.
- 0 · "Nearly every loop has hard sequel": the report suggests "Most loops" only if that beat is re-voiced, and it wasn't.
- 10 · `bf-tools` still names Airflow's backfill command and Dagster's partitioned assets aloud. It answers how each tool does a backfill, and neither claim is a default, a price or a version.
- 5 · `batch-builtin` "Since Python three twelve": a version, but as history, and true for good.
- 9 · `lake-gives` was re-voiced with its words unchanged. The lexicon has said ACID as "acid" since this part was last narrated, so the narrate script re-records the beat on any run. It cost 195 characters.

## Pages in `content/interview/data-engineer/` that now disagree

Contradictions:

1. `data-modeling.mdx:178`: "a system-generated identifier (auto-increment integer or UUID)". Suggest: "A **surrogate key** is a key the warehouse makes, with no business meaning: an auto-increment integer, a hash of the natural key, or a UUID."
2. `data-modeling.mdx:366-368` leads with the shared unknown row and calls the placeholder row "the other standard approach"; Part 4 (and the shared decision) lead with the placeholder. Suggest swapping the two paragraphs. The first opens: "Insert an **inferred member**: a placeholder row for that natural key, with \"unknown\" for its attributes and a flag marking it inferred, and point the fact at it." The second opens: "The simpler fallback is one **shared unknown row** (surrogate key -1)."
3. `data-modeling.mdx:453`: "A **measure** is a raw numeric column on a fact table (e.g., `revenue`, `quantity`)." Suggest: "A **measure** is a raw number from one table, like total revenue (`SUM(amount)`)."
4. `index.mdx:31`: "Pipelines for AI covers these questions in depth" follows four topics, and the fourth (AI-written code) gets one sentence there. Suggest: "covers the first three in depth."

Dated or thinner than the video, not contradictions:

5. `index.mdx:24` "## How AI has changed this interview": suggest "## What AI adds to this interview". Line 29, "some coding rounds allow an assistant. Ask the recruiter about each round.": suggest "rules on using an assistant differ from round to round, so ask the recruiter about each one."
6. `pipelines-for-ai.mdx:21` "### How have Data Engineer interviews changed with AI?": the video asks "What does an AI system need from your pipeline that a dashboard doesn't?" Line 24, "What has been added:", goes with it.
7. `data-warehousing.mdx:91-92`: add after "not-too-small partitions": "A table of a million rows is too small to partition at all: wait until each partition would hold roughly a gigabyte." Line 234, "Most warehouses bill on **data scanned** (BigQuery) or **compute time** (Snowflake/Redshift)": suggest "Cost comes down to two things: the **data your queries scan** and the **compute time** they use."
8. Headings that no longer match the video's question, facts unchanged: `orchestration-and-reliability.mdx:197` (sensor and reschedule mode), `distributed-processing.mdx:225` (Spark and Hadoop), `data-warehousing.mdx:19` (OLTP and OLAP), and `pipelines.mdx`'s Dagster question (its answer is at line 282, and says "Airflow 3").

## Checks

- tsc, eslint and check:cues: clean for all `de-*` after the last edit.
- narrate --dry-run: 0 beats left to voice in all twelve. About 5,600 characters sent in all.
- mix-sync: all twelve OK, worst +0.07 s.
- check:frames at `CHECK_SCALE=1`: all twelve exit 0, each started after that part's last scene edit.
- check.mjs: all twelve exit 0. Where `results.json` differed only in engine versions, query plans or memory peaks, the old file is back. It is really changed in de-sql-patterns (two unused queries gone) and de-pipelines-for-ai (practice counts and price range gone), and deleted in de-interview, where nothing reads it any more.
- check:sync was not run; the brief replaces it with mix-sync. No full video was rendered or listened to from start to finish.
