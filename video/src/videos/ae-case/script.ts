import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: design the tables" (16:9), Part 10 and the last of
 * the Analytics Engineer interview prep videos: one open-ended modeling case,
 * start to finish. It answers none of the pages' numbered questions, so it
 * carries no question number. The case: "Here's a business: a subscription
 * company, with monthly and annual plans. Design the tables."
 *
 * THE COMPANY IS MADE UP: check.mjs generates it from a seed, builds the
 * tables in the site's Postgres (PGlite, PostgreSQL 19) and reads every
 * number back into results.json, which data.ts reads. No real company, rate
 * or price is meant.
 *
 * The story, in seven scenes. The first answer is right SQL for a question
 * nobody asked (cash by month). The questions that fix the design are asked,
 * and each answer decides something: what the tables are for decides the row,
 * what counts decides the amount, who signs off decides that closed months
 * are kept. The design then answers "how much" and "why", the four pieces add
 * up to the dollar, and the reason they give is still wrong: seventy of the
 * seventy-seven subscriptions that stopped belong to customers who moved to
 * the annual plan the same day. The table stays; the comparison moves from
 * subscriptions to customers. The close is a habit, for the whole track: read
 * the rows before you say why a number moved. (Part 9 closes on what a row and a
 * number mean, and on the assistant that can only read it; this does not
 * repeat either.)
 *
 * Applied, not re-taught, and none of their examples reused: the grain and
 * the periodic snapshot (Part 1), rows kept as they were reported (Part 2),
 * tests as queries for the rows that break a rule (Part 7), one agreed
 * definition (Part 8).
 *
 * On screen, scene by scene (red the wrong reading and the money going down,
 * green the right one, yellow what the narration points at, blue data):
 *   - "hook" to "fast-why" (HookScene): the prompt as the headline, the bear
 *     and its honey pot (the hero) beside it; then the prompt as one line over
 *     the answer. "fast": the invoices table with its three dimensions, then
 *     the assistant's query (sql.fast). "fast-run": twelve bars, July to June,
 *     January at 130,260 and February at 26,520 labelled as they are said.
 *     "fast-why": every bar comes apart into monthly plans (pale) and annual
 *     ones (invoicedAnnual, full blue), and the chart's title, "Monthly
 *     revenue", is struck for "When the money arrived".
 *   - "ask" to "ask-who" (AskScene): the question in the interviewer's words,
 *     its two halves marked as they are said; then a ledger of what counts,
 *     monthly 120, trial 0, paused 0, annual 1,200 as 100; then Finance, and
 *     the months closing one after another up to June, which is open.
 *   - "grain" to "grain-sum" (GrainScene): the 1,200 invoice stands in July as
 *     twelve blocks of 100, and they slide out along the year (annualRows); a
 *     paused account's row under it, with its two zeros (pausedRows). Then the
 *     two facts and the three shared dimensions as an ERD. "grain-sum": the
 *     opening chart again, its bars gray, and the recurring revenue drawn over
 *     them on the same dollar axis, nearly level.
 *   - "bridge" to "bridge-parts" (BridgeScene): four real subscriptions, May
 *     beside June (examples), one per kind, beside the year's recurring
 *     revenue; June's dip marked. Then the waterfall between May's level and
 *     June's, "stopped" and "started" rising on their words, and under it the
 *     sentence it seems to say: customers are leaving fast.
 *   - "turn" to "turn-cash" (TurnScene): that waterfall stays at the left. At
 *     the right, one real customer (switcher) as two rows on one day, stopped
 *     and started; then the 77 as a grid, 70 of them turning blue. "turn-why":
 *     the 70 customers' part of both tall bars (june.closed, june.opened) goes
 *     to hatching and the sentence is struck. "turn-fix": the query's one
 *     column that changes. "turn-june", the frame that carries the video: the
 *     second waterfall beside the first, on the same two level lines, at the
 *     same scale, the four pieces in the same order. The discount is hatched
 *     inside "went down". "turn-cash": the year's chart once more, June's
 *     83,280 invoiced against 34,030 recurring.
 *   - "say" to "say-limit" (SayScene): the design in four lines; an upgrade
 *     dated March 10 that finds March closed and lands in June, 60 on June
 *     alone (late); three tests ticking beside the first waterfall, all three
 *     still passed as its sentence is struck.
 *   - "close" (CloseScene): the bear again, the last line, and the two rows
 *     that changed the answer under it.
 *
 * Facts, measured by check.mjs on every run and pinned to the words:
 *   - "fast-run": 130,260 in January, 26,520 in February. "every dollar in it
 *     was really paid": the made-up company's invoices are all paid.
 *     "fast-why": 112 of the 148 annual subscriptions in force at the end of
 *     January were billed on January 1, and recurring revenue rose in
 *     February.
 *   - "ask-rules" is the interviewer's answer, given, and the usual treatment
 *     of an annual plan in recurring revenue.
 *   - "grain-rows": one pro annual subscription, twelve rows of 100.00; one
 *     paused in the year, two rows at 0. "grain-sum": 31,910 in January
 *     against 31,620 in December.
 *   - "bridge-june": -400, from 34,430 to 34,030; no month before it fell.
 *     "bridge-parts": stopped -6,900 (77 subscriptions, 20.0% of May),
 *     started +6,320 (83), up +300 (5), down -120 (2). The four add up to
 *     every month's change, not June's alone.
 *   - "turn": 70 of the 77 have the same customer's new subscription starting
 *     on the day the old one ends, all monthly to annual on the same plan.
 *     "turn-june": by customer, stopped -600 (7), down -1,170 (72), started
 *     +1,070 (13), up +300 (5); the 70 discounts come to 1,050 a month
 *     (annual is the price of ten months), the largest single loss, so June
 *     without them is +650.
 *     One of the seven paused rather than cancelled, so the voice says they
 *     stopped, never that they left. "turn-cash": 83,280 invoiced in June,
 *     second to January, 67,200 of it from annual plans.
 *   - "say-late": an upgrade recorded in June as of March 10. Rebuilt from
 *     nothing, March to May each move by 60; with closed months kept, they
 *     do not, June carries the 60, and the pieces still add up.
 *   - "say-tests": all three return 0 rows. The second passes for both ways of
 *     comparing, which is what "say-limit" says.
 *
 * Written for Drew's ear: MRR in plain caps, said in full first; "dollars"
 * once per figure; "annual" for the plan and never "yearly"; dbt is not
 * needed and not named.
 */
