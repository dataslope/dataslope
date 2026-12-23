# LargeLanguageModels: what changed

Videos changed: Llm-1, Llm-2, Llm-2-1, Llm-3, Llm-4, Llm-4-1, Llm-5, and the stand-alone LlmTemperature. "Free" means the sentence was cut from a take already recorded.

## Spoken

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| Llm-1 | pick | "...and how it picks is a knob you control." | "Picking one is a separate step... with settings of its own." | NOW: often the provider sets it |
| Llm-1 | plan | "Notice what's missing from that loop: a plan. The sentence shows up because each step was reasonable, not because anything decided it in advance." | "Notice what's missing from that loop: a written plan. Researchers have caught models thinking several words ahead, but all that ever comes out is the next token." | NOW: published work contradicts it |
| Llm-1 | opening | "This one turns the lesson's opening, a hundred and ninety characters, into thirty-six tokens." | "This one turns a paragraph of a hundred and ninety characters into thirty-six tokens." | "The lesson" |
| Llm-1 | formats, samples | "What the text is matters too. The lesson's prose sample runs four and a half characters a token. Its Python, under two and a half." | "What the text is matters too." (free) "This prose runs four and a half characters a token. This Python, under two and a half." | "The lesson" |
| Llm-1 | models, changed | "...Anthropic says its newest one makes about thirty percent more tokens of the same text than the last." | First two sentences free. "When Anthropic changed its tokenizer, the same text came to about thirty percent more tokens." | AGES |
| Llm-1 | chat, turns | "One more trap. A chat resends its whole history on every turn..." and the 43,500-token example | cut | Llm-3, Llm-4 and Llm-4-1 all explain it |
| Llm-1 | number, next | "And each of those tokens reaches the model as an id, which is just a number. Nothing in nineteen seven seven two says berry is anything like cherry." | cut | It followed the chat example, and Llm-2 opens on the same point |
| Llm-1 | end (new) | nothing | "So count the tokens first, and then compare the prices." | The part needed a last line after the cuts |
| Llm-2 | toy | "Here's the lesson's tiny version, with three numbers per word." | "Here's a tiny version, with three numbers per word." | "The lesson" |
| Llm-2 | repeat, layers | "And the block repeats. Thirty-two times, in the lesson's mid-sized model." | "And the block repeats." (free) "In this mid-sized example, thirty-two times." | "The lesson" |
| Llm-2 | best, replacing next | "Something still has to pick one." | "The highest are its best guesses at what comes next." | Llm-2-1 plays next, and it goes back to attention |
| Llm-2-1 | toy | "The lesson keeps it small. Three tokens..." | "We'll keep it small. Three tokens: trophy, suitcase, and the pronoun itself. And two numbers in each vector." | "The lesson" |
| Llm-3 | settings (new) | nothing | "Some models let you set these, and others choose for you." | Top-ten change 4 |
| Llm-3 | check | "Whether a real answer exists isn't something it can check." | "On its own, it can't check whether a real answer exists." | AGES: true only without tools |
| Llm-3 | shape, sense | "...But nothing marks a fact as, I actually know this one." | "It's read millions of citations, so it nails the shape: names, a year, a journal." (free) "It has some sense of what it knows, but that sense is easy to fool." | NOW |
| Llm-3 | hedge-why | "...but they land on right and wrong answers alike, because nothing inside knows which ones are wrong." | "You'll get more hedges... but some land on right answers, and some wrong ones get through, because its sense of what it knows is shaky." | NOW |
| Llm-3 | tools (new) | nothing | "And many apps hand the model tools, like web search or a calculator, so it can look things up instead of guessing." | Addition: tools |
| Llm-3 | ctx-in | "Pasting in the source means filling the context window." | "Everything you paste and everything it looks up goes into the context window." | It now follows the tools line |
| Llm-3 | middle, sag, lost | "...Facts at the start and the end come back reliably. The middle sags. It's called lost in the middle." | "Facts at the start and the end come back most reliably, and the middle can sag." The sentences either side are free. | AGES: how much it sags varies by model |
| Llm-3 | raw, ask, again (new scene) | nothing | "So far, this machine only continues text. So how does it become an assistant? Ask a freshly trained one to explain the moon landing to a six-year-old, and it may just write more requests like yours. That's a plausible continuation, too. So it's trained again, on examples of good answers, and then on people's ratings, until a helpful reply is the likeliest continuation." | Addition: from raw model to assistant |
| Llm-3 | reason-in | "Reasoning models spend tokens on purpose." | "Reasoning models take that training one step further." | It now follows the new scene |
| Llm-3 | returns, gain | "More thinking helps, up to a point. The first five hundred tokens buy nearly two thirds of the gain." | "More thinking helps, up to a point." (free) "The first stretch buys most of the gain." | AGES: a made-up curve spoken as a measurement |
| Llm-3 | flat | "Past eight thousand, doubling the budget buys nothing at all." | "And after a while, doubling the budget buys almost nothing." | Same |
| Llm-3 | next | "Every token the model reads, writes or thinks ends up on the bill. So what does a token actually cost?" | cut | Llm-4 opens on both sentences |
| Llm-4 | sheet | "Every big provider prices tokens the same way: five prices per million tokens, always in the same proportions." | "Most big providers price tokens the same way: five prices per million tokens, in roughly the same proportions." | NOW |
| Llm-4 | ratios | "The prices keep falling. The ratios hardly move." | "The prices change every few months. The ratios change too, just more slowly." | NOW |
| Llm-4 | tenth, twentieth | "That's about a tenth of the work, and some models now charge a twentieth. On Sonnet, ten cents a turn becomes half a cent." | "That's about a tenth of the work, so it sells for about a tenth of the price, and sometimes less. Say input costs two dollars a million tokens, and a cache hit costs a twentieth of that. Then ten cents a turn becomes half a cent." | AGES |
| Llm-4 | sizes, example, replacing market, ratio, spread | "Here's the market in October twenty twenty-six. Output is five times input in eight of these ten rows, and never less. But the cheapest input... is a hundredth of the priciest, ten dollars." | "Then there's the model itself. Providers sell several sizes, and the small one costs a fraction of the big one. Take three example prices. A small model: ten cents a million tokens in, fifty cents out. A mid-size one: two dollars in, ten out. And a large one: four in, twenty out." | NOW |
| Llm-4 | length, replacing threshold, oversized | "And half these rows hide a length threshold. Past two hundred seventy-two thousand tokens on GPT six, the whole request pays double for its input. So on Sol, a three-hundred-thousand-token prompt costs a dollar twenty to send, not sixty cents." | "Watch for length, too. Past a certain size, some models charge more for the whole request." | AGES |
| Llm-4 | half-cent | "On Sonnet, that's about half a cent." | "On the mid-size model, that's about half a cent." | AGES |
| Llm-4 | volume | "...Twenty-seven dollars on Haiku, twenty-seven hundred on Fable." | "That's five hundred and forty dollars. On the small model, twenty-seven. On the large one, a thousand and eighty." | NOW |
| Llm-4 | apart | "Same task, same tokens, a hundred times apart." | "Same task, same tokens, forty times apart." | NOW. The report said cut; at the example prices it is a fixed fact, so it stays |
| Llm-4 | ten-turns | "On Sonnet, ten turns cost thirteen cents." | "At the mid-size price, ten turns cost thirteen cents." | AGES |
| Llm-4 | guess, answer | "Code review on Opus looks like the big line. It isn't. Document summaries on Sonnet are..." | "Code review, on the large model, looks like the big line. It isn't. Document summaries are, at eight hundred sixty-four dollars a month, because volume and tokens multiply." | AGES |
| Llm-4 | route-cost | "...four thousand and fifty dollars a month on Opus, and a hundred and one on Haiku." | "Fifty thousand classifications a day cost about four thousand dollars a month on the large model, and about a hundred on the small one." | AGES |
| Llm-4 | test, replacing next | "Passes what? That takes a test, and that's next: measuring whether a model is good enough." | "A cheap model only saves money if its answers are good enough. So you need a way to test that." | Works before Llm-4-1, before Llm-5, and alone |
| Llm-4-1 | bills, more-bills | "On Sonnet, ten turns cost thirteen cents..." | "Say input costs two dollars a million tokens, and output ten. Then ten turns cost thirteen cents." The rest is free. | AGES |
| Llm-4-1 | twentieth | "...is read back, on Sonnet, at a twentieth of the price." | "You still send it all, but whatever you sent last turn, system prompt included, is read back at a fraction of the price. Here, a twentieth." | AGES |
| Llm-5 | sat-now | "Every frontier model clears ninety-two on MMLU. GPQA Diamond, built to replace it, has its leaders around ninety-five." | "By twenty twenty-six, every frontier model cleared ninety-two on MMLU. And GPQA Diamond, built to replace it, had its leaders around ninety-five." | AGES |
| Llm-5 | sat-fast, sat-exam | "And tests fill up fast... in twenty months." | "And tests fill up fast." (free) "Humanity's Last Exam went from every model under ten percent to the best near sixty, in its first twenty months." | AGES |
| Llm-5 | swe-drop | "That's why OpenAI stopped reporting SWE-bench Verified in February..." | "That's why, in early twenty twenty-six, OpenAI stopped reporting SWE-bench Verified: models could recite some of its fixes." | AGES: no year |
| Llm-5 | cost-gaps | "Opus buys one point over Sonnet, for twice the money. Fable buys nothing over Opus, at two and a half times the price." | "The large model buys one point over the mid-size one, for twice the money. The flagship buys nothing more, at two and a half times the price." | NOW |
| Llm-5 | price, cost-error | "So price the errors. Sonnet's three points mean thirty thousand fewer a month, at about five cents each." | "So price the errors." (free) "The mid-size model's three points over the small one mean thirty thousand fewer a month, at about five cents each." | AGES |
| LlmTemperature | rule | "So turn temperature DOWN when there's one right answer, like extraction or code. And turn it UP when you want variety." | "So a LOW temperature plays it safe, when there's one right answer, like extraction or code. And a HIGH one brings variety." | NOW: you often can't turn it |
| LlmTemperature | choose (new) | nothing | "Some models let you set it, and others choose it for you. Either way... it's behind every word." | Same |

