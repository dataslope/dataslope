# Data Analyst interview series: evergreen and age-of-AI review

Reviewed 2026-12-22. Nine parts, about 76 minutes, 156 questions.

## Verdict

The track is already strong for the age of AI: its worked questions are built around queries, formulas and charts that run, look right and are wrong, which is exactly what checking an assistant's work takes. The weak spots are the rapid-fire rounds in SQL, pandas and spreadsheets, which are mostly syntax an assistant supplies instantly, and the missing worked case for "how would you analyze this?", which its own overview calls a third of the interview. Very little is out of date, but the first two minutes are the most dated and the most broken by merging, so fix those first.

## The ten most valuable changes

1. **Fix the overview for one merged video.** DataAnalyst-0, 1:35 to 2:05 (`series`, `series-how`, `practice`, `next`). It describes eight videos and a website. About 175 characters of voice; the rest is cuts.
2. **Take the "what AI has changed" snapshot out of the opening.** DataAnalyst-0, 0:50 to 1:35. Re-voice `ai` and `ai-off` (about 250 characters) and cut `ai-use` and `ai-bi`, which Part 8 repeats almost word for word.
3. **Add the one question the track promises and never answers.** Part 0 says a third of the interview is "how would you analyze this?" No part works through one. This is the first gap below, and it is new voicing (1,500 to 2,000 characters) plus a scene.
4. **Change what the rapid-fire rounds are for.** 22 of the 28 CUTs are rapid-fire items in Parts 1, 2, 4 and 5. One new lead-in per part turns a list of answers into a list of things to notice. Part 1, 7:17 `rapid-fourteen`: "Now, fourteen things to notice when you check someone else's query." Part 2, 8:19 `rapid-in`: "Now, thirteen calls to recognize in code you didn't write." Part 5, 6:04 `rapid-in`: "The last eight are formulas you'll meet in a sheet you inherit." About 190 characters.
5. **Ask pandas question 11 about the bug, not the warning.** DataAnalyst-2, 5:20 `copy`. pandas 3.0 removed the warning. About 75 characters, one cut and one card.
6. **Correct the advice on letting a model compute.** DataAnalyst-8, 4:07 `hallucinate-draft`. About 95 characters.
7. **Cut the memory figures that do not reproduce.** DataAnalyst-2, 8:24 `r-cat`. Free. DataScientist-9 has the same line.
8. **Cut the version and vendor lists.** `xlookup-newer` (Part 5, 2:37), `r-tools` (Part 6, 9:50), the GROUP BY ALL note (Part 1, 9:03), `qualify` (Part 4, 2:25). Free, but for one short line.
9. **Show two or three of the REFRAME questions as a broken query.** The cheapest are Part 1 question 1, Part 2 question 1 and Part 5 question 3, where the broken version is already on screen. About 60 to 90 characters each, for the question line alone.
10. **Agree with the Data Scientist track.** Sample size (3,841 against 3,843) and Simpson's paradox. Two lines here; see the cross-track table.

## 1. Evergreen

Counts: **NOW 1, AGES 14, FINE 4** (attributed or worked examples that stay true). Lines that only break because of the merge are in section 3. Cutting a sentence costs no audio, but any scene cue anchored on its words, and any `check.mjs` pin on them, has to move with it.

