# Analytics Engineer interview series: evergreen and age-of-AI review

10 parts (0 to 9), 134 questions numbered aloud. Reviewed 2026-12-22 against the transcript, the scene code, primary sources, and dbt 1.12.8 and 2.0.20 run locally.
Times are inside each part. "Re-voice ~N" is the length of the replacement line in characters.

## Verdict

This is the better of the two tracks for the age of AI: grain, fan-out, late data, metric definitions and "is this number right?" are exactly what an assistant can't settle, and Part 9 is the best AI material in either series. Its weak spot is Part 3, where 14 of 20 questions are ones I would reframe or cut, most of them because they ask how a dbt feature is configured, and where dbt's 2026 release and naming are read aloud. Four lines are already wrong or overtaken, all about a named product: dbt ephemeral models, BigQuery's LIMIT, Snowflake's billing, and dbt's freshness command.

Counts: **NOW 4, AGES 15, FINE 8** (spoken lines that name a year in sample data: 1 · 8:47, 2 · 0:00, 2 · 0:51, 2 · 1:47, 2 · 2:03, 2 · 5:32, 5 · 5:26, 5 · 5:38). **KEEP 73, REFRAME 41, CUT 20.**

## The ten most valuable changes, ranked

1. **Take the dbt v2 question out** (3 · 10:31 `r-v2`): "generally available since September 2026", "still supported, and ending at one point thirteen". It is the most dated 35 seconds in either series. It is the last question of the part, so cutting it needs only `plan` and `rapid-in` re-voiced (~150). Or re-voice it as a question that lasts (~310): "How do you move a dbt project to a new major version?"
2. **Fix the four NOW lines** (table below). One is a free cut, the other three come to about 430 characters, or 560 if the freshness beat is voiced whole.
3. **Reconcile late-arriving dimensions with the Data Engineer series** (2 · 5:08). Same order, same dollars, different advice: that series recommends a placeholder row, which is never mentioned here, and calls this one's method the costlier choice. Re-voice ~250.
4. **Add a whole modeling case.** Every question here is a single concept; the interview is usually "here is a business, design the tables". A subscription company: grain, facts, dimensions, one metric, one thing that will go wrong. ~1,200 characters.
5. **Replace, don't delete, the lookup questions in Part 3.** Questions 13, 14, 16, 17 and 19 (packages, variables, docs, the project file, dbt debug) are numbered aloud, so a cut breaks the count. Put gap questions in the same slots: a slow model, a safe refactor, a disputed definition. ~300 each.
6. **Make Part 6 vendor-neutral.** Q2 becomes three things to ask of any warehouse: who sizes the compute, who lays out the data, what the meter counts. Vendor names go on screen, where a change is free. ~330.
7. **Teach "divide after summing" once.** It is taught in Parts 1, 5 and 8, six questions in all, and 8 Q15 repeats 1 Q6 almost word for word. Give Q15's slot to a new question. ~300.
8. **Cut the version stamps and the specs in motion:** "Since dbt one point five", "Since dbt one point nine", "In dbt's current spec", Apache Ossie, "dbt Labs publishes an MCP server". Mostly free.
9. **Undate Part 0:** 1:01 and 1:45, and drop the question count, which doesn't match what a viewer hears (147 against 134 numbered). ~330.
10. **Say what qualify really runs before** (5 · 3:11 "it runs last"): DISTINCT, ORDER BY and LIMIT come after it, as the Data Engineer series says. ~175.

## 1. Evergreen

### NOW