## On screen only

- **Llm-1:** "No written plan, no database." with "It may be thinking several words ahead, but all that comes out is one more token." The chat figure is gone (`ChatScene.tsx` deleted). "The lesson's" is off five figure titles and notes. The Anthropic note names no model, and its source line reads "Anthropic, Pricing, October 2026". Closing note: "Count the tokens first, then compare the prices."
- **Llm-2:** "the lesson's" is off seven figure titles; Fig. 21 now credits DeepSeek-V3's technical report. The closing scene lights the top two scores and carries the closing line in place of the "next" row.
- **Llm-2-1:** Fig. 1 is "One sentence", and the numbers are labelled as examples.
- **Llm-3:** new Fig. 18 (`AssistantScene.tsx`), so later figures move up one, to Fig. 22. "Tell me if you don't know" now shows "Some right ones get hedged, some wrong ones don't." and "Its sense of what it knows is shaky." A fifth fix: "Give it tools: web search, a calculator." A lamp beside each continuation reads "I know this one."; on the invented citation it adds "Fooled." "The lesson's" is off the figure titles. The closing row of bill chips went with the cut line.
- **Llm-4:** Fig. 5 is three rows (small, mid-size, large) headed "Example prices, USD per million tokens" (`SizesScene.tsx` replaces `MarketScene.tsx`). Fig. 6 is one example length threshold. Every table names sizes and says "at the example prices". Closing note: "Cheap only pays if the answers are good enough. So test them."
- **Llm-4-1:** figures say "at example prices: $2 in, $10 out per million tokens".
- **Llm-5:** Fig. 1 and Fig. 15 use small, mid-size, large and flagship, and say "example prices". Fig. 5 is "Where the top scores sat by September 2026, 0 to 100". SWE-bench Verified appears before the note about it.
- **LlmTemperature:** "Low plays it safe." and "High brings variety.", then the two closing lines.