| Class | Video | Time | Beat | Quote | Why | Replacement | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **NOW** | DataAnalyst-2 | 8:24 | `r-cat` | "Three hundred regions drop from eight thousand nine hundred bytes to four hundred eighteen." | True only in the 32-bit WebAssembly Python it was measured in. I ran the same 300 rows in pandas 3.1.2 on 64-bit Python: 16,100 to 514 bytes, or 3,800 to 351 with PyArrow installed. No viewer on a laptop gets these numbers. | Cut the sentence. The one before it carries the idea. Keep the two bars, drop their byte labels. | cut, plus screen |
| AGES | DataAnalyst-0 | 0:50 | `ai` | "AI has changed some of it. Checking now matters more than writing, because a plausible query is cheap to produce." | "Has changed" and "now" date the video from its first minute. | Whole beat: "A plausible query is cheap to produce, and a wrong one looks just like a right one. So expect to be handed one, and asked: is it right?" | re-voice ~135 characters |
| AGES | DataAnalyst-0 | 1:13 | `ai-bi` | "BI tools now answer questions asked in plain language, but they only answer correctly on top of clean, well-defined metrics, and providing those is becoming the analyst's job." | "Now" and "is becoming" are a snapshot, and Part 8 says it better at 5:34. | Cut the beat, and `ai-use` (1:02) with it: Part 8 answers both in full. | cut, plus screen |
| AGES | DataAnalyst-0 | 1:25 | `ai-off` | "And the live SQL round is usually AI-off, so fluency still matters." | A policy snapshot. A January 2026 Karat survey of 400 engineering leaders reportedly had 62% still prohibiting AI, for software interviews rather than analyst ones. Prep sites already describe data scientist screens where the SQL is written through an assistant. Both are second-hand: I did not reach a primary source. | Whole beat: "Some rounds allow an assistant and others ban it, so practice without one, and ask the recruiter about each round." | re-voice ~114 characters |
| AGES | DataAnalyst-8 | 0:33 | `changed-core` | "The live SQL screen is still the center of it, and it's usually AI off, so fluency still matters." | The same snapshot a second time. | "The live SQL screen is still the center of it, and you may have no assistant there, so fluency still matters." | re-voice ~109 characters |
| AGES | DataAnalyst-8 | 4:07 | `hallucinate-draft` | "Let the model draft words around numbers you computed, and never let it compute them itself." | Assistants already run the queries they write, so "never let it compute" is advice nobody will follow. It also fights the rest of the part, where the assistant writes the query. The durable rule is the one just before it: trace every number. | "Let the model draft words around your numbers, and never use one without the query behind it." | re-voice ~93 characters |
| AGES | DataAnalyst-2 | 5:20 | `copy` | "Why do you get a setting with copy warning, and how do you avoid it?" | You no longer do: pandas 3.0 (January 2026) removed `SettingWithCopyWarning` ([release notes](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)). The bug behind it is permanent, so ask about the bug. | "You set a value on some filtered rows, and the frame didn't change. Why?" The next beat ("It comes from chained assignment") follows as it is. | re-voice ~72 characters, plus the card on screen |
| AGES | DataAnalyst-2 | 5:44 | `copy-error` | "Older pandas said setting with copy, and interviewers still ask about it." | A claim about interviews this year. True until nobody remembers the old name. | Cut the sentence. The small on-screen note with the old name can stay for searchers. | cut |
| AGES | DataAnalyst-5 | 2:37 | `xlookup-newer` | "It's the newer lookup, in Excel three sixty-five and twenty twenty-one or later; older versions don't have it." | Every Excel Microsoft still supports has it. Excel 2021 itself was retired in October 2026 ([Microsoft lifecycle](https://learn.microsoft.com/en-us/lifecycle/products/office-2021)), so the sentence warns about dead versions. | Cut the beat. `xlookup-what` opens the answer on its own. Remove the "Excel 365 and 2021 or later" note. | cut, plus screen |
| AGES | DataAnalyst-4 | 2:37 | `qualify-where` | "Postgres and SQL Server don't, so there you wrap the query." | With `qualify` (2:25, "DuckDB, Snowflake and BigQuery support it."), this is a support table read aloud. True today: I checked that PostgreSQL 19.0 rejects it. One release changes it. | Cut the list in `qualify`, then: "Where your database doesn't have it, wrap the query." | re-voice ~52 characters |
| AGES | DataAnalyst-1 | 9:03 | `r-groupall` | on screen: "Not standard SQL: Snowflake, Databricks and DuckDB have it." | True today, not for long. It was committed for PostgreSQL 19 and rolled back before release, and its commit message says the SQL committee has accepted it ([depesz](https://www.depesz.com/2025/10/02/waiting-for-postgresql-19-add-group-by-all/)). PostgreSQL 19.0 still refuses it (I ran it). | "Not every database has it. Check yours." The voice already says "where it's supported". | screen only |
| AGES | DataAnalyst-1 | 4:22 | `nulls-faster` | "Count of one is no faster, and on Postgres before version nineteen, it's a little slower." | Added on December 4 to be exact. It is exact, but it puts a version number in the first seven minutes for a speed detail no analyst needs. | "Count of one is no faster." | re-voice ~26 characters |
| AGES | DataAnalyst-6 | 9:50 | `r-tools` | "Tableau is built for exploring, Power BI fits the Microsoft stack, and Looker defines metrics as code." | Product positioning, the fastest-moving thing in the track. | Cut the sentence. "What transfers is framing the question and checking the numbers" is the answer. | cut, plus the three captions on screen |
| AGES | DataAnalyst-5 | 0:00 | `hook` | "Nearly every analyst loop has a spreadsheet round, because that's where quick analysis still happens." | An unsourced claim about loops, and Part 0 says something smaller: "A few questions on spreadsheets and statistics." | Cut it. After the "Spreadsheets" title card, "The questions are rarely about menus" opens well. | cut |
| AGES | DataAnalyst-8 | 6:29 | `close` | "To practice, the question bank has a hundred and ten more, each with an explanation for every answer." | The count is right today and wrong the day a question is added. `practice` in Part 0 has the same count. | Cut both. End on "That's the whole data analyst track." | cut, plus screen |

Lower priority, and fine to leave: "almost every interview" (Part 6, 1:11) and "almost every take-home" (Part 4, 5:11) have no source, and "An assistant can now draft" (Part 7, 10:19) only needs its "now" gone if the beat is ever re-voiced.

## 2. Age of AI

| Part | KEEP | REFRAME | CUT |
| --- | --- | --- | --- |
| 1. SQL | 9 | 10 | 5 |
| 2. Pandas | 7 | 11 | 12 |
| 3. Statistics and communication | 9 | 5 | 0 |
| 4. Advanced SQL | 10 | 6 | 4 |
| 5. Spreadsheets | 5 | 7 | 6 |
| 6. Visualization | 17 | 4 | 1 |
| 7. A/B testing and metrics | 15 | 4 | 0 |
| 8. AI-assisted analysis | 7 | 2 | 0 |
| **All 156** | **79** | **49** | **28** |

KEEP tests judgement, or a fundamental you need to check someone's work. REFRAME means the topic matters but the question is recall; the note says how to turn it round and whether the answer survives. CUT means neither.

**On cutting.** Rapid-fire items are not numbered aloud, so dropping one costs no audio beyond the count lines that name the total. Worked questions carry spoken numbers, so the CUTs among them (Part 2 questions 12, 14 and 15, Part 4 question 5, Part 5 question 2) are not worth the renumbering. Leave them unless a part is being redone. Pandas has the most to lose: 12 CUTs and 11 REFRAMEs of 30, in one of the longer parts, on a tool Part 0 leaves out of what interviewers probe.

#### Part 1. SQL

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | WHERE vs HAVING | REFRAME | Definition. Ask "Postgres refuses this query. Why?" The answer already shows the refusal and survives. |
| 2 | Logical order of a query | KEEP | Explains most errors and most wrong filters. |
| 3 | Inner, left, right, full | KEEP | Taught by predicting row counts, with the left join that turns inner. That is what a reviewer does. |
| 4 | Why a join inflates a sum | KEEP | The most common silent error in generated SQL. |
| 5 | How nulls behave | KEEP | Runs, returns zero rows, says nothing. |
| 6 | COUNT(*), COUNT(1), COUNT(col) | KEEP | The column version drops nulls silently. |
| 7 | Customers who never ordered | KEEP | NOT IN against a null: an empty answer with no error. |
| 8 | When to be careful with DISTINCT | KEEP | The best question in the part: a fix that hides the bug. |
| 9 | CTE or subquery | REFRAME | "This query is one nested block. How do you make it checkable?" Answer survives. |
| 10 | Correlated subquery | REFRAME | Definition. Ask "this is slow on a big table; what is it doing?" Answer survives. |
| 11 | Self join | CUT | A one-line definition. |
| 12 | UNION or UNION ALL | REFRAME | "Which one silently drops rows you wanted?" Answer survives. |
| 13 | EXCEPT | REFRAME | Sell it as the tool that proves two queries agree. Example survives. |
| 14 | CASE | REFRAME | Swap the order of the branches and ask what breaks. |
| 15 | A null in a CASE | KEEP | A silent miss. |
| 16 | COALESCE and NULLIF | REFRAME | "When is filling with zero a lie?" DS-10 2:06 has the line to borrow. |
| 17 | Dates | CUT | Says only that the names differ between databases. |
| 18 | Strings | CUT | A list of function names. |
| 19 | Clustered or not | CUT | Database administration, and not how every engine works. |
| 20 | Indexes and writes | CUT | True, but an analyst rarely owns the write path. |
| 21 | ROLLUP, GROUP BY ALL | REFRAME | "Someone summed a table that already had subtotal rows." Drop GROUP BY ALL. |
| 22 | Finding duplicates | KEEP | The first check on any table. |
| 23 | Deleting duplicates | REFRAME | The judgement is which copy to keep. Query survives. |
| 24 | Cross join | REFRAME | "A join lost its ON clause. How many rows?" Arithmetic survives. |

#### Part 2. Pandas

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | loc vs iloc | REFRAME | "This worked before the filter and fails after it. Why?" That is the example already on screen. |
| 2 | Boolean filtering | REFRAME | Syntax, and every mistake here fails loudly. Show the error first. |
| 3 | What groupby returns | REFRAME | Definition. Fold into question 4. |
| 4 | transform vs agg | KEEP | A grain question: one row per group, or one per row. |
| 5 | Each order's share | KEEP | Tests whether you pick the right denominator. |
| 6 | merge, concat, join | REFRAME | Method names. Ask which one can change the row count. |
| 7 | Reset the index when stacking | KEEP | Silent misalignment. |
| 8 | Merging on several keys | KEEP | Fan-out from half a key. |
| 9 | Missing data | KEEP | Why it is missing decides the fix. |
| 10 | Forward and backward fill | KEEP | Backward fill borrows from the future: the leak to catch. |
| 11 | SettingWithCopy | REFRAME | See the table above. The fix and the figure survive. |
| 12 | View vs copy | CUT | In pandas 3 every selection behaves as a copy, so the question is closing. Leave it in if renumbering costs more. |
| 13 | Vectorize or apply | REFRAME | "This notebook takes an hour. Where do you look?" Answer survives. |
| 14 | apply on rows or columns | CUT | Which axis is which. |
| 15 | map, apply, DataFrame.map | CUT | Method names. |
| 16 | Wide to long | REFRAME | Ask which shape a chart or a join needs, and why. |
| 17 | pivot or pivot_table | KEEP | One stops on duplicates, the other averages them without asking. |
| 18 | Categorical dtype | CUT | And its numbers do not reproduce. |
| 19 | Sorting and ranking | REFRAME | "Two people tie for third. Who gets the prize?" |
| 20 | value_counts | REFRAME | Fold 20, 24 and 30 into one: "What do you run first on a frame you have never seen?" |
| 21 | Datetimes | CUT | Accessor names. |
| 22 | resample | CUT | One call. |
| 23 | Method chaining | CUT | Style. |
| 24 | Dropping duplicates | REFRAME | See 20. |
| 25 | Renaming | CUT | Syntax. |
| 26 | select_dtypes | CUT | Syntax. |
| 27 | A CASE-like column | CUT | Syntax. |
| 28 | CSV and Excel | CUT | Syntax. |
| 29 | query | CUT | Syntax. |
| 30 | Shape, dtypes, memory | REFRAME | See 20. |

#### Part 3. Statistics and communication

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Median or mean | KEEP | Which number to report, and why. |
| 2 | Correlation and causation | KEEP | The confounder is held fixed on screen, not just named. |
| 3 | Correlation and its coefficient | REFRAME | "r is zero. Is there no relationship?" The U already answers it. |
| 4 | Sampling bias | KEEP | More data does not fix it. Permanent. |
| 5 | A metric went up 20% | KEEP | The best question in the track. |
| 6 | Percentiles and quartiles | REFRAME | "Two tools give two ninetieth percentiles. Which is wrong?" The answer is in the last beat. |
| 7 | Outliers | KEEP | Masking, and look before you delete. |
| 8 | Presenting a finding | KEEP | Judgement. |
| 9 | Plain language | KEEP | Judgement. |
| 10 | Communicating uncertainty | KEEP | Judgement. |
| 11 | Variance and standard deviation | REFRAME | "NumPy and pandas disagree on this column. Why?" n and n minus one survive. |
| 12 | The mode | REFRAME | Lead with the two peaks: a reason to split the data. |
| 13 | The normal distribution | KEEP | For its second half: why skewed data can still be tested. |
| 14 | Population and sample | REFRAME | Definition. Fold into sampling bias. |

#### Part 4. Advanced SQL

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | What a window function is | KEEP | You cannot check one without it. |
| 2 | PARTITION BY vs ORDER BY | REFRAME | Fold into 1, or show a rank that forgot its partition. |
| 3 | ROW_NUMBER, RANK, DENSE_RANK | KEEP | Taught on a tie, which is where it matters. |
| 4 | Top N per group | KEEP | Which tied row survives is arbitrary. |
| 5 | QUALIFY | CUT | Syntax that some databases have. Leave it in if renumbering costs more. |
| 6 | ROWS vs RANGE | KEEP | Two totals from one query. |
| 7 | The default frame | KEEP | An invisible default. |
| 8 | LAST_VALUE | KEEP | Runs, and returns the wrong thing. |
| 9 | Running total | REFRAME | "Two payments fall on one day. Is this total still right?" Answer survives. |
| 10 | Moving average | KEEP | Rows are not days. |
| 11 | Latest row per user | KEEP | The tie, and what MAX loses. |
| 12 | Gaps in a date series | KEEP | Missing days that a chart hides. |
| 13 | LAG and LEAD | REFRAME | Same trap as 10: with a day missing it compares the wrong days, and the video does not say so. |
| 14 | NTILE | CUT | Syntax. |
| 15 | A window in WHERE | REFRAME | Ask as "why does this fail?" Answer survives. |
| 16 | Recursive CTEs | REFRAME | "What stops it?" Add a loop in the org chart. |
| 17 | Bucketing timestamps | KEEP | The last week holds three days: the partial bucket. |
| 18 | Pivoting | REFRAME | "A new quarter arrives. What does this query do?" It drops it. |
| 19 | Unpivoting | CUT | Syntax. |
| 20 | PERCENT_RANK, CUME_DIST | CUT | Rarely needed; look it up. |

#### Part 5. Spreadsheets

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | What a pivot table is | REFRAME | Say when it misleads: a count where you wanted a sum. That is in question 2. |
| 2 | Revenue by region and month | CUT | Where to drag things. Keep only the switch from sum to count. |
| 3 | VLOOKUP and its limits | REFRAME | "Someone inserted a column and the prices became words. What happened?" The answer is this demo. |
| 4 | INDEX MATCH | REFRAME | "You inherit a sheet full of these. Why did they do it?" Answer survives. |
| 5 | XLOOKUP | REFRAME | One line as the fix to 3 and 4. |
| 6 | Exact or approximate match | KEEP | A missing product gets the lamp's price. Silent and plausible. |
| 7 | Absolute and relative references | KEEP | The copied formula that quietly taxes at zero. |
| 8 | IFERROR | KEEP | A fallback that hides the bug. |
| 9 | Spreadsheet or SQL | KEEP | Judgement. |
| 10 | Risks of a spreadsheet | KEEP | Judgement. |
| 11 | SUMIF | CUT | Syntax. |
| 12 | COUNTIF | CUT | Syntax. |
| 13 | Cleaning text | REFRAME | "These two keys look the same and do not match." |
| 14 | Splitting text | CUT | Syntax. |
| 15 | How dates are stored | REFRAME | "This column sorts January, October, November." Answer survives. |
| 16 | Conditional formatting | CUT | Menu knowledge. |
| 17 | Named ranges | CUT | Menu knowledge. |
| 18 | Finding duplicates | REFRAME | Check both copies before Remove Duplicates keeps the first. |

#### Part 6. Visualization

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Choosing a chart | KEEP | Starts from the question. |
| 2 | Line or bar | KEEP | A reason, not a rule. |
| 3 | When a pie works | KEEP | Shown, not asserted. |
| 4 | Histogram vs bar chart | REFRAME | Definition. Ask "why may I sort one and not the other?" |
| 5 | Bin width | KEEP | A choice that can invent or hide a peak. |
| 6 | Truncated axis | KEEP | Reviewing a chart. |
| 7 | Is a non-zero baseline always wrong | KEEP | Corrects an over-learned rule. |
| 8 | Log scale | KEEP | When it helps. |
| 9 | Dual axes | KEEP | Reviewing a chart. |
| 10 | Other ways charts mislead | KEEP | Reviewing a chart. |
| 11 | An effective dashboard | KEEP | What to leave out. |
| 12 | Dashboard or report | REFRAME | Definition. Ask "a director wants this weekly. Which do you build?" |
| 13 | Telling a story | KEEP | Judgement. |
| 14 | Annotations | KEEP | Judgement. |
| 15 | Choosing a palette | KEEP | Match to the data. |
| 16 | Cap at six or eight colors | KEEP | What to do with the tail. |
| 17 | Accessible charts | KEEP | Permanent. |
| 18 | 3D and area | KEEP | Reviewing a chart. |
| 19 | Data-ink ratio | REFRAME | Drop the term, keep the delete-a-mark test. |
| 20 | Tableau, Power BI, Looker | CUT | Except its last sentence. |
| 21 | Scatter plots | REFRAME | Lead with the blob: "is there a pattern here?" |
| 22 | Part to whole over time | KEEP | The stack hides a flat segment. |

#### Part 7. A/B testing and metrics

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | What makes a good metric | KEEP | Three definitions of "active", three answers. |
| 2 | Primary, guardrail, vanity | KEEP | Chosen before launch. |
| 3 | North star | REFRAME | Ask them to pick one for a product and defend it. |
| 4 | Funnels | KEEP | The top step always loses the most people. |
| 5 | Step conversion with LAG | REFRAME | Repeats 4 with syntax. Fold together. |
| 6 | Purpose of an A/B test | KEEP | What randomizing buys you. |
| 7 | P-value | KEEP | Needed to correct an assistant's summary. |
| 8 | Statistical or practical | KEEP | Judgement. |
| 9 | A confidence interval for a stakeholder | KEEP | Judgement. |
| 10 | Sample size and MDE | KEEP | The MDE is a business choice. |
| 11 | Type I and II errors | REFRAME | "Which mistake costs more here?" |
| 12 | Power | REFRAME | Definition. Fold into 10. |
| 13 | Peeking | KEEP | Shown on two identical arms. |
| 14 | Simpson's paradox | KEEP | But see the cross-track table for its last line. |
| 15 | Misleading ratios | KEEP | Numerator, denominator, and averages of averages. |
| 16 | Conversion rate in SQL | KEEP | DISTINCT and whole-number division: two silent errors. |
| 17 | Novelty and primacy | KEEP | Week one misleads. |
| 18 | Cohorts | KEEP | The blended number hides the trend. |
| 19 | Retention curves | KEEP | Two products, same first two weeks. |

#### Part 8. AI-assisted analysis

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | How has the interview changed | REFRAME | A snapshot, and Part 0 already answers it. Reword as in the table above. |
| 2 | Checking a query you did not write | KEEP | The heart of the track. |
| 3 | Mistakes in generated queries | KEEP | Every one is also a human mistake, so it lasts. |
| 4 | Hallucinated insight | KEEP | A cause nobody tested. Permanent. |
| 5 | What never goes into a tool | KEEP | Durable categories, no product rules. |
| 6 | "How did you use AI on this?" | KEEP | Own it, say how you checked it. |
| 7 | Prompting for SQL | REFRAME | The prompt craft will age. "What would a colleague need to know?" will not. |
| 8 | AI in BI tools | KEEP | Tied to metric definitions, not to a product. |
| 9 | Labeling survey answers | KEEP | Measure the labeler. |

### Gaps, ranked

All nine parts were checked for these.

1. **An open case, worked end to end.** "Sales asks whether the new onboarding is working. How would you analyze this?" Ask who decides what with the answer, define "working", pick the grain, name the comparison, say what would change your mind, recommend. An assistant can do every step except choosing them. Part 3 question 5 (a metric moved) is the nearest, and it starts after the question is already clear.
2. **Two reports disagree.** "Finance says 1.2 million, your dashboard says 1.3. Which is right?" Definitions, filters, time zones, refunds, refresh times. Part 8 says to reconcile to a trusted total, but never what to do when it does not match.
3. **First look at a table you have never seen.** Key, grain, duplicates, date range, missing values that are not random, a column that changed meaning. It would absorb pandas questions 20, 24 and 30.
4. **Did it work, when nobody ran a test?** Before and after a launch, and what else changed. The track says "a careful causal design" once and stops; DataScientist-7 6:31 has a difference-in-differences example to borrow.
5. **Disagreeing with a stakeholder.** They want a number that supports a decision already made, or a chart cropped to look better. The track teaches the honest chart but not the conversation.

### The AI part and the overview

| Claim | Durable or snapshot |
| --- | --- |
| Part 8 questions 2, 3, 4, 6 and 9: grain, row counts, filters, a trusted total, date boundaries, an untested "because" | Durable. None of it depends on what a model can do. |
| Part 8 question 5: what never goes into a tool | Durable. Written as "anything your company hasn't approved", with no vendor policy. |
| Part 8 question 8: BI tools need defined metrics | Durable. |
| Part 8 question 7: how to prompt | Half. The list of facts to supply lasts; prompting as a skill to be asked about may not. |
| Part 8 question 1, and Part 0 `ai-off`: the SQL screen is usually AI-off | Snapshot of 2025-26. |
| Part 0 `ai`, `ai-bi`: "now", "is becoming" | Snapshot in wording only. |
| Part 0 `loop` and `probe`: SQL screen, spreadsheets and statistics, an open question; fluency, framing, communication, tools | Durable. |
| "Ask the recruiter about each round" | Durable, and the best advice in the section. Once is enough. |

## 3. As one merged video

| Video | Time | Beat | Quote | What breaks | Fix | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| DataAnalyst-0 | 1:35 | `series` | "one video per topic page" | There is one video, and a YouTube viewer has no page. Also "each answered once, in the video of the page it belongs to", and the headline "Eight videos, one per topic page." | Whole beat: "There are a hundred and fifty-six questions here, from SQL to checking an assistant's work." Headline: "Eight parts, 156 questions." | re-voice ~91 characters, plus screen |
| DataAnalyst-0 | 1:49 | `series-how` | "Each video works through the questions that need a figure, then takes the rest quickly." | Same. | "Each part works through the questions that need a figure, then takes the rest quickly." | re-voice ~86 characters |
| DataAnalyst-0 | 1:54 | `practice` | "And every page has concept checks of its own, four of them add runnable challenges" | Four references to a website the viewer is not on. | Cut the beat. Put the link in the description. | cut, plus screen |
| DataAnalyst-0 | 2:05 | `next` | "Almost every interview has a SQL screen, so the series starts there." | One title card later Part 1 opens with "Almost every data analyst interview opens with a SQL screen." | Cut this sentence and keep "Next: SQL." | cut |
| DataAnalyst-0 | 1:25 | `ai-off` | "Ask the recruiter about each round." | Part 8 answers the same question again, in the same order and nearly the same words (0:27 to 1:06): AI-off SQL screen, fluency, responsible use, BI tools, ask the recruiter. | Keep two reworded beats in Part 0 (table above) and cut `ai-use` and `ai-bi`. | mostly cut |
| DataAnalyst-8 | 2:04 | `mistakes-recall` | "Remember the opening query." | In one video, the opening was over an hour ago. The query meant is the one that opened this part. | Cut the beat. The next one stands alone. | cut |
| DataAnalyst-4 | 1:34 | `rank-ties` | on screen: "Ranks 7 to 14 of the page's" | "The page" again. | "Ranks 7 to 14 of" the row count. | screen only |

Not a problem: question numbers restart in each part, and every "as in question four" points inside its own part. Averages of averages are taught in Part 7 (8:30) and again in Part 8 (2:47) as an assistant's mistake; the second is worth keeping. All eight "Next" lines name the right part.

## Where the two tracks teach the same thing differently

The tracks share roughly 40 questions. Most agree, often with the same example (ice cream at 0.57 and 0.08, the peeking run, 14% against 4% for novelty). That is harmless across two uploads, but any fix to a shared line must be made twice.

| Topic | Data Analyst says | Data Scientist says | Verdict and fix |
| --- | --- | --- | --- |
| Sample size, 10% to 12%, 80% power, 5% alpha | DA-7 6:07 `power-n`: "three thousand eight hundred forty-one users in each arm"<br>DA-7 6:07 `power-n`: "it's fourteen thousand seven hundred fifty-one" | DS-6 3:44 `size-n`: "three thousand eight hundred forty-three users per arm"<br>DS-6 4:07 `size-half`: "it's fourteen thousand seven hundred fifty-two" | **Two exact answers to one question.** Both are right for their own formula (DA splits the variances, DS pools them; I recomputed both). DS also reads the constants aloud as 1.96 and 0.84, which by hand gives 3,838. Say "about three thousand eight hundred forty" and "about fourteen thousand seven hundred fifty" in both. |
| Skewed data and the t-test | DA-3 9:19 `r-normal-why`: "so skewed raw data doesn't break them by itself" | DS-11 6:40 `check-test`: "The wrong test, like a t-test on skewed revenue"<br>DS-1 2:24 `clt-why`: "That's why one formula builds intervals and tests for almost any metric." | **Contradiction, and DS-11 is the one to change** (it also contradicts DS-1). A better wrong test, and one DS-11 has just taught, is an unpaired test on paired data. |
| Invented columns in generated code | DA-8 3:07 `mistakes-rest`: "Invented columns and wrong-dialect functions fail loudly, so they're the harmless kind." | DS-11 6:53 `check-rest`: "Columns or functions that don't exist." | **They disagree on priority.** DA is right: they error out. Cut the DS sentence (free). |
| Is AI allowed in the coding round? | DA-0 1:25 `ai-off`: "And the live SQL round is usually AI-off, so fluency still matters." | DS-0 1:23 `ai-rounds`: "And some coding rounds allow an assistant and grade how you check its work. Others ban it, so ask the recruiter about each round." | **Different claims about the same round.** The DS wording will last; move DA to it. |
| Simpson's paradox in a test | DA-7 8:27 `simpson-segment`: "So segment before you conclude." | DS-7 2:48 `simpson-def`: "In a randomized test the mix should match, so check it in each arm: a gap is a bug, like an SRM" | **Different lesson.** DA uses an observational study inside its A/B part and never says randomizing should prevent this. "Segment first" also invites the false alarms DS-7 warns about at 3:48. Re-voice DA: "In a randomized test, check that both arms have the same mix before you trust the total." (~88 characters). |
| Day-over-day change with `LAG` | DA-4 6:10 `r-lag`: "Day over day change is the amount minus its lag."<br>DA-4 5:00 `moving-days`: "Rows counts rows, not days." | DS-10 5:31 `r-dod`: "lag puts yesterday's amount on today's row, and you subtract" | **Both skip the trap DA-4 itself teaches** a minute earlier: with a day missing, `LAG` returns the row before, not yesterday. Add "fill in missing days first" to either. |
| Filling missing values | DA-2 4:42 `missing-choose`: "but only if missing really means zero" | DS-9 4:50 `missing-handle`: "The page fills with the mean, ninety." | DA states the condition for its fill; DS fills with the mean and gives no caution. Fold the caution into the DS line, which has to be re-voiced anyway ("the page"). |
| Confidence interval, in words | DA-7 4:51 `ci`: "we're confident the true lift is between one and three" | DS-1 4:51 `ci-not`: "So it isn't a ninety-five percent chance that the mean is in this interval." | Not a contradiction (one is for a stakeholder, and DA-7 5:15 then gives the exact meaning), but a viewer of both will ask. Leave it. |

## Checks run

- pandas 3.1.2 on 64-bit CPython, with and without PyArrow: the category figures, and the warning's new name (`ChainedAssignmentError`).
- PostgreSQL 19.0 (PGlite 0.6.3): refuses GROUP BY ALL and QUALIFY, and plans `count(1)` as `count(*)`.
- Both sample-size formulas, recomputed with SciPy.
- The site: 110 bank questions, and runnable challenges on 4 of 8 topic pages, as narrated.
- Not confirmed: how common AI-allowed SQL rounds are. I found a survey of engineering leaders and prep-site reports, but no company policy for analyst screens.
