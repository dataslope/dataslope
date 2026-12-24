import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: who will cancel?" (16:9), Part 12 and the last of
 * the Data Scientist interview prep videos: one open-ended modeling case,
 * worked from the interviewer's sentence to the answer. No site page behind
 * it, and no numbered questions, so the track's count of 158 stays.
 *
 *   - "hook": the prompt, and the answer an assistant hands back, which scores
 *     almost perfectly.
 *   - "ask": three questions, each with the interviewer's answer and what it
 *     changes: a capacity (only the top 200 names matter), a date (only what
 *     was known that morning), and the list the team would use anyway (the bar).
 *   - "leak": one salon's sixty days. The two columns the tree leans on are
 *     its cancellation, counted after the fact. Then the count moves back to
 *     the first of June, in the same picture, and the score falls.
 *   - "use": 200 calls at random, from the tree and from one line of SQL.
 *   - "stay": the turn. Most of any list stays without a call, so a report of
 *     how many stayed proves nothing. A coin toss does.
 *   - "say": the recommendation, what would change it, where an LLM fits, and
 *     the line that ends the track.
 *
 * It uses what the track taught and re-teaches none of it: the score on an
 * unseen fifth (Part 3), boosting (Part 4), random assignment and sample size
 * (Parts 6 and 7). Part 3's ROC-AUC is said as what it means, one who
 * cancelled against one who stayed, so the term is only ever on screen.
 *
 * Every animation in the scenes is cued to a word below, so edit freely: a cue
 * whose word disappears throws in the Studio rather than silently drifting.
 *
 * Facts. The company is made up, and so is its data: check.mjs simulates about
 * ten thousand salons a day at a time, runs the notebook, the SQL and the
 * models on them (Pyodide, scikit-learn, SQLite), writes results.json, which
 * data.ts reads, and stops if a number below is not the one it measured.
 *   - June's customers, counted on 1 July: 9,969 rows, 378 cancelled, and the
 *     assistant's own four lines score a ROC-AUC of 0.988 on the held-out
 *     fifth. Shuffled one at a time, days_since_login costs that score 0.23,
 *     tickets_30d 0.02, and no other column more than 0.002. The two alone
 *     score 0.977.
 *   - The salon is customer 3841: its last login and its call are on 19 June,
 *     so on 1 July it is 12 days quiet with one ticket, and the assistant's
 *     tree ranks it 63rd riskiest. On 1 June it was 1 day quiet with no
 *     ticket, and the honest tree ranks it 6,767th.
 *   - The honest tree: every column as of the first of the month, trained on
 *     the five latest months whose thirty days were over, 0.737 on June (0.69
 *     to 0.74 over January to June).
 *   - 200 names, averaged over those six months: 7.0 leavers at random, 75.0
 *     from the tree, 68.2 from the SQL. So the tree adds 6.8 names, and 1.7
 *     customers if a call keeps one leaver in four. Logistic regression (71.8)
 *     and an untuned tree (72.3) sit between the two. On five other seeds the
 *     tree adds 3 to 11 names.
 *   - The SQL list's top 400 hold 97.8 leavers, so a random half holds 49. At
 *     one leaver in four, 80% power takes 703 salons a side: 3.5 months at 200
 *     a side.
 *   Given by the interviewer, not measured: 200 calls a month, the first of
 *   the month, thirty days. Assumed aloud: a call keeps one leaver in four.
 *
 * Written for Drew's ear: SQL and LLM in plain caps, and no sentence opens on
 * "A" before an initialism.
 */