## Numbers

- Llm-4: all bills on screen come from `measurements.json` through `data.ts`, at $0.10/$0.50, $2/$10 and $4/$20. `measure.py` reproduces the output of all 7 lesson blocks it runs. tiktoken is not installed here, so I ran it with a stand-in encoder built on OpenAI's published o200k_base ranks.
- Llm-4-1 and Llm-5: `measure.py` matches the lessons' 2 and 6 blocks. Llm-5's `measurements.json` differs from before only in the tier names and the Python and numpy versions it records.
- Llm-3's `measure.py` runs against the edited lesson pages and gives the same numbers; only the numpy version it would record differs, so `measurements.json` is unchanged.
- Llm-1's `measure.py` and `measurements.json` are unchanged, so they still hold the chat example that no scene uses.

## Not applied

- **Change 3** (leave the deep dives out of the merged video): the owner decided they stay. The repeats between Llm-2 and Llm-2-1, and between Llm-4 and Llm-4-1, therefore stay too.
- **Missing, items 3 to 5** (retrieval by name, what not to trust it with, the share of time given to cost): out of scope.
- **The FINE rows**: left as they are. That includes GPT-6 Astra in Llm-5, which the figure dates to September 2026.

## Source for the new scene

Fig. 18 in Llm-3 quotes GPT-3's and InstructGPT's replies from OpenAI's "Aligning language models to follow instructions" (27 January 2022). The live page loads that example by script, so I checked the wording against search excerpts of it; the coordinator then matched it word for word in several independent write-ups.

