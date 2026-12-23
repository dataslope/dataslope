# AnalyticsEngineer: what changed

All ten videos changed. 4,812 characters voiced (274 + 0 + 456 + 635 + 496 + 557 + 1,273 + 141 + 764 + 216), the rest cut from the takes for free.

## Every spoken change

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| 0 Interview | `ai-why` | "What's new is a reader. Companies put ask-your-data assistants in front of their warehouses, and an assistant is only as reliable as the metric definitions underneath it." | "What AI adds is a reader: an assistant that answers questions from the warehouse, and is only as reliable as the metric definitions underneath it." | News framing |
| 0 | `ai-work` | (the last sentence of `ai-why`) | "Those are an analytics engineer's work." | Split only, free |
| 0 | `ai-ask` | "Some coding rounds allow an assistant, so ask the recruiter about each round." | "Rules on using an assistant differ from round to round, so ask the recruiter about each one." | Claim about what companies allow this year |
| 0 | `series-parts` | "After this one, nine videos answer the track's other hundred and forty-seven questions, each once:" | "After this overview come nine parts:" | One merged video; a count that goes stale |
| 0 | `practice` | "Every topic page has concept checks, … a hundred and ten multiple-choice questions covers the whole track." | cut | Site inventory |
| 0 | `next` | "Every round starts from a model, and every model from its grain. Next: …" | "Next: facts, dimensions and grain." | Part 1's first line says it again |
| 1 Facts | `next` | "Every dimension here held still, except one: customer forty-two already has two rows, because Acme Corp moved. Next: …" | "Next: dimensions that change." | Part 2 opens on the same move |
| 2 Changing dims | `late-fix`, `late-place`, `late-arrive`, `late-shared` | Lead answer: load the order against the unknown member, key minus one, then a correction job re-keys it. Second: hold the facts back. | `late-place` "Give seventy-seven a placeholder row in the dimension, with its own surrogate key and its region unknown, and load the order against that key." · `late-arrive` "When the real customer arrives, update the placeholder in place. The four hundred ten dollars moves from unknown to the South, and the fact table is never touched." · `late-shared` "One shared unknown row, key minus one, is simpler to set up. But every order on it has to be re-keyed later, so keep the customer's own ID on each one." | Shared decision with Data Engineer. Holding facts back is gone |
| 2 | `next` | "Every table here is updated each day, in order: … Running that order is dbt's job. Next: …" | "Next: how dbt builds a project." | Doubled hand-off |
| 3 dbt | `plan` | "… ten worked through on the page's own models …" | "… ten worked through on a small example project …" | "The page" |
| 3 | `dag-order` | "The page's slice has two sources …" | "This project has two sources, four models and five edges." | "The page" |
| 3 | `mat-view` | "Take the page's customer dimension …" | "Take a customer dimension: one row per customer, grouped from twenty-four events." | "The page" |
| 3 | `eph-open` | "And since it isn't a table, you can't query it or test it on its own." | "And when a number looks wrong, there's no table to open." | NOW: dbt can test an ephemeral model alone |
| 3 | `r-version-yaml` | "Since dbt one point five, declare versions in YAML, each with its own SQL file." | "Declare its versions in YAML, each with its own SQL file." | Version stamp |
| 3 | `r-upgrade` (was `r-v2`) | Question twenty: "What is dbt v2, and how does it relate to dbt Core?" and its 2026 answer | "How do you move a dbt project to a new major version? Read the release's upgrade notes, and clear every deprecation warning on the old version first. Then run both versions in CI, and compare what they build, model by model. Move production last." | Top ten, item 1 |
| 3 | `next` | "A table materialization recomputes everything on every run. For a billion-row table … Next: …" | "Next: incremental models." | Part 4 opens on it |
| 4 Incremental | `filter-run` | "On the page's tables, the model holds …" | "Here, the model holds events through January fourteenth, and the source has twenty-four." | "The page" |
| 4 | `filter-micro` | "Since dbt one point nine, the microbatch strategy …" | "dbt's microbatch strategy takes the filter out of your hands: …" | Version stamp |
| 4 | `idem-blind` | "Load the page's customer dimension …" | "Load a customer dimension with a blind insert, and a retry doubles it: …" | "The page" |
| 4 | `idem-swap` | "Postgres has no create or replace table, so the page drops and recreates it inside one transaction." | "In Postgres, drop it and recreate it inside one transaction." | "The page"; an engine gap that could close |
| 4 | `next-sql` | "Next: advanced SQL, the queries inside the models." | "Next: advanced SQL." | Part 5 opens inside the model |
| 5 Advanced SQL | `latest-rows` | "The page's table holds …" | "This table holds twenty-four updates from twelve customers, and twelve rows come out." | "The page" |
| 5 | `qualify-order` | "Qualify filters on a window function's result, so it runs last: … then qualify." | "Qualify filters on a window function's result, so it runs after both: where, then group by and having, then the windows, then qualify. Distinct, order by and limit come after that." | It isn't last (shared decision) |
| 5 | `qualify-who` | "The cloud data platforms Snowflake, BigQuery and Databricks support it too. On Postgres, keep the subquery." | "Many cloud warehouses support it too. Where yours doesn't, keep the subquery." | Support list that dates |
| 5 | `running-climb` | "On the page's twenty-four days, it climbs …" | "Over these twenty-four days, it climbs from ten to four hundred eleven." | "The page" |
| 5 | `spine-logins` | "The page's logins run …" | "These logins run from May first to fifteenth, and five of those days have none." | "The page" |
| 5 | `series-bounds` | "The page takes the bounds from …" | "This spine takes its bounds from the data's first and last login." | "The page" |
| 5 | `ratio-store` | "So a model keeps the numerator and the denominator, and divides at whatever grain the report asks for." | cut | Part 8's question eight is this answer |
| 5 | `small`, `next` | "These tables held a few dozen rows at most. In a warehouse, the same SQL scans real tables, and someone pays for the scan. Next: …" | "Next: warehouses and what they cost." | Part 6 opens on the bill |
| 6 Warehouses | `plan-sizes` | "… on a million sales made up for this video …" | "… on a million made-up sales, and anything bigger is a model, said as one." | "This video" |
| 6 | `arch`, `arch-ask`, `arch-meter`, `arch-layout` | "How do Snowflake, BigQuery, and Redshift differ architecturally?" and a sentence on each vendor | "How do you tell one cloud warehouse from another?" · "Ask three things: who sizes the compute, who lays out the data, and what the meter counts." · "In some, you pick a cluster and pay for its time. In others, there's nothing to size, and you pay for what each query reads." · "And some lay out the data on their own, while others let you say how." | The most product-bound question in the series; the vendors are on screen |
| 6 | `star-picture` | "The page's model: on a two hundred column table …" | "Picture a two hundred column table: three of its columns are one and a half percent of the data, if every column is the same width." | "The page" |
| 6 | `star-limit` | "And on BigQuery, a limit doesn't help: it bills the columns scanned, not the rows returned." | "And don't count on a limit to save money in BigQuery: unless the table is clustered, the full scan is billed anyway." | NOW |
| 6 | `prune-model` | "The page's model: a year of data …" | "Say a table holds a year of data, at two point four gigabytes a day." | "The page" |
| 6 | `cluster-rule` | "So partition by date, and cluster by …" | "Where you choose both, partition by date, and cluster by the high-cardinality keys your filters use." | Not every warehouse lets you choose |
| 6 | `compute-time` | "Snowflake bills credits per second while a warehouse runs." | "Where it's billed by time, you pay for every second it runs, busy or idle." | NOW: some Snowflake warehouses bill per query |
| 6 | `compute-size` | "Each size up doubles that rate, so a bigger warehouse …" | "Where you pick a size, each step up usually doubles that rate, so a bigger one costs no more only if it finishes twice as fast." | NOW: same |
| 6 | `compute-query` (was `compute-vendors`) | "BigQuery bills the bytes scanned, on demand, or reserved slots. Redshift bills its provisioned nodes." | "Other warehouses bill each query instead, by the bytes it scans or the compute it uses." | NOW: same |
| 6 | `r-dist` | "What are distribution and sort keys in Redshift?" | "When a warehouse spreads a table across machines, what decides where a row goes?" (answer unchanged) | One vendor's settings |
| 6 | `next` | "Every lever here makes a model cheaper. None of them makes it right … Next: …" | "Next: testing and data quality." | Part 7 opens "cheap to build and quick to query. It's also wrong" |
| 7 Testing | `surface-run` | "On the page's twenty-four rows …" | "On these twenty-four rows, it returns three: …" | "The page" |
| 7 | `fresh-two` | "So dbt source freshness runs before the models build." | "So the freshness check runs before the models build." | NOW: legacy subcommand |
| 7 | `observe-watch` | "… Tools like Monte Carlo or Elementary add that layer." | sentence cut | Vendor names |
| 7 | `next` | "Tests check each model against what you expected of it. They can all pass while two dashboards disagree about revenue. Next: …" | "Next: metrics and the semantic layer." | Part 8 opens on exactly that |
| 8 Metrics | `plan` | "… most on the page's own orders in Postgres …" | "… most on the same twelve orders in Postgres …" | "The page" |
| 8 | `layer-once` | "Take the page's completed revenue …" | "Take completed revenue: the sum of amount, where status is completed." | "The page" |
| 8 | `entities-dbt` | "That triad is LookML's and the original MetricFlow spec's. In dbt's current spec, the measure is folded into a simple metric." | cut | A spec in motion |
| 8 | `entities-run` | "Declared on the page's two tables, they tell the layer that …" | "Declare them on these two tables, and the layer knows that revenue lives on orders and units on items." | "The page" |
| 8 | `nonadd-recount` (was `nonadd-users`) | "Daily active users summed into a month fail the same way: … Recount from the rows for the month, or merge …" | "Recount from the rows, or merge distinct-count sketches, small summaries built to combine." | Repeats Part 5's question eleven |
| 8 | `nonadd-store` | "So store the numerator and the denominator, which do add up, and divide at the end." | cut | The next question says it |
| 8 | `r-measure-is` | "A measure is a raw aggregate on one table, like the sum of amount." | "A measure is a number you add up from one table, like the sum of amount." | Cross-track wording |
| 8 | `r-where` | "… Apache Ossie, begun as the Open Semantic Interchange, is a vendor-neutral spec for exchanging them." | sentence cut (the beat had to be voiced again: it wasn't in a take) | Project in motion |
| 8 | `next` | "All of these definitions were written for people reading dashboards. Now the reader is a language model. Next: …" | "Next: AI and the semantic layer." | Part 9 opens on that reader |
| 9 AI | `hook` | "Every model in a dbt project now has one more reader: …" | "Every model in a dbt project has one more reader: a language model, behind an ask-your-data assistant." | "Now" |
| 9 | `sem-route` | "So many teams route modeled questions …" | "So route modeled questions through the layer, and fall back to text-to-SQL, clearly labeled, for exploratory ones." | Unsourced claim about teams |
| 9 | `r-connect` | "… The Model Context Protocol, or MCP, is a common way to expose them, and dbt Labs publishes an MCP server." | sentence cut | Vendor's current offering |
| 9 | `close-practice` | "That closes the series. Every topic page has concept checks, … a hundred and ten multiple-choice questions …" | cut; the video ends on "and it reads it literally." | Site inventory |

Splits with the same words, free: 3 `dag-steps`, `mat-view-reads`, `r-version`, `r-version-pin`; 4 `filter-load`, `idem-rebuild`, `idem-twice`; 5 `qualify-where`, `spine-missing`, `series-report`; 6 `star-all`, `prune-tile`, `r-dist-key`; 7 `fresh-thresholds`; 8 `layer-asks`, `entities-ask`, `r-measure`, `r-metric-is`; 9 `hook-literal`.

## On screen only

- 0: the parts chart counts each part's numbered questions (22, 9, 20, 7, 19, 13, 19, 19, 6, counted by check.mjs from the scripts), under "Questions in each part". The 147/148 totals and the practice columns are gone. "Rules on using an assistant differ. Ask the recruiter, round by round."
- 1: "The page's read" is "The query".
- 2: the closing three-table figure is gone. "A history of one table's rows, not a snapshot fact table" replaces a line that named another part.
- 3: Question 20 has a new figure, four steps beside the old and new versions building the same table.
- 5: "The page's block" is "One row per customer, the latest"; "The same 12 rows as the subquery"; "In DuckDB" without its version number; the run order gained DISTINCT, ORDER BY, LIMIT; the numerator and denominator notes are gone.
- 6: Question 2 is a table, three things to ask by three warehouses. Question 9 has two columns, billed by time and billed by query. "The same scan, unless clustered." "Where you choose both: partition by date, …"
- 7: "19 questions · 7 more on the dbt page" is gone; "Freshness check" instead of `dbt source freshness` in the run-order figure; "Or: How do dbt tests work?"; four "the page's …" titles renamed; "Unit test" without "(dbt 1.8 and later)"; the two tool names are gone. Question 1's note moved off the listing's edge.
- 8: "Most on the same twelve orders, in Postgres" without a version number; the daily-active-users week is replaced by the recount as a query and its answer, 7; the "In dbt today" and Ossie lines are gone.
- 9: MCP stays in the figure as one step on the path; "dbt Labs publishes an MCP server" and the practice columns are gone; the close is re-spaced.
- Last pages: Parts 1, 2, 3, 6, 7 and 8 clear the last quick answer and end on the part's animal over the "Next:" line, in place of the figure that drew the cut hand-off sentence. Part 0 ends on the parts chart, Part 4 on its cost chart, Part 5 on its last quick answer, each with the "Next:" line.

## Findings not applied, and why

- **Left out by the task:** a whole modeling case (item 4), replacing the lookup questions (item 5), a new question in Part 8's slot 15 (item 7). So "additive, semi-additive, non-additive" is still asked in Parts 1 and 8, and Part 8's Questions 9 and 10 still give one answer.
- **Item 7, partly applied:** the free cuts are in (5 `ratio-store`, 8 `nonadd-store`, and 8's daily-active-users sentence). Part 1's Question 7 and Part 8's Question 8 keep the lesson whole.
- **The two product questions in Part 8** (MetricFlow, LookML): the report's only fix is new questions.
- **The report's "leave" and "optional" lines:** "usually built with dbt" (0, 1), "the big cloud warehouses don't have it" and the pivot sentence (5), `dbt_utils` and `dbt_expectations` (7, Question 16), and Snowflake's and Databricks' names as examples (8, Question 19).
- **"The page" as one note in Part 0:** not used. Every spoken and on-screen use was reworded.
- **Worded differently from the report:** 0 `ai-why` (the report's "also has a second reader"), 3 `r-upgrade` (the task's answer, without "pin the version"), 2 `late-*` (placeholder first, as the shared decision asks; the report offered it second), 5 `qualify-order` (names DISTINCT too).

## Outside my folders

- `src/series.ts` line 159 titles Part 0 "The interview, now". "Now" dates it, and all six interview tracks use the same title.

## Pages in `content/interview/analytics-engineer/` that now disagree, or cover something else

| Page, line | What it says | Suggested |
| --- | --- | --- |
| `dbt.mdx` 402 | Avoid ephemeral models "when you need to test the intermediate result directly." This is wrong, not only different: dbt can test an ephemeral model on its own. | "or when you need to open the intermediate result as a table in the warehouse." |
| `dbt.mdx` 28 | "What is dbt v2, and how does it relate to dbt Core?" The video no longer answers this. Its Question 20 has no heading on the page. | Keep the section, and add: "### How do you move a dbt project to a new major version?" "Read the release's upgrade notes, and clear every deprecation warning on the old version first. Then run both versions in CI and compare what they build, model by model. Move production last." |
| `data-warehousing.mdx` 28 | "How do Snowflake, BigQuery, and Redshift differ architecturally?" The facts agree; the video asks a different question. | "### How do you tell one cloud warehouse from another?" opening with "Ask three things: who sizes the compute, who lays out the data, and what the meter counts." |
| `data-warehousing.mdx` 277 | "What are distribution and sort keys in Redshift?" The answer agrees. | "### When a warehouse spreads a table across machines, what decides where a row goes?" |
| `data-warehousing.mdx` 113 to 114 | "Rule of thumb: partition by date, cluster by …" with no condition. | "Where you choose both, partition by date and cluster by frequently filtered high-cardinality keys." |
| `advanced-sql.mdx` 117 | The order ends at QUALIFY. | Add "`DISTINCT`, `ORDER BY` and `LIMIT` come after it." |

`dimensional-modeling.mdx` 392 already names both ways to handle a late dimension, so it doesn't conflict. `dbt.mdx` 272 and `testing-and-data-quality.mdx` 114 name `dbt source freshness` and also explain `dbt freshness`, so they don't either.

## For whoever owns `scripts/check-frames.mjs`

Its image check measured nothing: every part reports "0 illustrations checked", so "none is drawn larger than its pixels" passes with no image looked at. I compared the numeric `<Spot>` widths in `ae-*` with their files by hand instead. One, Part 7's closing woodpecker, was over at 4K and is now 290 wide from a 590-pixel image.