export const script: NarrationScript = {
  id: "ae-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    {
      id: "hook",
      scene: true,
      text: "Here's a business: a subscription company, with monthly and annual plans. Design the tables.",
      pauseAfter: 0.8,
    },
    {
      id: "fast",
      text: "An assistant hands back a table of invoices, with the customer, the plan and the date around it. Sum them by month, and there's your monthly revenue.",
    },
    {
      id: "fast-run",
      text: "It runs, and every invoice in it was paid the day it went out. January comes to a hundred thirty thousand dollars. February, twenty-seven.",
      pauseAfter: 0.9,
    },
    {
      id: "fast-why",
      text: "Nothing went wrong in February. Most annual customers pay on the first of January, for the whole year. The chart shows when the money arrived, and nobody said that was the question.",
    },

    // ── What you ask first ────────────────────────────────────────────────
    {
      id: "ask",
      scene: true,
      text: "So ask what the tables are for. The interviewer says: how much recurring revenue do we have, and why did it change since last month?",
      pauseAfter: 0.7,
    },
    { id: "ask-mrr", quick: ["MRR"], text: "Monthly recurring revenue, or MRR, is what the current customers pay for one month." },
    {
      id: "ask-rules",
      text: "Then ask about the awkward cases. A free trial or a paused account counts as zero. An annual plan counts as a twelfth of its price, every month.",
    },
    {
      id: "ask-who",
      text: "And ask who signs off on those rules. It's finance, and once they close a month, its number can't move.",
    },

    // ── The design ────────────────────────────────────────────────────────
    {
      id: "grain",
      scene: true,
      text: "That's enough to say what one row is: one subscription, in one month, as it stood on the last day.",
      pauseAfter: 0.6,
    },
    {
      id: "grain-rows",
      text: "An annual plan at twelve hundred dollars becomes twelve rows of a hundred. A paused account keeps its row, at zero.",
    },
    {
      id: "grain-cash",
      text: "The invoices stay, in a table of their own, because when the money arrived is a fair question too. The two share three small dimensions: customer, plan and month.",
    },
    {
      id: "grain-sum",
      text: "Add up the new table, and January is an ordinary month: thirty-two thousand dollars, a little more than December.",
    },

    // ── Why it changed ────────────────────────────────────────────────────
    {
      id: "bridge",
      scene: true,
      text: "That's how much. For why, compare each row with the same subscription a month earlier. If it changed, it did one of four things: it started, it went up, it went down, or it stopped. In an interview, call them new, expansion, contraction and churn.",
    },
    { id: "bridge-sum", text: "Add the four together, and you get the change, to the dollar.", pauseAfter: 0.7 },
    { id: "bridge-june", text: "Take June, the first month the total fell. It's down four hundred dollars, which sounds minor." },
    {
      id: "bridge-parts",
      text: "But sixty-nine hundred dollars stopped, a fifth of the total, and sixty-three hundred started. So customers are leaving fast, and sales is barely keeping up.",
    },

    // ── The turn ──────────────────────────────────────────────────────────
    {
      id: "turn",
      scene: true,
      text: "Before you say that, open the rows. Seventy-seven subscriptions stopped in June. Seventy of them belong to customers who started another one the same day.",
      pauseAfter: 0.8,
    },
    {
      id: "turn-why",
      text: "Those seventy never left. They moved from monthly to annual, and billing does that by closing one subscription and opening another.",
    },
    {
      id: "turn-fix",
      text: "Every row is right, and the four still add up. But a subscription can stop while its customer stays. So total the rows by customer first, and then compare.",
      pauseAfter: 0.7,
    },
    {
      id: "turn-june",
      text: "June is still down four hundred. This time, seven customers stopped, worth six hundred. The biggest loss is a discount: those seventy get a year for the price of ten months, which takes off a thousand fifty dollars a month. Without it, June grew by six hundred fifty.",
      pauseAfter: 0.7,
    },
    {
      id: "turn-cash",
      text: "And in the invoices, June is the second-best month of the year. Billing went up while recurring revenue went down, which is why they're two tables.",
    },

    // ── What you'd say ────────────────────────────────────────────────────
    {
      id: "say",
      scene: true,
      text: "So what you'd say is this. Invoices for billing, subscriptions by month for recurring revenue, and the reasons worked out by customer, on finance's rules.",
    },
    {
      id: "say-late",
      text: "If someone backdates an upgrade into a closed month, that month keeps its number, and the difference lands in the open one.",
    },
    {
      id: "say-tests",
      text: "Three tests run every night: one row per subscription per month, four pieces that add up to the change, and invoices and active subscriptions that match billing's own totals.",
      pauseAfter: 0.7,
    },
    { id: "say-limit", text: "And say what they can't catch. All three passed on June's first explanation, the wrong one." },

    // ── Close ─────────────────────────────────────────────────────────────
    {
      id: "close",
      scene: true,
      text: "So when a number moves, and somebody asks you why, read the rows before you answer.",
    },
  ],
};
