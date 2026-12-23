import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "The interview" (16:9), Part 0 of the Backend / Software
 * Engineer interview prep videos
 * (agent-outputs/20261106-backend-interview-video-plan.md, "0, The
 * interview, now"), after content/interview/backend-engineer/index.mdx and
 * ai-assisted-coding.mdx's "How have coding interviews changed since AI
 * assistants became standard?", which it answers ("ai" to "ai-ask-practice"):
 * what the rounds test, the two kinds of coding round, why live rounds
 * carry the weight, and the map of the series, then the bridge into Part 1.
 *
 * It opens the merged video and also plays alone on the track's overview
 * page, so it says "parts", never "videos" or "the page", quotes no survey
 * and gives no trend: the two kinds of round, and asking about each, are
 * what lasts.
 *
 * An overview: no question cards. Its own opening, unlike the Data Engineer
 * meerkat's prompt or the Data Scientist route: the two follow-ups the AI
 * page quotes, "Why this approach?" and "What breaks under load?", as the
 * headline in the serif, with the capybara sitting beside them, because they
 * are the questions every later part trains for.
 *
 * On screen, scene by scene, as built: plain text grouped by spacing and
 * hairlines, no cards (the owner's rule, 2026-11-06), and the capybara plus
 * one spot only (the envelope):
 *   - "hook" to "probe": the two questions inked in one after the other
 *     beside the capybara; then the five probes as a ruled list, the four
 *     everyone gets (data structures, algorithms, complexity, language
 *     fundamentals) and the backend one set apart below them, its name
 *     under the yellow highlighter and its topics as a line of words
 *     (system and API design, SQL, caching, concurrency). Each row carries,
 *     small and right-aligned, the part that answers it, so the map starts
 *     here: "Part 8" on the first three, "Parts 1 to 5" on the backend row,
 *     and "Not in this series" in grey on language fundamentals.
 *   - "ai" to "ai-ask-practice": the heading "Coding round" forking into two
 *     columns, "AI allowed" and "AI banned", in neutral ink (neither is the
 *     right answer, so neither is green or red). The two formats are named,
 *     not the companies, so the video does not date: under allowed, on
 *     "ai-allowed-who", "Extend a multi-file project, assistant built in" and
 *     "Read, debug and speed up unfamiliar code", each inking in on its
 *     words, and each followed by the part that answers it, "Part 9" and
 *     "Part 7" (the code comprehension round is Part 7's, as the page and
 *     the plan say); under banned, on "ai-banned-rule", "Unapproved AI can
 *     disqualify you" and "Some rounds are in person". Then the envelope
 *     spot for a take-home, faded ("ai-why"; the screen adds the page's "or
 *     an online test"), centred under the fork, whose heads recede while it
 *     is up. Then the live rounds: three blocks of text (extend a project,
 *     debug unfamiliar code, defend a design), with "Part 9", "Part 7" and
 *     "Parts 1 and 2" under them, and the four LLM topics as a line of
 *     words, labelled "Part 9". "ai-ask" writes "Ask the recruiter, for
 *     every round" beside its heading; "ai-ask-practice" puts how to prepare
 *     under each head, "algorithm practice still matters: Part 8" under
 *     banned and "practise driving and checking the assistant: Part 9" under
 *     allowed.
 *   - "series" to "next": "Decisions, not syntax" as the headline; then the
 *     nine parts as a bar chart of the questions each answers (PARTS in
 *     data.ts), each bar topped by its own small hero, in series order, the
 *     bars rising as "series-parts" names them; the tenth part (CASE), which
 *     answers no numbered question, as a last column with its hero and no
 *     bar, on "series-case"; <NextLine> on "Next", with Parts 1 and 2 lit.
 *
 * Facts, all from the pages or counted (check.mjs into results.json; it
 * fails if a page stops saying what the narration quotes, or the narration
 * stops saying what was counted):
 *   - "probe": index.mdx, intro and "What interviewers probe".
 *   - "ai": ai-assisted-coding.mdx's intro, "The coding interview comes in
 *     two kinds".
 *   - "ai-allowed": the index's "give you an assistant and grade how you
 *     drive and verify it". "ai-allowed-who", "ai-banned-rule": the AI
 *     page's table, generalized to formats at the owner's request
 *     (2026-11-06) so the video does not date by naming companies. "An hour
 *     extending a multi-file project with the assistant built in" is Meta's
 *     round ("a 60-minute AI-enabled round: a multi-file project in CoderPad
 *     with a built-in assistant"); "unfamiliar code to read, debug and speed
 *     up" is Google's pilot ("read, debug, and optimize existing code").
 *     "Using one without permission can disqualify you" is Amazon's rule
 *     ("Using unapproved generative AI during an interview can disqualify a
 *     candidate") with Anthropic's ("No AI ... unless the interviewer says
 *     otherwise"); "some of these rounds are in person" is Google's ("At
 *     least one round is back in person").
 *   - "ai-why": the AI page, "take-home projects and automated code tests
 *     have lost most of their signal, because an assistant can complete them
 *     and the reviewer cannot see how". "ai-moved" draws the consequence for
 *     a live round and claims no shift in how many there are.
 *   - "ai-moved": the AI page's live rounds and the index's "multi-file
 *     projects to extend". "ai-llm": the index, "LLM features in system
 *     design". "ai-ask": the AI page's bold line. "ai-ask-practice": its
 *     "algorithm practice still matters for AI-off rounds and phone
 *     screens, and the habits on this page matter for AI-on ones".
 *   - "series": the plan's "decisions and trade-offs, never coding syntax".
 *     "series-parts": nine parts of questions after this one, and
 *     "series-case" the tenth, one case with no numbered question, so the
 *     totals leave it out. The screen adds 125
 *     questions, each answered once: the plan's table, held in data.ts
 *     (PARTS). The seven pages kept ask 127 (check.mjs counts their `###`
 *     headings); this overview answers one, and two near-identical SQL or
 *     NoSQL questions are answered once, in Part 4. check.mjs fails if a
 *     page's count stops matching the parts that answer it.
 *
 * Written for Drew's ear: AI, API, SQL and LLM in plain caps (SQL is said
 * "sequel" by the lexicon; LLM is expanded once); no sentence opens with "A"
 * before an initialism; numbers as they are said.
 */
export const script: NarrationScript = {
  id: "be-interview",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    { id: "hook", scene: true, text: "Why this approach? And what breaks under load?", pauseAfter: 0.8 },
    {
      id: "hook-more",
      text: "Backend interviews turn on those follow-ups, and this series is about answering them.",
      pauseAfter: 0.7,
    },
    {
      id: "probe",
      text: "The ground is data structures and algorithms, complexity in Big-O, and your language's fundamentals, usually in live coding. Backend roles add system and API design, SQL, caching and concurrency.",
      pauseAfter: 0.8,
    },
    { id: "ai", scene: true, text: "The coding round comes in two kinds.", pauseAfter: 0.6 },
    {
      id: "ai-allowed",
      text: "Some rounds hand you an assistant and grade how you drive and check it.",
      pauseAfter: 0.8,
    },
    {
      id: "ai-allowed-who",
      text: "That can be an hour extending a multi-file project with the assistant built in, or a round that hands you unfamiliar code to read, debug and speed up.",
      pauseAfter: 0.6,
    },
    { id: "ai-banned", text: "Others ban assistants." },
    {
      id: "ai-banned-rule",
      text: "Using one without permission can disqualify you, and some of these rounds are in person.",
      pauseAfter: 0.7,
    },
    {
      id: "ai-why",
      text: "Underneath is one problem: an assistant can finish a take-home, and nobody sees how.",
      pauseAfter: 0.6,
    },
    {
      id: "ai-moved",
      text: "That's why live rounds matter: the interviewer watches you reason, whether you're extending a project, debugging unfamiliar code or defending a design.",
      pauseAfter: 0.6,
    },
    {
      id: "ai-llm",
      text: "System design also takes in LLM features, ones that call a large language model: streaming, retries, cost measured in tokens, and prompt injection.",
      pauseAfter: 0.6,
    },
    { id: "ai-ask", text: "Ask the recruiter, round by round, whether AI is allowed, and prepare for both." },
    {
      id: "ai-ask-practice",
      text: "Algorithm practice still matters where it isn't, and in phone screens; where it is, practise driving and checking the assistant.",
      pauseAfter: 0.8,
    },
    { id: "series", scene: true, text: "This series argues decisions, not syntax.", pauseAfter: 0.6 },
    {
      id: "series-parts",
      text: "Nine parts follow: system design in two, then API design, databases, concurrency, designing objects, reading code, algorithms, and the AI-allowed round.",
      pauseAfter: 0.6,
    },
    { id: "series-case", text: "The tenth is a case, start to finish.", pauseAfter: 0.8 },
    { id: "next", text: "Next: approaching system design." },
  ],
};
