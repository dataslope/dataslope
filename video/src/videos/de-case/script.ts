import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: load the orders" (16:9), Part 12 and the last of the
 * Data Engineer interview prep videos: one open-ended case, worked start to
 * finish. It is not a numbered question and answers none of the pages'.
 *
 * The case. "Get our orders out of the app's database and into the warehouse,
 * every night. Here's what an assistant wrote. Would you ship it?" The script
 * reads whatever changed after the latest updated_at it has loaded, and
 * appends it.
 *
 *   hook  the prompt, and why the script looks right
 *   ask   three questions; the third (can an order change?) is the case
 *   run   three nights of the script: refunded and edited orders doubled,
 *         deleted ones still there, and no error
 *   turn  the two obvious fixes leave three orders missing: a save that
 *         began before the load and finished after it falls behind the
 *         latest change, and nothing in the warehouse shows it
 *   ship  re-read an hour, merge on the order id, mark what is gone, and
 *         compare count and total with the app before anyone reads it
 *   say   how sure, what would change your mind, a bad night, the close
 *
 * What it applies and does not re-teach: idempotency and the upsert, and
 * reading the database's log (Part 6), write, audit, publish and reruns
 * (Part 10). It pays two promises from Part 0: a pipeline designed from one
 * sentence, and the review of code an assistant wrote. Part 6's change data
 * capture figure already shows a poll missing a delete, so the delete gets one
 * beat here, and the time goes to the save in flight, which no part covers.
 *
 * It opens on the interviewer's words, so it plays alone in a lesson. The last
 * line ends the whole track. Part 11 closes on three habits (load
 * incrementally, write idempotently, make a delete really delete); this case
 * needs all three and ends on the question the assistant did not ask.
 *
 * No series intro: the first scene opens at frame 0.
 *
 * Every animation in the scenes is cued to a word below, so edit freely: a cue
 * whose word disappears throws in the Studio rather than silently drifting.
 *
 * Facts. The orders are made up. check.mjs generates them (seeded, 200,000 a
 * day for three days), runs every version of the job in Postgres (PGlite),
 * the engine of the track's load figures, and writes results.json, which
 * data.ts reads. It fails if a number below stops matching:
 *   - given by the interviewer: finance by seven, 200,000 orders a day, about
 *     a kilobyte each (so 200 MB), and that orders are refunded, edited and
 *     sometimes deleted.
 *   - "hook-runs": night one matches the app exactly, $4,248,984.84.
 *   - "run-gap": after three nights the warehouse holds $12,804,562.36 paid
 *     against the app's $12,641,920.85, $162,641.51 too much ("over a hundred
 *     sixty thousand").
 *   - "run-twice": 7,499 orders are in twice, 5,599 refunded and 1,900 edited.
 *     61 deleted orders still count as paid.
 *   - "turn-gap": merged on the id, with deleted orders marked, the same three
 *     nights end $41.92 short, exactly the three orders that never arrived.
 *   - "turn-save", "turn-mark": order 300005 began saving 4.8 s before the
 *     first night's load and committed 4.7 s after it; the latest change that
 *     load saw was stamped 3.1 s after the order's own stamp. A Postgres
 *     DEFAULT now() column stamps the start of the transaction (checked). "Unless
 *     somebody changes it": a later refund would move updated_at, and the order
 *     would then be read.
 *   - "ship-back": the slowest save of the three days took 81.7 s.
 *   - "ship-nights", "ship-catch": the shipped version differs by nothing on
 *     all three nights, and a rerun leaves every row as it was. On night two
 *     the check finds the append $71,772.87 over, and the merge alone one
 *     order, order 300005, short.
 *   - "say-bad": with the second day's rows taken out of the warehouse, a run
 *     that starts two days back restores every one.
 * PGlite is one connection, so the overlapping saves are modeled: an order
 * reaches the app's table once its commit time has passed (check.mjs).
 *
 * Written for Drew's ear: no initialism is needed, SQL and CDC included (the
 * change log is said as what it is). "Save" is the word for a transaction, and
 * "the latest change" for the watermark.
 */