## Pages in `content/courses/how-llms-work/` that disagreed

The coordinator has applied all of these, and the pages now agree with the videos. Line numbers are from before those edits.

| Page, line | It says | Suggested |
| --- | --- | --- |
| what-a-language-model-is.mdx:60-63 | "any plan, any goal, any representation of the finished sentence... not because anything decided in advance what the sentence would be" | "Notice what this loop does *not* contain: a written plan. Researchers have found models thinking several words ahead, but the only thing that ever comes out is the next token." |
| what-a-language-model-is.mdx:83-84 | "the choice of how to draw from it is a knob you control" | "the choice of how to draw from it is a separate step with its own settings, which some providers let you change" |
| what-a-language-model-is.mdx:171-184 | Quiz: "Why does the phrase 'the model has no plan' matter?", "Nothing represents the finished text in advance" | Ask about "no written plan", and explain: "Whatever it anticipates internally, it commits to one token at a time, which is why a generation can drift or paint itself into a corner." |
| why-models-hallucinate.mdx:36 | Caption: "nothing inside it marks a fact as absent" | "The model produces fluent text either way, and its own sense of what it knows is easy to fool." |
| why-models-hallucinate.mdx:44-47 | "What it does not have is a mechanism that distinguishes..." and "There is no confidence tag attached to a fact." | "What it does not have is a reliable way to tell the two apart. Models carry some internal signal for what they know, but it misfires, and a familiar-looking name can be enough to set it off." |
| why-models-hallucinate.mdx:142-144 | "because nothing inside the process knows which answers are wrong" | "because the model's sense of which answers it knows is unreliable" |
| pricing-structure.mdx:27-29 | "remarkably stable across vendors and across years, even as the absolute prices fall" | "Those relationships change more slowly than the prices themselves, which move every few months." |
| pricing-structure.mdx:155-160 | Callout titled "Prices fall, structure does not" | Title: "Prices change fast, structure slowly" |

No page says how a raw model becomes an assistant; Llm-3 now does. `sampling.mdx` already says the knobs are often gone, and the pricing pages already use small, mid-size, large and flagship.
