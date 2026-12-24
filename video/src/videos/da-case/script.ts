import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: the new onboarding" (16:9), Part 9 and the last of
 * the Data Analyst interview prep videos: one open question worked from the
 * prompt to the recommendation, where every other part takes its questions
 * one at a time. No page stands behind it.
 *
 *   the prompt and the fast answer ("hook"): one correct query, finishers
 *     against everyone else, 71% to 31%.
 *   three questions first ("ask"): what the answer decides (offer the calls to
 *     everyone, or stop; they pay at five points), what working means (a
 *     renewal at 30 days), and who was offered them (everyone from April 1).
 *   the first correction ("finish"): finishing is a sign of a customer who
 *     hadn't left, and Sales controls only the offer. `finished` becomes
 *     `offered`, and the answer flips to 32% against 45%.
 *   the turn ("june"): no June customer has had 30 days, the query counts
 *     them all as lost, and all of them were offered the calls. One more line
 *     leaves 48% against 45%.
 *   how sure ("sure"): two points either way by chance, and a February that
 *     did as well with no calls at all.
 *   the recommendation ("say"), then the three answers on one scale and the
 *     track's last line ("close").
 *
 * It builds on the track without repeating its examples: Part 7's
 * experiments, cohorts and practical significance, Part 3's "a metric moved",
 * Part 1's NULLs. The close ends the whole track, so it has no "Next:".
 *
 * Every animation in the scenes is cued to a word below, so edit freely: a cue
 * whose word disappears throws in the Studio rather than silently drifting.
 *
 * Facts. The company is made up. Its 9,636 customers come from a seeded
 * generator in check.mjs, which runs every query on screen in Postgres
 * (PGlite, the engine the track's pages run), builds the spoken numbers from
 * what came back, and fails if a beat below doesn't say them:
 *   - finished 71% (n 1,750) against 31%; offered 32% against 45%; with 30
 *     days behind them, 48% (n 3,254) against 45% (n 4,763).
 *   - by month: 43, 48, 44, 48, 48, 0. June's 1,619 customers have all been
 *     offered the calls, and none has reached 30 days.
 *   - the gap is 2.93 points, with a 95% margin of 2.22: 0.7 to 5.2.
 *   - catching 45% rising to 50% (5% significance, 80% power, Part 7's
 *     formula) takes 1,565 customers a half, 3,130 in all, against about
 *     1,600 signups a month: two months, and the last of them reaches 30 days
 *     on September 30.
 *   - on screen only: the coin flip's own 95% margin, 3.5 points either way,
 *     and the third query's two groups redrawn 200 times by chance.
 *   - given by the interviewer, not measured: the calls pay for themselves at
 *     five more renewals in every hundred.
 */
export const script: NarrationScript = {
  id: "da-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    {
      id: "hook",
      scene: true,
      text: "Sales asks: is the new onboarding working? How would you analyze this?",
      pauseAfter: 0.7,
    },
    {
      id: "hook-what",
      text: "The new onboarding is four calls with each new customer, one a week.",
      pauseAfter: 0.6,
    },
    {
      id: "fast",
      text: "The fast answer is one query. Take the customers who finished all four calls, and compare them with everyone else.",
    },
    {
      id: "fast-result",
      text: "Seventy-one percent of the finishers renewed. Everyone else, thirty-one.",
      pauseAfter: 0.6,
    },
    {
      id: "fast-sell",
      text: "That's a forty-point gap. The query is correct, and Sales would love it.",
      pauseAfter: 0.8,
    },

    // ── Three questions first ─────────────────────────────────────────────
    {
      id: "ask",
      scene: true,
      text: "Before you send it, ask three things.",
      pauseAfter: 0.6,
    },
    {
      id: "ask-decide",
      text: "First, what will Sales do with the answer? Offer the calls to every new customer for good, or stop paying for them. They pay for themselves if five more customers in every hundred renew.",
      pauseAfter: 0.7,
    },
    {
      id: "ask-working",
      text: "Second, what counts as working? The customer renews, thirty days after signing up.",
      pauseAfter: 0.7,
    },
    {
      id: "ask-who",
      text: "Third, who was offered the calls? Everyone who signed up from the first of April, and nobody before that.",
    },
    {
      id: "ask-so",
      text: "So nobody ran an experiment. You have a before and an after.",
      pauseAfter: 0.8,
    },

    // ── Finished becomes offered ──────────────────────────────────────────
    {
      id: "finish",
      scene: true,
      text: "Start with the finishers. Someone who gives up on the product in week two never gets to call four. So the finishers are customers who hadn't left, and they'd renew more often even if the calls did nothing. That's survivorship bias.",
      pauseAfter: 0.7,
    },
    {
      id: "offer",
      text: "And Sales can't choose who finishes. It can only choose who's offered. So change one word in the query: finished becomes offered.",
      pauseAfter: 0.6,
    },
    {
      id: "flip",
      text: "Thirty-two percent of the customers offered the calls renewed. Of those who weren't, forty-five.",
      pauseAfter: 0.6,
    },
    {
      id: "flip-worse",
      text: "Same table, one word changed, and now the calls seem to drive customers away.",
      pauseAfter: 0.8,
    },

    // ── June ──────────────────────────────────────────────────────────────
    {
      id: "june",
      scene: true,
      text: "Don't send that one either. Split it by the month people signed up.",
    },
    {
      id: "june-bars",
      text: "January to May all sit in the forties. June is zero.",
      pauseAfter: 0.8,
    },
    {
      id: "june-why",
      text: "Today is the thirtieth of June, and renewals come at day thirty. Nobody who signed up in June has been asked yet. The query counts all sixteen hundred of them as lost, and every one was offered the calls. So June drags down only that side.",
      pauseAfter: 0.7,
    },
    {
      id: "june-fix",
      text: "So add one line: only customers who've had their thirty days.",
      pauseAfter: 0.6,
    },
    {
      id: "june-three",
      text: "Forty-eight percent against forty-five. Three points.",
      pauseAfter: 0.8,
    },

    // ── How sure ──────────────────────────────────────────────────────────
    {
      id: "sure",
      scene: true,
      text: "How sure is that three? With this many customers, chance alone can move the gap about two points either way. So it could be anything from one to five, and five is what the calls need.",
      pauseAfter: 0.7,
    },
    {
      id: "sure-feb",
      text: "Now look back at February. Forty-eight percent renewed, as good as April and May, and nobody had been offered a call.",
      pauseAfter: 0.6,
    },
    {
      id: "sure-so",
      text: "Maybe the calls help. Maybe April and May were just good months.",
      pauseAfter: 0.8,
    },

    // ── What you'd say ────────────────────────────────────────────────────
    {
      id: "say",
      scene: true,
      text: "Here's what you tell Sales.",
      pauseAfter: 0.6,
    },
    {
      id: "say-know",
      text: "Since April, about three more customers in every hundred renew. Three wouldn't pay for the calls, and I can't say yet that the calls did it.",
      pauseAfter: 0.6,
    },
    {
      id: "say-next",
      text: "So don't keep them for good, and don't cancel them. From tomorrow, flip a coin for each new customer, and offer the calls to half.",
    },
    {
      id: "say-enough",
      text: "That costs less than today, when everyone gets them. Two months of signups is usually enough to spot a gap of five points, and by the end of September they'll all have had their thirty days.",
      pauseAfter: 0.7,
    },
    {
      id: "say-change",
      text: "Agree on the rule today. Five points ahead or more, offer them to everyone. Anything less, stop: our best guess would be that they cost more than they bring in.",
      pauseAfter: 0.8,
    },

    // ── The close ─────────────────────────────────────────────────────────
    {
      id: "close",
      scene: true,
      text: "Plus forty, minus thirteen, plus three. All three queries ran without an error. Only the last was worth showing to Sales.",
      pauseAfter: 0.8,
    },
    {
      id: "close-last",
      text: "Telling them apart is the job.",
    },
  ],
};