export const script: NarrationScript = {
  id: "de-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    {
      id: "hook",
      scene: true,
      text: "Get our orders out of the app's database and into the warehouse, every night. Here's what an assistant wrote. Would you ship it?",
      pauseAfter: 0.8,
    },
    {
      id: "hook-how",
      text: "It finds the latest change it has already loaded, then appends every order changed after that.",
      pauseAfter: 0.6,
    },
    {
      id: "hook-runs",
      text: "The first night, the warehouse matches the app to the cent. After that, it runs every night without an error.",
      pauseAfter: 0.8,
    },

    // ── What you ask first ────────────────────────────────────────────────
    { id: "ask", scene: true, text: "Before you answer, ask three things.", pauseAfter: 0.6 },
    {
      id: "ask-who",
      text: "Who reads this, and by when? Finance, by seven in the morning. So once a night is enough, and streaming buys you nothing.",
      pauseAfter: 0.6,
    },
    {
      id: "ask-big",
      text: "How big is it? Two hundred thousand orders a day, about a kilobyte each. That's two hundred megabytes a night: one machine, no cluster.",
      pauseAfter: 0.6,
    },
    {
      id: "ask-change",
      text: "And can an order change after it's written? It can. Customers get refunds, support edits orders, and now and then somebody deletes one.",
      pauseAfter: 0.6,
    },
    { id: "ask-test", text: "That last answer is the one to test.", pauseAfter: 0.8 },

    // ── Three nights of the assistant's script ────────────────────────────
    {
      id: "run",
      scene: true,
      text: "So run the script for three nights, on made-up orders at that size, with refunds, edits and deletes.",
      pauseAfter: 0.6,
    },
    {
      id: "run-gap",
      text: "Then ask both databases what customers paid. The warehouse says over a hundred sixty thousand dollars too much.",
      pauseAfter: 0.8,
    },
    {
      id: "run-twice",
      text: "Here's an order that was refunded on the second day. The refund counts as a change, so the script appended the order again. Now it's in there twice, and the paid copy still counts. Between refunds and edits, seven and a half thousand orders are doubled.",
      pauseAfter: 0.6,
    },
    {
      id: "run-gone",
      text: "And this one was deleted in the app. The script only reads orders that exist, so the warehouse never heard.",
      pauseAfter: 0.8,
    },

    // ── The turn: the order that never arrives ────────────────────────────
    {
      id: "turn",
      scene: true,
      text: "It's tempting to fix those two and stop. Merge on the order id, so a change updates the row instead of adding one, and mark the deleted orders.",
      pauseAfter: 0.6,
    },
    {
      id: "turn-gap",
      text: "Run the same three nights. The extra hundred sixty thousand is gone, and now the warehouse is forty-one dollars and ninety-two cents short. Three orders never arrived.",
      pauseAfter: 0.8,
    },
    {
      id: "turn-save",
      text: "Here's one. The app stamps an order when its save begins, and this save began five seconds before the load. It finished five seconds after. Until then, nothing else could see it.",
      pauseAfter: 0.6,
    },
    {
      id: "turn-mark",
      text: "So the load went by without it. But it did pick up an order stamped three seconds later, and that became its latest change.",
      pauseAfter: 0.6,
    },
    {
      id: "turn-never",
      text: "Every later night starts from there, and this order is behind it. Unless somebody changes it, it's never read again.",
      pauseAfter: 0.7,
    },
    {
      id: "turn-blind",
      text: "A doubled order, you can find by looking in the warehouse. A missing one leaves nothing there to look at.",
      pauseAfter: 0.8,
    },

    // ── What to ship ──────────────────────────────────────────────────────
    { id: "ship", scene: true, text: "So here's what to ship. It's still one small job a night.", pauseAfter: 0.5 },
    {
      id: "ship-back",
      text: "Start an hour before the latest change. The slowest save here took eighty-two seconds, so an hour is plenty.",
    },
    { id: "ship-merge", text: "Merge on the order id, so reading an order twice changes nothing." },
    { id: "ship-gone", text: "Fetch just the ids from the app, a few bytes each, and mark the orders that are gone." },
    {
      id: "ship-check",
      text: "Then, before you commit any of it, compare the count and the total with the app's, as of the same moment. If they differ, undo it, and page someone.",
      pauseAfter: 0.7,
    },
    {
      id: "ship-nights",
      text: "Over the same three nights, it matches to the cent every time. Run the last night again, and nothing changes.",
      pauseAfter: 0.6,
    },
    {
      id: "ship-catch",
      text: "That check would have stopped the assistant's script on the second night. It would have stopped the merge alone that night too, over one missing order.",
      pauseAfter: 0.8,
    },

    // ── What you'd say, and the close ─────────────────────────────────────
    {
      id: "say",
      scene: true,
      text: "So, would you ship the assistant's script? No. Ship this one, and say how sure you are: it holds if every change moves the stamp, and no save outlasts that hour.",
      pauseAfter: 0.6,
    },
    {
      id: "say-mind",
      text: "If either could fail, or finance needs its numbers within minutes, read the database's change log instead. It lists every change as it's saved, deletes included.",
      pauseAfter: 0.6,
    },
    {
      id: "say-bad",
      text: "And when a night does go wrong, the check says so before seven. Start the load a few days back, and run it again. The merge makes that safe.",
      pauseAfter: 1,
    },
    {
      id: "close",
      text: "An assistant can write you the load in a minute. Whether an order can change is yours to find out.",
    },
  ],
};
