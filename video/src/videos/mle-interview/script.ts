import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "The interview" (16:9), Part 0 of the Machine Learning
 * Engineer interview prep videos
 * (agent-outputs/20261120-1400-machine-learning-engineer-interview-video-plan.md,
 * "0, The interview"), after
 * content/interview/machine-learning-engineer/index.mdx and
 * llm-systems-and-evals.mdx's "How has the ML Engineer interview changed with
 * LLMs?", which it answers ("llm" to "llm-ask"): the rounds and what they
 * probe, what LLMs added, the map of the eleven parts, and the bridge into
 * Part 1.
 *
 * It opens one merged video, its eleven parts in order after it, and also plays
 * alone on the track's page. So it speaks of parts, never of videos or pages,
 * and it counts only what the parts themselves count: 140 questions, the sum
 * of the number each part gives in its opening.
 *
 * An overview: no question cards. Its own opening, unlike the capybara's two
 * follow-ups or the Data Scientist route: the classic system design prompt,
 * in the page's words, "Design a fraud detection system.", above "Design an
 * assistant over our documents." and "This LLM feature is too slow and too
 * expensive. Fix it.", with the red panda beside them, because the second
 * pair is what Parts 9 and 10 answer and the first is what Parts 1 to 8 do.
 *
 * On screen, scene by scene: plain text grouped by spacing and hairlines, no
 * cards, the red panda plus two spots (an open coin purse, for "too
 * expensive", and a whiteboard marker for the rounds; Part 3 already has a
 * stopwatch, so "too slow" is left to the words). Colors keep the series'
 * meanings: yellow is what the narration points at, blue is data, and nothing
 * here is a trap or an answer, so nothing is red or green.
 *   - "hook" to "hook-both": the classic prompt, inked in the serif as said;
 *     then the two others below it, under "Expect these too", each on its
 *     words, the coin purse beside the second, small. The red panda at the
 *     right. The classic prompt stays in full ink: it is still asked, so it
 *     is not struck or faded. "hook-both" lights it and then the other two,
 *     on "still asks" and "added".
 *   - "rounds" to "rounds-more": the three rounds as three columns with
 *     hairlines between, "Coding", "ML concepts", "ML system design", the
 *     marker spot beside the third; then, on "four areas", a ruled list under
 *     them, the index's four probes, each name lit yellow as said and its
 *     topics as a line of words after it, and the parts that answer it small
 *     at the right end (data.ts PROBES): monitoring and drift are Part 8's,
 *     latency and cost Part 7's. So the map starts here. "rounds-more" adds
 *     one more row under a hairline, set apart, "Also covered", with "Parts
 *     4, 5 and 6". The index's coding bullet also names pandas; no part asks
 *     a pandas question, so it is neither said nor shown.
 *   - "llm" to "llm-ask": "Classical ML didn't leave" as the headline; under
 *     it the page's four additions as a numbered list, the four names inking
 *     on "four things" and each lit, with its part right-aligned (data.ts
 *     ADDED) and its topics, on its own beat: application design, "Parts 6
 *     and 10" (retrieval in 6, tool use and agents in 10); inference
 *     economics, "Part 9", its topics in the index's words (the KV cache;
 *     batching, quantization and speculative decoding); evaluation, "Part
 *     10"; when not to use an LLM, "Part 10", with the page's answer in one
 *     line (its cases, and why the question matters, are how Part 10 ends).
 *     "llm-ask" sets "Ask the recruiter about each round" under the list,
 *     with "AI-on coding rounds at some companies" above it.
 *   - "series" to "next": "Decisions, and how you'd know" as the headline,
 *     with the four phrases of "series-why" one to a line under it, each lit as
 *     said; then the ten parts as a bar chart of the questions each answers
 *     (data.ts PARTS, 12 to 19 a bar, 4 and 6 for the LLM parts), each bar
 *     topped by its own small hero, in order, rising as "series-parts" and
 *     "series-case" name them; the total, "140 questions", over it. The case
 *     is the last column, without a bar, and "then a case, start to finish"
 *     joins the total as it comes in. "next-in" lights Part 1's bar, and <NextLine> "Next: generalization and evaluation"
 *     follows on "Next".
 *
 * Facts, all from the pages or the parts (check.mjs fails if a page stops
 * saying what the narration quotes, if a part's own count of its questions
 * stops matching data.ts, or if the narration stops saying their total):
 *   - "hook" to "hook-llm": llm-systems-and-evals.mdx's intro ("ML system
 *     design rounds used to mean "design a recommender" or "design fraud
 *     detection" ... just as often "design an assistant over our documents"
 *     or "this LLM feature is too slow and too expensive; fix it""). How often
 *     each is asked has no source, so the narration only says to expect both.
 *   - "rounds": index.mdx, "Expect a coding/DSA round, an ML-concepts round,
 *     and an ML system design round". The page names three rounds and four
 *     areas probed across them; the plan's "the four rounds" is the four
 *     areas, and the narration says it the page's way.
 *   - "rounds-probe" to "rounds-ops": index.mdx, "What interviewers probe",
 *     the four bullets. "rounds-more": the index's "Topics" list, whose
 *     statistics, deep learning and NLP pages are none of the four probes;
 *     the plan gives each a part (4, 5 and 6).
 *   - "hook-both": the video's own framing of the plan's two halves (Parts 1
 *     to 8, and 9 and 10).
 *   - "llm" to "llm-not": llm-systems-and-evals.mdx, "How has the ML Engineer
 *     interview changed with LLMs?" ("Classical ML did not leave: expect bias
 *     and variance, leakage, metrics, and a coding round"; the four bold
 *     items, nearly verbatim). On screen, "llm-econ"'s topics take the
 *     index's wording of the same item ("where GPU memory goes (the KV
 *     cache), and what batching, quantization, and speculative decoding
 *     buy"), and item 4's line is the page's "When should you not use an
 *     LLM?" ("When a smaller model or a rule does the job better").
 *   - "llm-ask": index.mdx, "AI-on coding rounds at some companies. Ask the
 *     recruiter about each round."
 *   - "series", "series-why": the plan's "What the series is for" ("why a
 *     model fails on new data, which model and loss fit a problem, what a serving system
 *     costs, and how you would know it broke").
 *   - "series-count": the ten parts' own counts, 12, 18, 15, 17, 15, 19, 17,
 *     17, 4 and 6.
 *   - "next-in": the plan's bridge into Part 1 ("the first thing every ML
 *     round tests is whether a model works on data it has not seen").
 *
 * Written for Drew's ear: ML, LLM, AI, GPU and NLP in plain caps (LLM is
 * expanded once, in "hook-both", the first time it is said outside the
 * quoted prompt: expanding it inside "hook-llm" would break the prompt's
 * own words); MLOps is in the lexicon ("em-el-ops"); CI/CD is written "CI
 * CD" in the narration only (two plain-caps initialisms, so the voice reads
 * the letters and no slash, as Part 8 does), and stays "CI/CD" on screen
 * and in check.mjs's page quote; NumPy as written; no sentence opens with
 * "A" before an initialism; numbers as they are said.
 */