export const script: NarrationScript = {
  id: "ds-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 3,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    {
      id: "hook",
      scene: true,
      text: "We sell booking software to hair salons. Predict which customers will cancel. That's all the interviewer gives you, and the rest of the hour is yours.",
      pauseAfter: 0.8,
    },
    {
      id: "fast",
      text: "An assistant can have an answer before you've uncapped a pen. It loads the customer table, about ten thousand salons, sets a fifth of them aside for testing, and fits a boosted tree to the rest: many small decision trees, added together.",
    },
    {
      id: "fast-score",
      text: "Give it one salon that cancelled in June and one that stayed, and ninety-nine times in a hundred it knows which is which. The code is clean, and the test rows were kept out of training. You could present this.",
      pauseAfter: 0.9,
    },

    // ── What you ask first ────────────────────────────────────────────────
    {
      id: "ask",
      scene: true,
      text: "Ask three questions first. What happens with the score? A new team will phone two hundred salons a month. So only the top two hundred names matter, however well it sorts the rest.",
    },
    {
      id: "ask-day",
      text: "On what day do we predict, and what counts as cancelling? The first of the month, and anyone who cancels in the next thirty days. So a column can only hold what you knew that morning.",
    },
    {
      id: "ask-rule",
      text: "And with no model, who would they phone? Whoever has gone longest without logging in. That's one line of SQL, and it's the list to beat.",
      pauseAfter: 0.8,
    },

    // ── The leak, on one salon ────────────────────────────────────────────
    {
      id: "leak",
      scene: true,
      text: "Now check the ninety-nine against that morning. The tree leans hardest on days since the last login, and then on support tickets in the last thirty days.",
    },
    {
      id: "leak-one",
      text: "Here's one salon. It logs in most days, until the nineteenth of June, when the owner phones support and cancels. That call is the ticket. The twelve quiet days after it are the days since the last login.",
    },
    {
      id: "leak-why",
      text: "The table was counted on the first of July, after the cancellation. That's leakage: the answer was already in the data.",
      pauseAfter: 1,
    },
    {
      id: "asof",
      text: "So count every column again, as it stood on the morning of the first of June. Twelve quiet days become one. The ticket is gone. This salon looks like any other.",
    },
    {
      id: "asof-score",
      text: "Train on the months before, test on June, and ninety-nine becomes seventy-four. That's a worse score, and the first one you can believe.",
      pauseAfter: 0.8,
    },

    // ── Judged by the calls ───────────────────────────────────────────────
    {
      id: "use",
      scene: true,
      text: "Now spend the two hundred calls. On average, over six months, two hundred salons picked at random include seven that are about to cancel. The tree's list has seventy-five. The one line of SQL has sixty-eight.",
    },
    {
      id: "use-gap",
      text: "All that modeling buys seven more names a month. If a call keeps one leaver in four, that's fewer than two customers.",
      pauseAfter: 0.8,
    },

    // ── The turn: who would have stayed anyway ────────────────────────────
    {
      id: "stay",
      scene: true,
      text: "But look at the rest of the SQL list. Sixty-eight cancel. The other hundred and thirty-two stay, without a single phone call.",
      pauseAfter: 0.7,
    },
    {
      id: "stay-report",
      text: "Phone all two hundred, and even if the calls do nothing, the first report will say a hundred and thirty-two customers saved.",
      pauseAfter: 1,
    },
    {
      id: "hold",
      text: "Once you've phoned a salon, you can't find out what it would have done without you. So take the top four hundred, toss a coin once for each, and phone half. You'll reach forty-nine salons a month that were about to leave, instead of sixty-eight. That's the price of finding out.",
    },
    {
      id: "hold-gap",
      text: "Then compare the halves. If calls do keep one leaver in four, expect three or four months before the gap is clear of chance.",
      pauseAfter: 0.8,
    },

    // ── What you'd say, and the close of the track ────────────────────────
    {
      id: "say",
      scene: true,
      text: "So here's the answer you give. Start this month, with the SQL list and a coin. If the phoned half cancels less, the calls work, and the model worth building finds who a call can keep, not who's likeliest to leave.",
    },
    {
      id: "say-stop",
      text: "If both halves cancel alike, stop phoning. Finding more people who'll leave is no use until something keeps them.",
    },
    {
      id: "say-llm",
      text: "Would an LLM do better? Probably not, at ranking rows of counts. Let it read the support tickets, and flag the salon asking how to export its bookings.",
      pauseAfter: 1,
    },
    {
      id: "close",
      text: "A model can tell you who's about to leave. Only the people you never phoned can tell you whether you changed anyone's mind.",
    },
  ],
};
