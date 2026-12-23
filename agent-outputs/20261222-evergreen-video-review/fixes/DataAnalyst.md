# Data Analyst series: what was changed

Nine videos changed (`da-*`). 2,121 characters of new speech by `changes.mjs`; a little more was billed, because one Lag line was voiced twice.

## Spoken changes

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| 0 Interview | `ai` | AI has changed some of it. Checking now matters more than writing, because a plausible query is cheap to produce. Expect to be handed one an assistant wrote, and asked: is it right? | An AI assistant can write a plausible query in seconds, and a wrong one looks just like a right one. So expect to be handed one, and asked: is it right? | A snapshot of the year in the first minute |
| 0 Interview | `ai-use`, `ai-bi` | (two beats on responsible use and BI tools) | cut | Part 8 says both in full |
| 0 Interview | `ai-off` → `ai-rounds` | And the live SQL round is usually AI-off, so fluency still matters. Ask the recruiter about each round. | Some coding rounds allow an assistant, and others ban it. So practice without one, and ask the recruiter about each round. | Policies differ and change |
| 0 Interview | `series` | This series follows the track, one video per topic page, from SQL to AI-assisted analysis: a hundred and fifty-six questions in all, each answered once, in the video of the page it belongs to. | Eight parts follow, with a hundred and fifty-six questions, from SQL to checking an assistant's work. | One merged video, no pages |
| 0 Interview | `series-how` | Each video works through… | Each part works through… | Merge |
| 0 Interview | `practice` | (concept checks, challenges, a bank of 110) | cut | Site-only, and the count goes stale |
| 0 Interview | `next` | Almost every interview has a SQL screen, so the series starts there. Next: SQL. | Next: SQL. | Hand-off |
| 1 SQL | `nulls-faster` | Count of one is no faster, and on Postgres before version nineteen, it's a little slower. | Count of one is no faster than count star. | Version detail |
| 1 SQL | `nulls-distinct` | (second sentence of `nulls-faster`) | same words, own beat | So the edit costs one sentence |
| 1 SQL | `rapid-fourteen` | Now, fourteen questions, one answer each. | Now, fourteen things to know when you check someone else's query. | Top-ten item 4 |
| 1 SQL | `next` | Every one of these comes back when the table is a data frame. Next: pandas. | Next: pandas. | Hand-off |
| 2 Pandas | `copy-in` | The next one is the warning everybody has seen. | The next one is a write that never lands. | The warning is gone from pandas |
| 2 Pandas | `copy` | Why do you get a setting with copy warning, and how do you avoid it? | You set a value on some filtered rows, and the frame didn't change. Why? | Ask about the bug (shared wording) |
| 2 Pandas | `copy-three` | Pandas three makes that explicit, with copy on write: … | Since pandas three, that's explicit: with copy on write, the filtered rows are their own copy. | Stays true after version 3 |
| 2 Pandas | `copy-error` | The frame doesn't change, and the warning is now chained assignment error. Older pandas said setting with copy, and interviewers still ask about it. | The frame doesn't change, and pandas warns you: chained assignment error. | "now", and a claim about interviews this year |
| 2 Pandas | `copy-subset`, `copy-parent` | In pandas three, anything you take from a frame acts as a copy. Set the subset… | Since pandas three, anything… (second sentence is its own beat) | As above |
| 2 Pandas | `rapid-in`, `rapid-thirteen` | That's the seventeen traps. Now, thirteen questions, one answer each. | That's the seventeen traps. Now, thirteen calls to recognize in code you didn't write. | Item 4 |
| 2 Pandas | `r-cat` | …Three hundred regions drop from eight thousand nine hundred bytes to four hundred eighteen. | sentence cut | True only in 32-bit WebAssembly Python |
| 2 Pandas | `next` | A number from pandas is only half an answer. The other half is what it means. Next: … | Next: statistics and communication. | Hand-off |
| 3 Statistics | `next` | Back to SQL, for the questions that turn a good screen into a great one: … | Next: advanced SQL. | Hand-off |
| 4 Advanced SQL | `qualify` | …DuckDB, Snowflake and BigQuery support it. | sentence cut | Support list |
| 4 Advanced SQL | `qualify-where` | Postgres and SQL Server don't, so there you wrap the query. | Where your database doesn't have it, wrap the query. | Support list |
| 4 Advanced SQL | `r-lag-gap` | (new) | Like the moving average, lag counts rows, not days, so fill in any missing dates first. | Cross-track table; points back to question 10 |
| 5 Spreadsheets | `hook`, `hook-formula` | Nearly every analyst loop has a spreadsheet round, because that's where quick analysis still happens. The questions are rarely about menus. They're about… | Spreadsheet questions are rarely about menus. They're about… | Unsourced, and contradicts Part 0 |
| 5 Spreadsheets | `xlookup-newer` | It's the newer lookup, in Excel three sixty-five and twenty twenty-one or later; older versions don't have it. | cut | Warns about retired versions |
| 5 Spreadsheets | `rapid-in` | The last eight each fit in a single cell. | The last eight are things you'll meet in a sheet you inherit. | Item 4 |
| 6 Visualization | `r-tools` | …Tableau is built for exploring, Power BI fits the Microsoft stack, and Looker defines metrics as code… | sentence cut | Product positioning |
| 7 A/B testing | `power-n` | …three thousand eight hundred forty-one users in each arm. Halve the lift, and it's fourteen thousand seven hundred fifty-one… | …about three thousand eight hundred forty… about fourteen thousand seven hundred fifty… | Shared wording |
| 7 A/B testing | `simpson-segment` | So segment before you conclude. | In a randomized test, check that both arms have the same mix before you trust the overall number. | Shared wording |
| 7 A/B testing | `next` | An assistant can now draft every one of these answers in seconds. Knowing which drafts to trust is the last round. Next: … | Next: AI-assisted analysis. | Hand-off, "now" |
| 8 AI-assisted | `hook-test` | Interviewers know it, and it has changed what they test: less can you write this query, more can you tell whether it's right. | Interviewers know it. So they don't only ask if you can write this query. They ask if you can tell whether it's right. | "has changed" |
| 8 AI-assisted | `plan`, `plan-split` | Nine questions finish the series. … | Nine questions finish the track. … (own beat) | Merge |
| 8 AI-assisted | `changed-in` | First, what the loop looks like now. | First, the interview itself. | "now" |
| 8 AI-assisted | `changed-core` | …and it's usually AI off, so fluency still matters. | …and you may not get an assistant there, so fluency counts. | Policy snapshot |
| 8 AI-assisted | `mistakes-recall` | Remember the opening query. | cut | In the merge, Part 0 has an opening query too |
| 8 AI-assisted | `hallucinate-draft` | Let the model draft words around numbers you computed, and never let it compute them itself. | The model can draft the words. But if it hands you a number, ask for the query behind it, and run that yourself. | Top-ten item 6 |
| 8 AI-assisted | `hallucinate-cut` | (last sentence of the beat above) | own beat | So the edit costs one line |
| 8 AI-assisted | `close` | To practice, the question bank has a hundred and ten more… That's the whole data analyst track. | That's the whole data analyst track. | Count goes stale |