export const script: NarrationScript = {
  id: "mle-interview",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    {
      id: "hook",
      scene: true,
      text: "Design a fraud detection system. That's the classic machine learning system design prompt.",
      pauseAfter: 0.6,
    },
    {
      id: "hook-too",
      text: "Expect this one too: design an assistant over our documents.",
    },
    {
      id: "hook-llm",
      text: "Or: this LLM feature is too slow and too expensive. Fix it.",
      pauseAfter: 0.8,
    },
    {
      id: "hook-both",
      text: "We'll cover both kinds: what every ML round still asks, and what large language models, LLMs, added.",
      pauseAfter: 0.8,
    },
    {
      id: "rounds",
      scene: true,
      text: "Expect three rounds: coding, ML concepts, and ML system design. Across them, interviewers probe four areas.",
      pauseAfter: 0.6,
    },
    {
      id: "rounds-probe",
      text: "ML fundamentals: supervised and unsupervised learning, over- and underfitting, regularization, metrics and leakage.",
      pauseAfter: 0.5,
    },
    {
      id: "rounds-coding",
      text: "Coding: data structures and algorithms, plus NumPy.",
      pauseAfter: 0.5,
    },
    {
      id: "rounds-ops",
      text: "System design: training and serving pipelines, feature stores, batch or online inference, monitoring and drift. And MLOps: reproducibility, versioning data and models, CI CD, latency and cost.",
      pauseAfter: 0.6,
    },
    {
      id: "rounds-more",
      text: "And statistics, deep learning, and NLP and LLMs each get a part of their own.",
      pauseAfter: 0.8,
    },
    {
      id: "llm",
      scene: true,
      text: "Classical ML didn't leave when LLMs arrived: bias and variance, leakage, metrics and a coding round are all still asked. What LLMs added is four things.",
      pauseAfter: 0.6,
    },
    {
      id: "llm-design",
      text: "Application design: retrieval, prompting, tool use, guardrails and fallbacks, drawn as a system with budgets for latency and cost.",
      pauseAfter: 0.5,
    },
    {
      id: "llm-econ",
      text: "Inference economics: why generation is slow, where the GPU memory goes, and which lever buys what.",
      pauseAfter: 0.5,
    },
    {
      id: "llm-eval",
      text: "Evaluation with no single right answer: building a test set, trusting or distrusting an automated judge, and tying offline scores to online outcomes.",
      pauseAfter: 0.5,
    },
    { id: "llm-not", text: "And judgment about when not to use an LLM at all.", pauseAfter: 0.9 },
    {
      id: "llm-ask",
      text: "Some companies also run coding rounds with an AI assistant allowed, so ask the recruiter about each round.",
      pauseAfter: 0.8,
    },
    {
      id: "series",
      scene: true,
      text: "Eleven parts follow, each about the decisions behind the answers:",
      pauseAfter: 0.4,
    },
    {
      id: "series-why",
      text: "why a model fails on new data, which loss fits a problem, what serving costs, and how you'd know it broke.",
      pauseAfter: 0.6,
    },
    {
      id: "series-count",
      text: "Between them, they work through a hundred and forty questions.",
      pauseAfter: 0.6,
    },
    {
      id: "series-parts",
      text: "First generalization, then the models and how they learn, coding, statistics, deep learning, and NLP. Then system design, and shipping and monitoring models.",
      pauseAfter: 0.5,
    },
    {
      id: "series-case",
      text: "After that, the two LLM parts: serving them, and evaluating them. Last, a case, start to finish.",
      pauseAfter: 0.8,
    },
    {
      id: "next-in",
      text: "Start with what an ML round tests first: whether a model works on data it hasn't seen.",
      pauseAfter: 0.6,
    },
    { id: "next", text: "Next: generalization and evaluation." },
  ],
};