| Where | Quote | Why | Replacement | Cost |
| --- | --- | --- | --- | --- |
| 3 · 4:44 `eph-when` | "And since it isn't a table, you can't query it or test it on its own." | Wrong about testing. A `unique` test selected on its own on an ephemeral model runs, and finds the planted duplicate, on dbt 1.12.8 and on 2.0.20; `dbt show` previews the rows too. What you can't do is select from it in the warehouse ([docs](https://docs.getdbt.com/docs/build/materializations)). | None needed. Or: "And nothing is stored, so when a number looks wrong, there's no table to open." | cut (free), or re-voice ~80. Screen: drop "Can't test it on its own" |
| 6 · 3:59 `star-limit` | "And on BigQuery, a limit doesn't help: it bills the columns scanned, not the rows returned." | True only without clustering. Google: "With a clustered table, a LIMIT clause can reduce the number of bytes scanned" ([docs](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)). The part recommends clustering two questions later. | "And don't count on a limit to save money in BigQuery: unless the table is clustered, the full scan is billed anyway." | re-voice ~115; the screen's "the same scan" becomes "the same scan, unless clustered" |
| 6 · 6:53 `compute-def`, 7:02 `compute-size`, 1:19 `arch-snow` | "Snowflake bills credits per second while a warehouse runs." · "Each size up doubles that rate" · "compute clusters you define" | Still true of standard warehouses. Adaptive warehouses, generally available since June 2026, use "a query-based billing model" with no size and no suspend setting ([docs](https://docs.snowflake.com/en/user-guide/warehouses-adaptive), [release note](https://docs.snowflake.com/release-notes/2026/other/2026-06-16-adaptive-compute-ga)). | "It's the compute that runs the queries, sized apart from the storage. Billed by time, it charges for every second it runs, busy or idle." · "Where you pick a size, each step up usually doubles that rate, so a bigger one costs no more only if it finishes twice as fast." | re-voice ~260; screen adds "or per query (adaptive)" |
| 7 · 4:20 `fresh-two` | "So dbt source freshness runs before the models build." | dbt v2's docs call it a "legacy subcommand" and replace it with `dbt freshness`, which checks sources and models ([docs](https://docs.getdbt.com/reference/commands/source)). The old command still exists in 2.0.20. | "So the freshness check runs before the models build." | re-voice ~55 if split; screen label "dbt source freshness" (free) |

### AGES (most important first)

| Where | Quote | Why it ages | Replacement | Cost |
| --- | --- | --- | --- | --- |
| 3 · 10:31 `r-v2` | "It's the engine rewritten in Rust, generally available since September 2026: the main distribution is now just called dbt, and dbt Core names the Python one point x line, still supported, and ending at one point thirteen." | A release announcement. The November and December passes kept it accurate; no wording makes it evergreen. | "Question twenty. How do you move a dbt project to a new major version? Like any migration. Clear every deprecation warning on the old version first. Then build the project on both, side by side, and compare row counts and totals, model by model. And pin the version, so nobody upgrades by accident." | cut (~150 for `plan` and `rapid-in`), or re-voice ~310 and a new screen |
| 3 · 9:46 `r-version`, 4 · 3:00 `filter-micro` | "Since dbt one point five, declare versions in YAML" · "Since dbt one point nine, the microbatch strategy takes the filter out of your hands" | Version stamps on features everyone will have. | "Declare versions in YAML, each with its own SQL file." · "A microbatch strategy takes the filter out of your hands: …" | re-voice ~55 and ~235; screens "since dbt 1.5", "Since dbt 1.9, microbatch", "Unit test (dbt 1.8 and later)" (free) |
| 6 · 1:13 `arch` | "How do Snowflake, BigQuery, and Redshift differ architecturally?" · "though Redshift Serverless and RA3 nodes have moved it toward separate storage" | The most product-bound question in the series. AWS calls RA3 prior-generation since RG nodes arrived in May 2026 ([AWS](https://aws.amazon.com/about-aws/whats-new/2026/05/amazon-redshift-rg-instances-powered-by-graviton)). | "Question two. How do you tell one cloud warehouse from another? Ask three things: who sizes the compute, who lays out the data, and what the meter counts. In some, you pick a cluster and pay for its time. In others, there's nothing to size, and you pay for what each query reads." | re-voice ~290; the three vendors on screen |
| 8 · 4:46 `entities-dbt` | "In dbt's current spec, the measure is folded into a simple metric." | A spec in motion, and it muddles Q8 ("as two separate measures") and Q13. | None needed. | cut the beat (free); screen "In dbt today: inside a simple metric" |
| 8 · 10:13 `r-where` | "Apache Ossie, begun as the Open Semantic Interchange, is a vendor-neutral spec for exchanging them." | An incubating project with a new name this year. | None needed: "a definition written for one engine doesn't move to another" is the point. | cut (free) |
| 9 · 7:23 `r-connect` | "The Model Context Protocol, or MCP, is a common way to expose them, and dbt Labs publishes an MCP server." | A protocol and a vendor's current offering. | None needed; MCP stays on screen. | cut (free) |
| 0 · 1:01 `ai-why`, 1:45 `ai-ask` | "What's new is a reader. Companies put ask-your-data assistants in front of their warehouses" · "Some coding rounds allow an assistant, so ask the recruiter about each round." | "New" for a year or two; interview policy is a snapshot. | "The warehouse also has a second reader: an assistant that answers questions from it. It's only as reliable as the metric definitions underneath, and those are an analytics engineer's work." · "Rules on using an assistant differ from round to round, so ask the recruiter about each one." | re-voice ~185 + ~90; screen "How AI has changed the interview" |
| 6 · 9:26 `r-dist` | "What are distribution and sort keys in Redshift?" | One vendor's settings, which 1:38 says are picked automatically. The idea behind them lasts. | "Question thirteen. When a warehouse spreads a table across machines, what decides where a row goes?" The existing answer nearly fits as it is. | re-voice ~100 plus "A distribution key decides…" as is |
| 8 · 7:27 `r-metricflow`, 8 · 7:50 `r-lookml` | "What is the dbt Semantic Layer, or MetricFlow?" · "What is LookML, and how does Looker's semantic layer work?" | Two product descriptions beside Q5, which already teaches the idea. | Use the slots for gaps 2 and 3. | re-voice ~300 each |
| 6 · 5:51 `cluster-rule` | "So partition by date, and cluster by the high-cardinality keys your filters use." | Databricks recommends liquid clustering for "all new tables", instead of partitions ([docs](https://docs.databricks.com/aws/en/delta/clustering)); Snowflake has no partitions to declare. | "Where you choose both, partition by date, and cluster by the high-cardinality keys your filters use." | re-voice ~100 |
| 5 · 3:35 `qualify-who`, 5 · 2:58 `latest-on`, 5 · 10:07 `r-pivot` | "The cloud data platforms Snowflake, BigQuery and Databricks support it too." · "the big cloud warehouses don't have it" · "Snowflake and BigQuery have a pivot clause and Postgres doesn't" | Support lists. True on PostgreSQL 19 (run), but a QUALIFY patch is under review ([commitfest](https://commitfest.postgresql.org/61/6954/)). | "Many cloud warehouses support it too. Where yours doesn't, keep the subquery." | re-voice ~80; leave the other two |
| 7 · 6:08 `observe-watch`, 7 · 8:37 `r-packages` | "Tools like Monte Carlo or Elementary add that layer." · "What extra tests do dbt utils and dbt expectations add?" | Vendor and package names; the screen already points at a fork, `metaplane/dbt_expectations`. | None needed for the first. | cut (free); the second is a CUT below |
| 9 · 2:47 `sem-trade` | "So many teams route modeled questions through the layer" | An unsourced claim about what teams do. | "The price is coverage: the assistant can only answer what's been modeled. So route modeled questions through the layer, and fall back to text-to-SQL, clearly labeled, for exploratory ones." | re-voice ~185 |
| 0 · 2:25 `practice`, 9 · 8:22 `close-practice` | "a bank of a hundred and ten multiple-choice questions covers the whole track" | Site inventory. Wrong the day someone adds a question. | None needed. | cut (free) |
| 0 · 0:10 `hook-more`, 1 · 3:56 `hash-pick` | "usually built with dbt" · "the tool these models are usually built with" | A market-share claim that is safe for now. | "often built with dbt" | only if the beat is re-voiced anyway |

**Looked at and left alone.** dbt's commands in Part 3 (`docs generate`, `docs serve`, `debug`, `build`, `--select`, `--defer`) all still exist in 2.0.20. 5 · 7:27's "about four percent low" is a measurement of one engine and is described as one. 8 · 10:13's Snowflake and Databricks names can stay as examples.

## 2. Age of AI, question by question

Quick questions in this series **are** numbered aloud ("Question thirteen…"), so cutting one from the middle of a round breaks the count. Cut from the end of a round, or put a new question in the slot.

### Part 1, Facts, dimensions and grain: 15 keep, 4 reframe, 3 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 facts and dimensions | KEEP | "ask whether you'd aggregate it or group by it" turns a definition into a test. |
| 2 grain; 3 star or snowflake; 4 surrogate key; 5 hash or sequence key | KEEP | Q5 is outstanding: renumbering on rebuild moves an old order to another customer, and nothing fails. |
| 6 additivity; 7 stored ratios; 9 bridge table | KEEP | Wrong totals that look ordinary. |
| 8 role-playing dimension | REFRAME | Ask "revenue by month: which date?" and let the pattern be the answer. |
| 10 three fact types | REFRAME | A list. Q11 already asks the better version. |
| 11 periodic snapshot; 12 factless fact; 15 date dimension; 16 conformed dimension; 18 drilling across; 19 grain or aggregation; 20 joint bank accounts | KEEP | Each carries a specific way to get a number wrong. |
| 13 degenerate dimension; 14 junk dimension | CUT | Vocabulary. |
| 17 "confirmed versus a conformed dimension" | CUT | A question about a typo. The weakest question in either series. |
| 21 third normal form; 22 Kimball or Inmon | REFRAME | "When would you accept slower delivery for consistency?" keeps both answers. |

### Part 2, Dimensions that change: 5 keep, 4 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 Type 1; 2 Type 2 | KEEP | "in a report that already went out" is the point. The join that turns twenty-four rows into forty-four is a perfect review exercise. |
| 3 Type 3; 8 Type 0; 9 mini-dimension | REFRAME | Start from the reporting need, not the number. |
| 4 dbt snapshot | REFRAME | "Your source overwrites its rows. How do you keep history, and what will you still miss?" The answer survives whole. |
| 5 late dimensions; 6 late facts; 7 a changed measure | KEEP | Q6 and Q7 are strong and rare. Q5 needs change 3. |

### Part 3, How dbt builds a project: 6 keep, 8 reframe, 6 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 what is dbt | REFRAME | "What does a transformation framework add to a folder of SQL scripts?" |
| 2 ref and source; 4 layers; 5 materializations; 7 run, test or build; 9 environments; 18 versioning a model | KEEP | The lasting half: dependencies the tool can see, where logic lives, what a change rebuilds, failure that stops where it starts, a breaking change rolled out safely. |
| 3 lineage DAG | REFRAME | Fold into Q2: hardcode one name and see what breaks. |
| 6 ephemeral models; 8 selecting a subset; 10 custom schemas | REFRAME | Configuration. Ask for the symptom: "Alice changed a model and production's numbers came back." |
| 12 macros | REFRAME | The cents example is good; ask when repeating SQL beats a macro. |
| 15 exposures | REFRAME | "What breaks if I change this model, and who do I tell?" |
| 20 dbt v2 | REFRAME | See change 1. |
| 11 seeds; 13 packages; 14 variables; 16 docs; 17 the project file; 19 dbt debug | CUT | One prompt, or `--help`. |

### Part 4, Incremental models: 6 keep, 1 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 when incremental; 2 how rows are filtered; 4 the unique key; 5 idempotent rebuild; 6 merge; 7 full refresh | KEEP | The strongest part of the track. Each default is shown losing or doubling real rows, which is what an assistant's first draft does. |
| 3 the "this" variable | REFRAME | Syntax. Merge into Q2 as "what does the first run do?" |

### Part 5, Advanced SQL: 6 keep, 7 reframe, 6 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 window or group by; 2 parts of an OVER clause; 3 window over an aggregate; 6 running total | REFRAME | Teach through a wrong result; Q3's refused query is the model. |
| 4 latest record; 7 rows or range; 8 period over period; 9 date spine; 11 count distinct; 12 ratios from sums | KEEP | Valid SQL, wrong answer. Q8, "lag counts rows, not months", is the best of them. |
| 5 qualify | REFRAME | A question about clause order; fix "it runs last". |
| 14 the three ranks; 15 top N per group | REFRAME | Ask what a tie does to a top two. |
| 10 generate series; 13 divide by zero; 16 CTE; 17 recursive CTE; 18 pivot; 19 unpivot | CUT | Syntax. Q16 to Q19 close the round, so they can go without renumbering. |

### Part 6, Warehouses and cost: 7 keep, 6 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 cloud or traditional warehouse; 2 three vendors; 13 Redshift keys | REFRAME | Product tour. See AGES. |
| 3 OLTP or OLAP | REFRAME | "Can we run this on the app's database?" |
| 4 columnar storage; 5 select star; 6 partitioning; 7 clustering; 8 when layout hurts; 10 one big table; 11 controlling cost | KEEP | Q8 and "At this size, don't partition at all." are the judgement an assistant lacks. |
| 9 compute and billing | REFRAME | Keep "it tells you which lever cuts the bill"; drop the vendor rates. |
| 12 result cache | REFRAME | "The same dashboard is slow every morning and instant after. Why?" |

### Part 7, Testing: 14 keep, 3 reframe, 2 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 what a test asserts; 3 the four built-in tests; 4 generic or singular | REFRAME | Give the eight planted rows and ask which test catches which. The figure exists. |
| 2 a failing uniqueness test; 5 compound keys; 6 freshness; 7 CI; 8 failing in CI or production; 9 tests or observability; 10 is the metric right | KEEP | Q10 is the most relevant question in the track to AI-written models: every test passes and revenue is more than double. |
| 11 source or model test; 12 where tests live; 13 contracts; 14 severity; 15 alert fatigue; 17 unit tests; 19 fix upstream | KEEP | Operating judgement. |
| 16 package tests; 18 storing failures | CUT | Feature lookups. |

### Part 8, Metrics: 10 keep, 6 reframe, 3 cut

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 two dashboards disagree; 2 fan trap; 3 avoiding it; 4 chasm trap; 5 semantic layer; 7 summing distinct counts; 8 ratio metrics | KEEP | Q1 to Q4 are the best run of questions in the series. |
| 6 entities, dimensions, measures | REFRAME | Ask which table each number lives on; the figure survives. |
| 9 single source of truth; 10 metric drift | REFRAME | Both repeat Q1's cure. Make one of them "two teams disagree on active customer: how do you settle it?" |
| 13 measure or metric; 16 governance; 19 where the layer lives | REFRAME | Definitions; ask who may change a metric, and what happens to last year's reports. |
| 14 what a metric definition contains; 17 windowed metrics; 18 wide mart or layer | KEEP | Checklist and trade-offs. |
| 11 MetricFlow; 12 LookML; 15 additive metrics | CUT | Two product blurbs, and a repeat of Part 1 Q6. |

### Part 9, AI and the semantic layer: 4 keep, 2 reframe

| Question | Verdict | Reason |
| --- | --- | --- |
| 1 text-to-SQL over raw tables; 2 what a semantic layer changes; 4 evaluating an assistant; 5 reviewing its model | KEEP | Excellent. Three plausible revenues from eight rows is the clearest case for this job that either series makes. Q5 is the question the Data Engineer series is missing. |
| 3 "What makes a dbt project AI-ready?" | REFRAME | The advice lasts, the label won't: "What does a reader that takes everything literally need from your project?" |
| 6 how assistants connect | REFRAME | Lead with the second half: run as the user, read-only, cost limits, log everything. |

### Gaps, ranked (all 10 parts checked)

1. **A complete modeling case.** From a described business to grain, facts, dimensions, a metric and its tests. Nothing here asks for more than one decision at a time.
2. **Turning a vague request into a definition people accept.** Part 8 says to define a metric once; nothing says how to choose when finance and product disagree, or who signs off. It is the part of the job AI touches least.
3. **Changing or retiring a model safely.** Compare old and new output row by row, explain each difference, move consumers, delete. Model versions are covered; the comparison isn't.
4. **"This model takes two hours. What do you do?"** Part 6 covers cost ideas, but no question reads a query profile. The Data Engineer series has this in its Part 2.
5. **Time zones and the day boundary.** Which day an order belongs to is a definition too, and it is the likeliest reason two correct queries disagree. Not in any part, including 8 Q1's list of causes.

### Part 0 and Part 9: durable or snapshot

| Claim | Judgement |
| --- | --- |
| 0:21 to 0:46 the four things interviews test | Durable. "Then dbt itself" is tied to one tool, but describes the role fairly. |
| 0:54 "AI has added to that core, not replaced it." | Durable enough. |
| 1:01 "an assistant is only as reliable as the metric definitions underneath it" | Durable, and the thesis of the series. |
| 1:01 "What's new is a reader." 1:45 "Some coding rounds allow an assistant" | Snapshot. |
| 1:50 "Part nine covers all four in depth." | True: Q1 and Q2, Q3, Q4, Q5. |
| 9 · 2:13 "A refusal is far cheaper than a wrong number in a board deck." 9 · 5:05 compare results, not query text | Durable. |
| 9 · 2:47 "So many teams route modeled questions through the layer" 9 · 7:23 MCP | Snapshot. |
| 9 · 8:08 "An assistant can't decide either. It can only read what you wrote down, and it reads it literally." | Durable. The right last line; end the video there and cut 8:22. |

## 3. As one merged video

### 3a. Inside the series

| Where | Quote | Problem | Fix |
| --- | --- | --- | --- |
| 0 · 2:02 `series-parts` | "After this one, nine videos answer the track's other hundred and forty-seven questions, each once:" | It is one video now; 147 counts headings on the site, while the viewer hears 134 numbers; and "each once" isn't so. | "After this overview, nine parts take the track in order:" re-voice ~57 |
| 1 · 4:10, 1 · 4:56, 5 · 7:45, 8 · 5:14, 8 · 6:12, 8 · 8:47 | "So store the additive parts, gross revenue and cost of goods sold, and divide after summing." · "Sum the revenue, sum the orders, then divide" · "So store the numerator and the denominator, which do add up, and divide at the end." | One lesson, six questions. | Keep Part 1 Q7 and Part 8 Q8; reuse 8 Q15's slot; trim 5 Q12 if that part is touched |
| 1 · 4:10 and 8 · 8:47 | "What is the difference between additive, semi-additive, and non-additive measures?" and "What is the difference between additive, semi-additive, and non-additive metrics?" | The same question, same balance example. | As above |
| 1 · 4:42, 5 · 7:06, 8 · 5:36 | "Three users on Monday and three on Tuesday were four people." · "Only twelve people logged in." · "someone active on two days counts twice" | Distinct users taught three times. | Cut 8 · 5:36's first sentence (free) |
| 8 · 0:57, 6:50, 7:09 | "The cure is one shared definition" · "One definition means one place to change it" · "Define it once, under version control and review" | Three questions in one part, one answer. | Reframe Q9 or Q10 (gap 2) |
| 8 · 6:12 against 8 · 4:46 | "It keeps the numerator and the denominator as two separate measures" and "In dbt's current spec, the measure is folded into a simple metric." | The part contradicts itself. | Cut 4:46 (free) |
| 7 · screen, `HookScene`, `AssertsScene` | "more on the dbt page, answered with them" · "Also on the dbt page: How do dbt tests work?" | The website's bookkeeping, meaningless in a video. | Remove, screen only |
| 16 beats, e.g. 5 · 2:13 | "The page's table holds twenty-four updates from twelve customers" | "The page" means nothing to someone watching one video on GitHub. | Screen only: one note in Part 0, "the page: this topic's page on dataslope.com". |

Part references and all "Next:" lines name the right thing.

### 3b. Against the Data Engineer series

The full table is in the Data Engineer report. What to change on this side:

| Topic | Quote | Fix | Cost |
| --- | --- | --- | --- |
| Late-arriving dimension | 2 · 5:08 "The other way is to hold the facts back until the customer lands: totals arrive later, but never short." | "When seventy-seven arrives, a correction job re-keys those rows, and the four hundred ten dollars moves from unknown to the South. The other way is a placeholder row just for seventy-seven, filled in when the customer lands: then no fact has to change." The drawing of key minus one stays correct. | re-voice ~250, plus the matching note |
| Order of qualify | 5 · 3:11 "so it runs last: where, then group by and having, then the windows, then qualify." | "Where filters raw rows. Having filters groups. Qualify filters on a window function's result, so it comes after all three: where, group by and having, then the windows. Only then the final sort and limit." | re-voice ~200 |
| Measure or metric | 8 · 8:10 "A measure is a raw aggregate on one table" (Data Engineer: "a raw column on a fact table"). This series' own Part 1 uses the word for a column: "Aggregate it, and it's a measure on the fact." | Pick one wording for both series. | re-voice ~150 |
| "Snapshot" | 2 · 3:28 "What is dbt snapshot" | A dbt snapshot keeps history; the Data Engineer series' snapshot keeps only the present, and this series' Part 1 has periodic snapshots. Note on screen: "not the snapshot fact table". | screen only |
| Small tables | 6 · 6:38 "At this size, don't partition at all." | This series is right; the note belongs in the Data Engineer video. | none |

## Cost

Changes 1 to 3 and 6 to 10 come to very roughly 2,500 characters, counting replacement lines only. The modeling case and three replacement questions (changes 4 and 5) come to about 2,100.