## On screen only

- 0 Interview: the AI scene is new. Part 8's wrong and right January queries, their totals, two gray badges ("allowed in some", "banned in others") and the advice. The map scene now reads "Eight parts, 156 questions."; the chart by page and the practice line are gone.
- 1 SQL: GROUP BY ALL note is "Not every database has it. Check yours." The rapid-fire headline matches the new lead-in.
- 2 Pandas: question card 11 carries the new question; "Older pandas: SettingWithCopyWarning" stays as a small note for searchers. The categorical bars have no byte labels. "A copy doesn't" has its capital.
- 4 Advanced SQL: QUALIFY notes name no engines. The Lag figure says "The row before, not the day before" and "Fill in any missing dates first".
- 5 Spreadsheets: the two XLOOKUP version notes are gone. New rapid-fire headline.
- 6 Visualization: the captions under the three BI tools are gone.
- 7 A/B testing: the bars read 3,840 and 14,750, labelled "Users needed in each arm, to the nearest ten".
- 8 AI-assisted: the question-bank line is gone from the end. The privacy note reads "Made up: no real customer in it" (it said "for this video").

## Checks that changed

- `da-interview/check.mjs` now counts the questions in each part and fails if a part's spoken count disagrees. Its `results.json` holds only those counts.
- `da-ai-assisted/check.mjs` and `results.json` no longer count the question bank.

## Not applied

- Top-ten items 3 (a worked "how would you analyze this?" case) and 9 (questions as broken queries): told not to.
- All CUT and REFRAME verdicts and the Gaps: out of scope. No rapid-fire question was cut or renumbered.
- "Almost every interview" (Part 6), "almost every take-home" (Part 4) and "almost every data analyst interview" (Part 1): the review calls the first two fine to leave.
- Hand-offs in Part 4 ("Results like these usually end up in a spreadsheet…"), Part 5 and Part 6 keep a sentence before "Next:", because each one carries content and works in both places.
- Part 8 question 1 stays "How has the data analyst interview changed with AI?", since it is the interview question itself.
- `r-shape` memory output stays: the review does not fault it.

## Pages that now disagree (not edited)

All in `content/interview/data-analyst/`.

| Page | Line | It says | Suggested |
| --- | --- | --- | --- |
| `index.mdx` | 29 | AI-on and AI-off rounds. The live SQL screen is usually AI-off, so fluency still matters. Ask the recruiter about each round. | Some coding rounds allow an assistant and others ban it, so practice without one and ask the recruiter about each round. |
| `ai-assisted-analysis.mdx` | 21-22 | it is usually AI-off, so fluency still matters | you may not get an assistant there, so fluency counts |
| `ai-assisted-analysis.mdx` | 115-116 | Let the model draft prose around numbers you computed, never compute the numbers itself | Let the model draft the prose. If it gives you a number, ask for the query behind it and run that yourself. |
| `ab-testing-and-metrics.mdx` | 211 | The lesson: segment before you conclude | In a randomized test, check that both arms have the same mix before you trust the overall number. |
| `ab-testing-and-metrics.mdx` | 281 | Segment before concluding. | Check that both arms have the same mix before trusting the overall number. |
| `advanced-sql.mdx` | 177-192 | (LAG, with no caution) | LAG reads the previous row, not the previous day, so fill in missing dates first. |

`pandas.mdx` 113 asks question 11 in other words ("Why does chained assignment not update a DataFrame, and what was `SettingWithCopyWarning`?"); the answers agree, so no edit is needed.

Not in conflict, but tied to versions the videos no longer name: `sql.mdx` 89-90, `excel-and-spreadsheets.mdx` 66, `advanced-sql.mdx` 233, `data-visualization.mdx` 312-318.
