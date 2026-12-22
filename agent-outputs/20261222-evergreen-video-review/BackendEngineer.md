# Backend Engineer, evergreen and age-of-AI review

Parts 0 to 9, about 99 minutes merged. Reviewed 2026-12-22 against the transcript and the on-screen text in `video/src/videos/be-*`.

## Verdict

The track is already strong for the age of AI: it argues from counts, failures and trade-offs, and Part 7, which reviews eight assistant-written lines and finds three bugs, is the model for the rest. Nothing it says is wrong today, and the dating is concentrated in about three minutes: Part 0 from 0:27 to 1:36, Part 7's survey, and four beats of Part 9. The one serious hole is production: nobody is ever asked why a live system is slow or how to ship a change safely.

**Counts.** NOW 0. AGES 11 rows (21 beats). FINE 6 (OWASP's first three editions, Canva's write-up, the interviewing.io guide, Postgres 18's skip scan, Python 3.14's supported build, REST "as first defined"). Questions: 122 judged, 92 KEEP, 21 REFRAME, 9 CUT (122 rows for the track's 125 questions, because Part 8 answers three inside others).

## The ten most valuable changes, ranked

1. **Cut the Karat survey** (Part 0, 1:02 and 1:11). Free. The argument around it reads better without it.
2. **Stop saying take-homes have faded** (Part 0 2:49, Part 1 0:00). One free cut, one short line, and the hook's on-screen "fewer / more" cards. The source the track cites does not show a decline.
3. **Cut METR to one sentence** (Part 9, 9:54 to 10:27). Mostly free.
4. **Redo "how do you use AI day to day"** (Part 9, 9:22 and 9:42). It is the answer a candidate will copy, and "boilerplate" plus "a parameter that doesn't exist" already sound early.
5. **Cut the Stack Overflow figures** (Part 7, 0:38 and 0:49). Free. The survey stopped asking the question.
6. **Add one question on a production incident** (gap 1). Best home: the end of Part 2, or a new part after Part 5. New work, but worth more than every wording fix together.
7. **Rewrite Part 0's series block for one video** (2:07 to 2:49). "Nine videos", "the Python fundamentals page is left out" and the 110 questions all describe the website. See section 3.
8. **Swap Google's 2026 pilot for the three skills it named** (Part 9, 0:35).
9. **Say where the assistant comes in, in the parts that never mention it.** Parts 1 to 6 contain no assistant at all, though half their traps are its usual mistakes. One reworded sentence does it. Part 4, 5:46: "An assistant joins twenty-four orders to their line items, to count those too, and each order repeats once per item: forty-eight rows, and the revenue more than doubles." (re-voice ~168 characters; also removes "the page's"). Part 5, 7:24: "Now say an assistant swaps a's await for a blocking sleep." (~57). Part 3, 9:25: open with "An assistant's draft has a post to slash create article. What would you change?" (~78).
10. **Qualify the GIL claim** (Part 5, 3:20). One sentence protects the whole answer if the default build changes.

## 1. Evergreen: every NOW and AGES line

Character counts are for the replacement text only. Splitting a beat at a sentence break is free (`video/README.md`), so cuts inside a beat are free too. A cut beat can still need its scene's cues moved.

| # | Class | Part · time `beat` | Quote | Why it ages | Replacement | Cost |
|---|---|---|---|---|---|---|
| 1 | AGES | 0 · 1:02 `ai-survey`<br>0 · 1:11 `ai-survey-data` | "Karat, which sells interviewing services, asked four hundred engineering leaders in its 2026 survey, so read its figures as one vendor's."<br>"Seventy-one percent said AI makes technical skills harder to assess. Sixty-two percent of organizations still banned it in technical interviews." | One vendor's survey for one year, with "still" in it. It will be the first line a 2028 viewer notices. The policy split also differs by country in the same report: 38% of U.S. and 68% of Chinese organizations allow AI ([Karat](https://karat.com/engineering-interview-trends-2026/), chart label). | None needed. `ai-why` ("nobody sees how") runs straight into `ai-moved` ("So the time has moved to live rounds"). | cut both beats (free); screen: drop the survey panel in `AiScene.tsx` |
| 2 | AGES | 0 · 2:49 `next`<br>1 · 0:00 `hook` | "As take-homes faded, the round that grew was design."<br>"Prompts like this one are where interviews have grown: fewer take-home projects, and more live design discussion, where every choice gets asked why." | A 2025-26 trend, said twice about 10 seconds apart in the merged video. It is also thinly supported: Karat's report says the take-home *signal* degrades fastest, but still has 45% of U.S. organizations using them and gives no decline. | "Drawing the boxes is the easy part. Every choice behind them gets asked why." | re-voice ~76 characters; cut the sentence in `next`; screen: replace the "Take-home projects: fewer / Live design: more" cards in `be-system-design/HookScene.tsx` |
| 3 | AGES | 0 · 0:04 `hook-more`<br>0 · 0:27 `ai` | "Backend interviews ask those follow-ups more than they used to"<br>"What has changed is the coding round." | "More than they used to" and "what has changed" compare with a past the viewer will not remember. The two kinds of round are the durable part. | "Backend interviews turn on those follow-ups, and this series is about answering them. The coding round comes in two kinds." | re-voice ~122 characters; screen: headline "How AI has changed the interview" in `AiScene.tsx` |
| 4 | AGES | 0 · 1:36 `ai-llm` | "And system design now takes in features" | "Now". The four topics listed after it are durable. | "System design also takes in features that call a large language model, or LLM: streaming, retries, cost measured in tokens, and prompt injection." | re-voice ~145 characters; screen: "System design now takes in…" |
| 5 | AGES | 5 · 3:20 `gil-cost`<br>5 · 8:28 `choose-proc` | "threads give no speedup to CPU-bound Python. They just take turns."<br>"Separate processes sidestep the GIL for true parallelism." | Stated of Python, but true only of the default build. The free-threaded build has been supported since 3.14, and making it the default is left to a future PEP ([PEP 779](https://peps.python.org/pep-0779/)); 3.15 kept it opt-in. If the default flips, the flat claim at 3:20 and the "processes" answer are both wrong, and the caveat only arrives at 3:59. | "The consequence, on a build with the GIL: threads give no speedup to CPU-bound Python. They just take turns." | re-voice ~108 characters; `gil-free` then covers the other build; leave `choose-proc`. Screen: the footnote "Free-threaded, opt-in (experimental in 3.13)" can go |
| 6 | AGES | 7 · 0:38 `bugs-survey`<br>7 · 0:49 `bugs-survey-debug` | "In Stack Overflow's twenty twenty-five developer survey, sixty-six percent of respondents named AI solutions that are almost right, but not quite, as their top frustration."<br>"Forty-five percent said debugging AI-generated code is more time-consuming." | The 2026 survey no longer asks about frustrations ([Stack Overflow 2026, AI](https://survey.stackoverflow.co/2026/ai/)), so these figures cannot be refreshed. The list of bugs that follows is the content and needs no survey. | None needed. "Code that is almost right." runs into "The usual suspects start at the edges." | cut both beats (free); screen: survey bars in `BugsScene.tsx` |
| 7 | AGES | 9 · 0:35 `grade-canva` | "Google's twenty twenty-six pilot rubric named the same three skills: writing prompts, validating the output, and debugging." | A pilot, by definition temporary, reported from internal documents and already widened by October 2026 (the page's own footnote). The three skills last; the pilot does not. Canva's write-up in the same beat is attributed history and is fine. | "Three skills decide it: writing prompts, validating the output, and debugging." | re-voice ~78 characters; screen: "Google pilot rubric, 2026" in `GradeScene.tsx` |
| 8 | AGES | 9 · 9:22 `daily-concrete`<br>9 · 9:42 `daily-example` | "What you hand to the assistant: boilerplate, test scaffolding, unfamiliar APIs, first drafts."<br>"Once it called our payments client with a parameter that doesn't exist" | This is how people split the work in 2024-25. Assistants that run the code catch a made-up parameter themselves, so the example of catching one will sound like not using the tool much. The structure (what you delegate, what you don't, how you check, one failure) is durable. | "What you hand over whole. What you specify closely. And what you decide yourself, like the core design, and anything touching security." | re-voice ~225 characters; second quoted line becomes: "Once it retried a payment call with no idempotency key, and I caught it reading the diff." That also calls back to Part 3. Screen: `DailyScene.tsx` lists |
| 9 | AGES | 9 · 9:54 `daily-metr`<br>9 · 10:11 `daily-caveat` | "It also helps to show that you measure rather than assume. In METR's twenty twenty-five randomized trial, experienced open-source developers took nineteen percent longer on tasks where AI was allowed, while estimating afterward that it had made them about twenty percent faster."<br>"METR has since said that result reflects early twenty twenty-five tools, and its later data points toward a speedup. The lesson that lasts is the size of the gap between how fast a tool feels and how fast it is." | A 2025 result that needs a 2026 correction in the next breath. METR itself says developers "are more sped up from AI tools now" and calls its newer data weak evidence ([METR, Feb 2026](https://metr.org/blog/2026-02-24-uplift-update/)). It costs 33 seconds to reach one lasting sentence. | Keep the first sentence ("It also helps to show that you measure rather than assume.") and the last ("The lesson that lasts is the size of the gap between how fast a tool feels and how fast it is."), reworded: "How fast a tool feels and how fast it is can be far apart, so time a few tasks both ways." | cut the rest (free); re-voice ~88 characters; screen: METR panel |
| 10 | AGES | 9 · 0:00 `hook`<br>9 · 0:12 `plan`<br>7 · 0:00 `hook` | "Some coding rounds now come with an assistant built in"<br>"one behavioral question that's become common"<br>"more and more often an assistant" | "Now", "become common", "more and more often". Mild, and true for years yet. Do these only if the beat is being voiced anyway. | "Some coding rounds come with an assistant built in, so the code will get written either way." | re-voice ~92 characters; optional |
| 11 | AGES | 0 · 2:38 `practice`<br>9 · 10:40 `close-practice` | "Every topic page has concept checks, three of them add challenges that run in the browser, and a bank of a hundred and ten multiple-choice questions covers the whole track."<br>"Every topic page on the track has concept checks, most have code you can run, and a bank of a hundred and ten multiple-choice questions covers the whole track." | Counts of website content (110 questions, three pages with challenges). The spoken number is wrong the day a question is added, and it is said twice in the merged video. Ending Part 9 on "Telling them apart is still your job." is also the stronger ending. | "Each part has a written page with practice questions, and some have challenges you can run." | re-voice ~91 characters; cut `close-practice` (free); screen: both practice panels |

Left alone on purpose: `daily-vague` "like I use Claude Code a lot" (Part 9, 9:16) is a product name that will date, but the owner chose that wording on 2026-11-11 and it is an example, not a claim. The $1 and $5 token prices are marked illustrative on screen and in the voice.

## 2. Age of AI: question by question


### Part 1: Approaching system design  (KEEP 5)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:25 | How do you approach an open-ended system design question? | **KEEP** | Scoping before solving is the skill an assistant cannot do for you. |
| 1:25 | What back-of-the-envelope numbers should you estimate? | **KEEP** | Reasoned, with the peak, the tail and fan-out. Needed to sanity-check any generated design. |
| 3:31 | Design a URL shortener at a high level | **KEEP** | A stock prompt an assistant can recite, but the follow-ups (temporary redirect, ID blocks, guessable keys) carry it. |
| 5:35 | What is a single point of failure, and how do you remove one? | **KEEP** | Goes past redundancy to retry storms and the breaker. |
| 7:07 | What is a CDN, and when do you use one? | **KEEP** | Definition first, but the cost (uncounted clicks, stale takedowns) is judgement. |

### Part 2: Scaling a design  (KEEP 11, REFRAME 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:27 | Horizontal versus vertical scaling? | **KEEP** | Argued from queueing, not from slogans. |
| 1:25 | What is a load balancer, and how does it distribute traffic? | **KEEP** | The measured modulo-versus-ring comparison earns it. |
| 2:29 | Explain the cache-aside pattern | **KEEP** | The "better it works, harder losing it lands" point is the good part. |
| 3:23 | Why is cache invalidation hard? | **KEEP** | Ordering and race reasoning: exactly what to check in generated cache code. |
| 4:33 | What is database replication, and what does it buy you? | **KEEP** | Lag, read-your-writes, lost writes on failover. |
| 5:25 | What is sharding, and how does it differ from partitioning? | **KEEP** | Shard-key choice and its price. |
| 6:18 | Explain the CAP theorem | **KEEP** | Per operation on the running design; most answers stop at the slogan. |
| 7:11 | When do you introduce a message queue? | **KEEP** | At-least-once plus an idempotent consumer. |
| 8:01 | How does rate limiting work? | **KEEP** | Worked cases, then where the count lives. |
| 9:35 | Cache eviction policies (quick) | **REFRAME** | A list. Reframe: "The hit rate drops every night when a batch job reads everything. Which policy caused it?" The LRU/LFU lines survive. |
| 10:04 | Consistency models (quick) | **KEEP** | Ends by matching each to a use. |
| 10:28 | Design a news feed: fan-out on write, or on read? | **KEEP** | Cost per follower, then the hybrid. |

### Part 3: API design  (KEEP 10, REFRAME 4, CUT 2)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:30 | What makes an API RESTful? | **REFRAME** | Mostly definition. Reframe: "An assistant drafted these endpoints. Which would you change, and why?" The answer survives as the reasons. |
| 1:09 | Walk through the main HTTP methods | **KEEP** | The safe/idempotent distinction decides what may be retried. |
| 2:03 | What do the HTTP status code classes mean? | **REFRAME** | Pure recall. Reframe: "This handler returns 200 with an error in the body. What breaks?" `codes-why` is the answer. |
| 2:31 | 401 versus 403 | **KEEP** | Short, and the 404-on-purpose follow-up is a design choice. |
| 3:09 | What is idempotency, and why does it matter? | **KEEP** | One of the best in the track: failure, key, race, constraint. |
| 4:19 | How do you paginate a large collection? | **KEEP** | Measured cost and the drifting-row bug. |
| 5:31 | Sessions versus JWT versus OAuth | **KEEP** | Untangles three things people conflate. |
| 6:33 | When would you choose sessions over stateless JWTs? | **KEEP** | Trade-off with a number on it (15 minutes of access). |
| 7:17 | How do you rate-limit an API, and tell clients? | **KEEP** | The client contract; Part 2 is cited for the counting. |
| 8:19 | REST versus GraphQL versus gRPC | **KEEP** | When each fits, with costs. |
| 9:25 | Naming resources (quick) | **REFRAME** | Fold into the "review these endpoints" question above. |
| 9:44 | Endpoints for a blog (quick) | **REFRAME** | Same: this is the corrected version of the assistant's draft. |
| 10:01 | Versioning (quick) | **KEEP** | What counts as a breaking change is judgement. |
| 10:22 | Error responses (quick) | **KEEP** | Useful as a review checklist. |
| 10:34 | HATEOAS (quick) | **CUT** | The answer itself says most APIs skip it. |
| 10:50 | Content negotiation (quick) | **CUT** | Recall; the framework does it. |

### Part 4: Databases  (KEEP 13, REFRAME 3)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:31 | SQL versus NoSQL | **KEEP** | Decides by access pattern and next year's queries. |
| 1:43 | What is an index, and how does it speed up queries? | **KEEP** | Measured; needed to read any plan. |
| 2:32 | When does an index help, and when does it hurt? | **KEEP** | Assistants suggest indexes freely; this is the check. |
| 3:18 | What is a composite index, and why does column order matter? | **KEEP** | Same. |
| 4:24 | How do you read a query plan? | **KEEP** | Debugging from evidence. |
| 5:36 | Why can a join inflate a sum? | **KEEP** | The query runs and the number is wrong: the classic thing to catch in SQL you did not write. Say so (change 9). |
| 6:26 | What is a transaction, and how do you use one? | **KEEP** | Run to failure and back. |
| 7:05 | What are the SQL isolation levels? | **REFRAME** | Names and defaults. It works as the lead-in to the next question; ask them as one. |
| 7:24 | What anomalies do isolation levels prevent? | **KEEP** | Concrete schedules, plus write skew. |
| 8:33 | Optimistic versus pessimistic locking | **KEEP** | Choice by conflict rate, and across requests. |
| 9:41 | What is a deadlock, and how do you avoid it? | **KEEP** | Cause, detection, ordering. |
| 10:31 | ACID (quick) | **REFRAME** | Recall. Reframe: "Which letter does this bug break?" with the failed transfer from question seven. |
| 10:45 | Normalization versus denormalization (quick) | **KEEP** | Ends in a rule for when. |
| 11:04 | Join types (quick) | **REFRAME** | Recall. Reframe: "The report lost six customers. Which join?" The numbers (24 and 30 rows) already answer it. |
| 11:21 | Primary and foreign keys (quick) | **KEEP** | The unindexed foreign key is a real finding in generated schemas. |
| 11:46 | Covering index (quick) | **KEEP** | Fine. |

### Part 5: Concurrency  (KEEP 13, REFRAME 2, CUT 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:30 | Concurrency versus parallelism | **KEEP** | Amdahl's law makes it more than a definition. |
| 1:12 | Processes versus threads | **KEEP** | Isolation against cost. |
| 1:53 | What is a race condition? | **KEEP** | Counts all twenty orders. The kind of bug tests and assistants both miss. |
| 2:53 | What is the GIL, and why does it exist? | **KEEP** | Keep, with the wording fix in row 5: it is the most datable question in the track. |
| 4:11 | What is a deadlock, and what four conditions cause it? | **KEEP** | Conditions are recall, but the next question uses them. |
| 5:02 | How do you prevent deadlocks in practice? | **KEEP** | One tactic per condition. |
| 6:14 | What is async await, and how does the event loop work? | **KEEP** | A model you can predict from. |
| 7:14 | Why can't you call a blocking function inside a coroutine? | **KEEP** | Easy to miss when reviewing generated async code. |
| 7:58 | Threads versus multiprocessing versus async | **KEEP** | Decision rule. |
| 8:46 | Locks, mutexes, semaphores (quick) | **REFRAME** | Recall. Reframe: "Cap this at five concurrent downloads. What do you use?" |
| 9:05 | Atomic operations (quick) | **KEEP** | Extends the counter. |
| 9:28 | Thread safety (quick) | **KEEP** | Fine. |
| 9:45 | Livelock (quick) | **KEEP** | Told by its symptom. |
| 10:03 | Starvation (quick) | **REFRAME** | Definition. Reframe by symptom, as livelock is. |
| 10:17 | Thread pools (quick) | **KEEP** | Bounding work is the point. |
| 10:27 | Futures and promises (quick) | **CUT** | Vocabulary; the async question already shows one. |

### Part 6: Designing objects  (KEEP 9, REFRAME 3, CUT 3)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:30 | What are cohesion and coupling? | **KEEP** | Counting reasons to change is a review method. |
| 1:29 | Why favor composition over inheritance? | **KEEP** | A base-class change silently zeroes the count. |
| 2:45 | Liskov substitution, in plain terms | **KEEP** | Good: which promise broke, and the fix. |
| 3:41 | Walk through the SOLID principles | **REFRAME** | An assistant recites this. Reframe: "Which principle does this class break, and is it worth fixing?" The shop examples survive. |
| 4:40 | Dependency inversion, with an example | **KEEP** | Separates inversion from injection. |
| 5:36 | What is the Strategy pattern? | **KEEP** | Says when a plain function is better. |
| 6:18 | What is the Observer pattern? | **KEEP** | The failing listener is the value. |
| 7:13 | When does a design pattern become over-engineering? | **KEEP** | The most relevant question here: an unneeded factory is now free to generate and still costs the reader. |
| 8:02 | The four pillars of OOP (quick) | **CUT** | Four definitions, three of them asked again elsewhere in this part. |
| 8:22 | Encapsulation (quick) | **KEEP** | The unguarded constructor makes it a review question. |
| 8:40 | Polymorphism (quick) | **CUT** | Definition by example. |
| 8:49 | Factory (quick) | **REFRAME** | Reframe: "Does this factory earn its place?" Its last sentence is the answer. |
| 9:03 | Singleton (quick) | **KEEP** | Argues the cost. |
| 9:21 | Interface versus abstract class (quick) | **REFRAME** | Recall, with Java and C# details that move. Keep the last sentence. |
| 9:47 | Is-a versus has-a (quick) | **CUT** | Repeats question two. |

### Part 7: Reading and reviewing code  (KEEP 3)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:29 | What kinds of bugs do AI assistants characteristically introduce? | **KEEP** | Which bugs make a noise, and which stay quiet, will outlast any model. |
| 2:19 | What happens in a code comprehension or debugging round? | **KEEP** | A five-step method, run on real code. |
| 4:56 | How do you review code an assistant wrote? | **KEEP** | The best answer in the track. It finds three bugs and two bad tests in eight lines. |

### Part 8: Algorithms as reasoning  (KEEP 22, REFRAME 7, CUT 3)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:19 | What is Big-O, and why do interviewers care? | **KEEP** | Turned into seconds. |
| 1:08 | When do you reach for a hash map? | **KEEP** | With the worst case. |
| 2:13 | What is amortized O(1)? | **KEEP** | The latency-budget point is judgement. |
| 3:07 | When is a stack the right structure? | **KEEP** | Shows what a counter and a queue get wrong. |
| 3:54 | BFS versus DFS | **KEEP** | Decided by memory as well as order. |
| 5:07 | How does a priority queue differ from a queue? | **KEEP** | With the heap costs folded in. |
| 6:00 | Dijkstra's algorithm and its complexity | **KEEP** | The negative edge is worth having. |
| 6:53 | Quicksort and its worst case | **KEEP** | Sorted input as the trap. |
| 7:50 | Merge sort (quick) | **REFRAME** | One comparison question ("which sort, and why?") covers merge, heap, stable and in place. |
| 8:01 | Heapsort (quick) | **REFRAME** | Same. |
| 8:10 | Stable sorting (quick) | **KEEP** | A real bug source. |
| 8:19 | In place versus out of place (quick) | **REFRAME** | Same comparison question. |
| 8:29 | The Master Theorem (quick) | **CUT** | Rarely asked of a backend engineer, instantly looked up. |
| 8:47 | Recursion versus iteration (quick) | **KEEP** | Stack limit matters. |
| 8:57 | Divide and conquer versus DP (quick) | **REFRAME** | Fold into memoization. |
| 9:06 | Memoization versus tabulation (quick) | **KEEP** | 2.7 million calls to 59. |
| 9:19 | Classic DP problems (quick) | **CUT** | A study list, not an answer. |
| 9:29 | When is greedy safe? (quick) | **KEEP** | Counterexample: how to check a plausible solution. |
| 9:46 | Backtracking (quick) | **REFRAME** | Definition plus names. |
| 10:00 | Array versus linked list (quick) | **KEEP** | Fine. |
| 10:12 | BST costs (quick) | **KEEP** | Sorted inserts as the trap. |
| 10:32 | Tree traversals (quick) | **REFRAME** | Recall; keep the uses, drop the definitions. |
| 10:42 | Balanced BST versus heap (quick) | **KEEP** | Choice. |
| 10:52 | Trie (quick) | **KEEP** | Fine. |
| 11:03 | Binary search and its bugs (quick) | **KEEP** | Naming the two bugs is what a reviewer needs. |
| 11:16 | Two pointers (quick) | **KEEP** | Pattern. |
| 11:25 | Sliding window (quick) | **KEEP** | Pattern. |
| 11:34 | Adjacency list versus matrix (quick) | **KEEP** | Sized. |
| 11:49 | Cycle in a directed graph (quick) | **KEEP** | Fine. |
| 12:00 | Topological sort (quick) | **KEEP** | Build steps, migrations. |
| 12:08 | Kahn's algorithm (quick) | **REFRAME** | Fold into topological sort. |
| 12:15 | Bit tricks (quick) | **CUT** | A puzzle. |

### Part 9: The AI-allowed round  (KEEP 6, REFRAME 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:24 | What are interviewers actually grading? | **KEEP** | Whether you drove. Durable; the Google line is not. |
| 1:40 | How should you spend sixty minutes? | **KEEP** | Orient, plan, build, verify lasts. The minutes and "one focused prompt per subtask" describe a 2026 editor assistant. |
| 2:41 | What makes a good prompt to a coding assistant? | **KEEP** | Really "how do you write a specification". Naming the expected answer at each edge is the insight. |
| 3:50 | How would you design a feature that calls an LLM API? | **KEEP** | An unreliable, slow, metered dependency: ordinary backend skill, well applied. |
| 6:00 | How do you estimate the cost of an LLM feature? | **KEEP** | Method, with prices marked illustrative. |
| 7:20 | What is prompt injection, and how do you defend against it? | **KEEP** | Least privilege, confirmation, breaking the trio. Will outlast the ranking. |
| 9:10 | How do you use AI tools in your day-to-day work? | **REFRAME** | Topic is right; the split and the example date. See change 4. Half the answer survives. |


**On the CUTs.** All 9 are quick-round lines, so nothing numbered moves. But each part's `plan` beat says how many questions it has, and Part 0 says "a hundred and twenty-five", so cutting even one means re-voicing those two lines (about 120 and 200 characters). Do them together or not at all. They take about two minutes in total; this is tidying, not a priority.

### Gaps, ranked

1. **"This endpoint got slow, or started failing, an hour ago. Find out why."** Metrics, logs and traces; recent changes; one hypothesis at a time; N+1 queries; when to roll back before you understand. Part 7 has the method for eight lines of code, and nothing applies it to a running system. The words "trace" and "alert" appear only for LLM features.
2. **Shipping a change safely.** Expand-and-contract migrations on a live table, old and new code running together, flags, canaries, rollback. The machine learning track covers this for models; this one never does for code or schemas.
3. **Security beyond login.** Checking that *this* user owns *this* record, SQL injection, secrets, password storage. Part 7 lists "a missing authorization check" in half a sentence, and Part 3 stops at who you are. OWASP's API security list put exactly that check first in its 2019 and 2023 editions.
4. **What to test, and how you would know the tests are any good.** Part 7 shows a test that encodes the bug. Nothing says what deserves a unit, integration or contract test when tests are nearly free to generate.
5. **Keeping two systems consistent.** Writing to the database and the queue together (outbox), sagas, and whether to split the service at all. Part 2 question eight makes the consumer idempotent but not the producer.

### The AI parts and the overview: what lasts

| Claim | Part | Durable or snapshot |
|---|---|---|
| An assistant can finish a take-home, and nobody sees how | 0 · 0:55 | **Durable.** The reason under everything else; lead with it. |
| Two kinds of round: assistant given and graded, or banned | 0 · 0:32 | **Durable as advice** (ask the recruiter, prepare for both), snapshot as a ratio. The video gives no ratio once Karat goes. |
| Using one without permission can disqualify you | 0 · 0:46 | **Durable.** |
| 71% and 62% | 0 · 1:11 | **Snapshot** of January 2026. |
| Design grew as take-homes faded | 0 · 2:49, 1 · 0:00 | **Snapshot**, and not shown by the source. |
| Almost right is the characteristic failure | 7 · 0:29 | **Durable.** The 66% behind it is not. |
| Invented APIs | 7 · 1:14 | **Fading.** Tools that run code catch these. The video already says they are the loud kind, so it survives. |
| Boundaries, assumptions, tests that agree with the bug, scope creep | 7 · 0:55 to 2:01 | **Durable.** True of human code too. |
| Graded on whether you drove | 9 · 0:24 | **Durable.** |
| Google's 2026 rubric | 9 · 0:35 | **Snapshot.** |
| Sixty minutes, one prompt per subtask, every diff reviewed | 9 · 1:40 | **Phases durable, format a snapshot** of a 2025-26 round with an editor assistant. Leave it until rounds change. |
| Treat the model as slow, expensive, rate-limited, nondeterministic | 9 · 3:50 | **Durable.** |
| Cost is requests × tokens × price; pull the largest lever | 9 · 6:00 | **Durable.** |
| OWASP ranked injection first in its first three editions | 9 · 7:30 | **Durable wording** of a dated fact. |
| No reliable boundary between instructions and data; limit the blast radius | 9 · 7:39 to 9:10 | **Durable** while models read both as tokens. |
| 19% slower, felt 20% faster | 9 · 9:54 | **Snapshot**, already corrected by its authors. |

## 3. As one merged video

| Time | Quote | Problem | Fix |
|---|---|---|---|
| 0 · 2:07 `series-parts` | "After this one, nine videos answer a hundred and twenty-five of the track's questions, each once" | There are no other videos. Screen also says "Nine videos, " | "Nine parts follow: system design in two, then API design, databases, concurrency, designing objects, reading code, algorithms, and the AI-allowed round." re-voice ~150 characters |
| 0 · 2:26 `series-python` | "The Python fundamentals page is left out, because it's syntax. Its design questions are covered under concurrency: threads, processes, async and the global interpreter lock." | A viewer never saw the page that is missing | cut (free) |
| 3 · 11:08 `next`, then 4 · 0:00 `hook` | "the data has to live somewhere." / "Behind an API, the data has to live somewhere" | Same sentence twice, seconds apart | In `next` keep only "Next: databases." cut (free) |
| 6 · 10:08 `next-read`, then 7 · 0:00 `hook` | "Most of the code you'll be asked about, you didn't write." / "Most of the code you'll be asked about in an interview, you didn't write." | Same | keep only "Next: reading and reviewing code." cut (free) |
| 1 · 8:39 `next-10x`, then 2 · 0:12 `hook-10x` | "Now give it ten times the traffic." / "Now give it ten times the traffic" | Same | cut the first (free) |
| 8 · 12:32 `next`, then 9 · 0:00 `hook` | "working code isn't what's graded." / "What's graded is everything around it" | Same point twice | cut the first (free) |
| 6 · 4:29 `solid-laws` | "the over-engineering this video ends on" | The merged video does not end there, and neither does the part (seven quick ones follow) | "Applied everywhere, they produce over-engineering, which is question eight." re-voice ~75 characters |
| 1 · 6:19 `q4-retry`, 3 · 0:17 `hook-blog`, 4 · 5:46 `fanout-run`, 9 · 6:17 `cost-run` | "in the page's simulation", "the page's own: a blog", "the page's twenty-four orders", "The page's example" | "The page" is the website's; nothing has introduced it. Screens say it too (`CostScene`, `DesignScene`, `BreakerScene`, `LadderScene`, `RapidOneScene`, `RapidTwoScene`, `AsyncScene`) | Change "the page's" to "this" or "a" when a beat is voiced for another reason; the screens are free |
| 1 · 6:35 `q4-states`, 9 · 4:44 `design-breaker` | "A circuit breaker stops that." / "The breaker stops calling a provider that keeps failing, so retries don't pile onto an outage." | The breaker is explained twice, and backoff with jitter three times (1 · 6:57 `q4-how`; 3 · 7:49 `limit-client`; 9 · 5:28 `design-jitter`) | Cut `design-breaker` (free). The jitter simulation in Part 9 adds something, so keep it |
| 4 · 9:41 `deadlock`, 5 · 4:11 `dead` | "What is a deadlock, and how do you avoid it?" / "What is a deadlock, and what four conditions cause it?" | Asked twice, ending in the same fix (one global order). Rows against threads, so not wrong | Leave it, or add "This time, between threads." (~27 characters) |

Checked and correct: every "Next:" names the part that follows, "Part two, on scaling" (Part 3) is right, and question numbers restart cleanly behind each opener.
