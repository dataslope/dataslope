# BackendEngineer: evergreen fixes applied

Folders `be-interview` … `be-ai-round` (Parts 0 to 9). About 2,080 characters voiced (voice drew), no `--force`. Every sentence not listed here is word for word what it was, re-cut free from its kept take.

## Spoken changes

| Video | Beat | Was | Now | Why |
|---|---|---|---|---|
| 0 | `hook-more` | Backend interviews ask those follow-ups more than they used to, and this series is about answering them. | Backend interviews turn on those follow-ups, and this series is about answering them. | AGES 3 |
| 0 | `ai` | What has changed is the coding round. It comes in two kinds. | The coding round comes in two kinds. | AGES 3 |
| 0 | `ai-banned`, new `ai-banned-rule` | …and some rounds are back in person. | Others ban assistants. / Using one without permission can disqualify you, and some of these rounds are in person. | "back" is news |
| 0 | `ai-survey`, `ai-survey-data` | Karat's 2026 survey, 71% and 62% | cut | AGES 1, top ten 1 |
| 0 | `ai-moved` | So the time has moved to live rounds, including those two, where the interviewer watches you reason: … | That's why live rounds matter: the interviewer watches you reason, whether you're extending a project, debugging unfamiliar code or defending a design. | AGES 2: no claim of a shift |
| 0 | `ai-llm` | And system design now takes in features… | System design also takes in features that call a large language model, or LLM: streaming, retries, cost measured in tokens, and prompt injection. | AGES 4 |
| 0 | `series-parts` | After this one, nine videos answer a hundred and twenty-five of the track's questions, each once: … | Nine parts follow: system design in two, then API design, databases, concurrency, designing objects, reading code, algorithms, and the AI-allowed round. | one merged video |
| 0 | `series-python` | The Python fundamentals page is left out… | cut | one merged video |
| 0 | `practice` | Every topic page has concept checks, three of them…, a hundred and ten… | cut | AGES 11 |
| 0 | `next` | As take-homes faded, the round that grew was design. Next: approaching system design. | Next: approaching system design. | AGES 2, top ten 2 |
| 1 | `hook`, new `hook-why` | Prompts like this one are where interviews have grown: fewer take-home projects, and more live design discussion… | Design a URL shortener. / Drawing the boxes is the easy part. Defending every choice behind them is the interview. | AGES 2 |
| 1 | `q4-retry`, new `q4-retry-sim` | …in the page's simulation… | …in this simulation… (that sentence now has its own beat) | "the page's" |
| 1 | `next-10x` | Now give it ten times the traffic. Next: scaling a design. | Next: scaling a design. | Part 2 opens on it |
| 2 | `next-api` | Every box in it talks to the others through an API. Next: API design. | Next: API design. | Part 3 opens on it |
| 3 | `hook-blog` | Most answers here use one example, the page's own: a blog… | Most answers here use one example: a blog, with articles and their comments. | "the page's" |
| 3 | new `r-naming-draft` | (none) | An assistant drafts an endpoint: POST to slash create article. What would you change? | top ten 9 |
| 3 | `next` | Behind every one of these endpoints, the data has to live somewhere. Next: databases. | Next: databases. | Part 4 opens on it |
| 4 | `fanout-run`, new `fanout-sara` | Join the page's twenty-four orders to their line items, to count those too, and each order repeats once per item: … | Say an assistant joins twenty-four orders to their line items, to count the items too. Each order repeats once per item: forty-eight rows, and the revenue more than doubles. (Sara's sentence unchanged, own beat) | top ten 9, "the page's" |
| 5 | `gil-cost`, new `gil-turns` | The consequence: threads give no speedup to CPU-bound Python. | The consequence, on a build with the GIL: threads give no speedup to CPU-bound Python. (the rest unchanged, own beat) | AGES 5, top ten 10 |
| 5 | `block-run`, new `block-holds` | Swap a's await for a blocking sleep. | Say an assistant swaps a's await for a blocking sleep. (the rest unchanged, own beat) | top ten 9 |
| 6 | `solid-laws`, new `solid-over` | Applied everywhere, they produce the over-engineering this video ends on. | Applied everywhere, they produce over-engineering, which is question eight. | one merged video |
| 6 | `next-read` | Most of the code you'll be asked about, you didn't write. Next: … | Next: reading and reviewing code. | Part 7 opens on it |
| 7 | `bugs-survey`, `bugs-survey-debug` | Stack Overflow 2025, 66% and 45% | cut | AGES 6, top ten 5 |
| 8 | `next` | And when an assistant writes the code with you, working code isn't what's graded. Next: … | Next: the AI-allowed round. | Part 9 opens on it |
| 9 | `grade-canva`, new `grade-skills` | Google's twenty twenty-six pilot rubric named the same three skills: … | Three skills decide it: writing prompts, validating the output, and debugging. | AGES 7, top ten 8 |
| 9 | `design-breaker` | The breaker stops calling a provider that keeps failing… | cut | Part 1 explains it |
| 9 | `cost-run`, new `cost-prices` | The page's example: a million requests a day… | Here's an example: a million requests a day… (the prices unchanged, own beat) | "the page's" |
| 9 | `daily-concrete`, new `daily-split` | What you hand to the assistant: boilerplate, test scaffolding, unfamiliar APIs, first drafts. What you don't: security-sensitive code, and the core design. | What you hand over whole, like a mechanical refactor. What you specify closely, like a new endpoint. And what you decide yourself: the core design, and anything touching security. | AGES 8, top ten 4 |
| 9 | `daily-example`, new `daily-caught` | …Once it called our payments client with a parameter that doesn't exist, and the integration test caught it before review. | For example: I run the tests and read its diff like a pull request. / Once, the tests all passed, but it was retrying a payment with no idempotency key, and I caught it in the diff. | AGES 8, top ten 4 |
| 9 | `daily-metr`, `daily-caveat` replaced by `daily-gap` | METR's trial, 19% and 20%, and its later correction | It also helps to show that you measure rather than assume. / How fast a tool feels and how fast it is can be far apart, so time a few tasks both ways. | AGES 9, top ten 3 |
| 9 | `close-practice` | Every topic page on the track has concept checks… | cut; the series ends on "Telling them apart is still your job." | AGES 11 |

`daily-vague` is untouched. `daily-verify` is a new beat holding two sentences that were in `daily-concrete`, unchanged.

## On-screen only

- Part 0: Karat bars, axis and source gone; kicker "The coding round"; the fork page re-spaced and enlarged to fill the page, live-round columns equal thirds. Series page: "Nine parts, 125 questions, each answered once"; Python ghost lines and practice panel gone; bars and heroes larger; the nine names ink in under the headline instead of on "Nine parts", so the page is not empty for a beat.
- Part 1: hook's "fewer / more" cards replaced by two columns over boxes ("Drawing the boxes, the easy part"; "Defending every choice, the interview"); "the page's simulation" → "a simulation"; ladder footnote "Orders of magnitude"; the breaker chart's empty axes come in one sentence earlier; "ten times" lines gone from the last page.
- Part 2: "Every arrow: an API" gone.
- Part 3: item 11 redrawn (the assistant's draft struck, the fix ticked); the last page has the puffin and "Next: databases"; `Cross` in this folder's `parts.tsx` no longer shows two dots before it is drawn.
- Part 4: join labelled "The assistant's join: 48 rows" until the fix.
- Part 5: footnote "Free-threaded, opt-in (experimental in 3.13)" gone; "CPU-bound, with the GIL: they take turns, so no speedup"; "Two fetches, gathered".
- Part 7: survey bars and source gone; "Code that is almost right." larger.
- Part 8: "the page prints" labels reworded ("Its output", "From fib(0) to fib(10), 55", "One pass. The answer: 3", "a cycle", "An order for build steps or tasks").
- Part 9: Google 2026 label → "Three skills decide it"; "The design, with what each concern adds"; "An example"; "Illustrative prices"; question 7 redrawn (hand over whole, specify closely, decide yourself, how you verify, one time it was wrong), METR's bars and source gone, replaced by "How fast it feels … can be far apart … How fast it is" over an empty log of three tasks timed both ways (no figures); practice panel gone from the close, heroes larger.

`check.mjs`: pins dropped with their claims in Part 0 (Karat, practice counts), Part 7 (survey) and Part 9 (METR, rubric year, practice counts). Their `results.json` lose the same fields, on purpose; Part 1's only has the renamed beat.

## Not applied, and why

- AGES 10 (`hook` and `plan` in Part 9, `hook` in Part 7): optional, "only if voiced anyway"; those beats were not voiced.
- AGES 5, `choose-proc`: the report says leave it.
- Part 5 `dead`, "This time, between threads.": the report says "leave it, or add"; left.
- AGES 11's replacement sentence for `practice` ("Each part has a written page…"): cut the beat instead, since it describes the website.
- Top ten 6 (production incident), the REFRAME and CUT verdicts, the nine quick-round cuts: out of scope by the task.
- Jitter simulation in Part 9: the report says keep.
- Improved on the report's wording: `fanout-run` (two sentences, "the items" for "those"), `r-naming-draft` ("drafts an endpoint", easier to hear than "a post to slash create article"), `block-run` ("Say" for "Now say").

## `content/` pages that now disagree

- `content/interview/backend-engineer/ai-assisted-coding.mdx`, "How do you use AI tools in your day-to-day work?" (lines 280 to 293). The page still splits the work as "boilerplate, test scaffolding, unfamiliar APIs, first drafts" against "security-sensitive code, the core design". Suggested: "Give a concrete workflow: what you hand over whole (a mechanical refactor), what you specify closely (a new endpoint), what you decide yourself (the core design, anything touching security), how you verify its output, and one specific time it was wrong and how you caught it." After the METR paragraph, suggested last sentence: "Time a few tasks both ways."
- Same page, lines 36 to 44: "Take-home projects … have lost most of their signal … So the time has moved toward live rounds". The video no longer says anything has moved. Suggested: "That is why live rounds matter: the interviewer can watch you reason, …"
- `content/interview/backend-engineer/index.mdx` line 29: "**Fewer take-homes**, which an assistant can complete unseen, and more live design discussion". The video dropped this claim because the cited source shows no decline. Suggested: "**Live rounds carry more weight than take-homes**, which an assistant can complete unseen: expect design discussion with "why?" follow-ups." Line 27, "some have moved back on site", is the same kind of claim; the video says "some are in person".
- Not contradicted, only no longer in the videos: the Karat, Stack Overflow and Google-pilot footnotes.
