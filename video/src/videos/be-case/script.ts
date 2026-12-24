import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: the slow endpoint" (16:9), Part 10 and the last of
 * the Backend / Software Engineer interview prep videos. One open-ended
 * prompt, worked start to finish: "This endpoint got slow an hour ago. Find
 * out why." It answers none of the pages' questions; it is what a round that
 * hands over something vague asks for, which is choosing what to look at.
 *
 * The argument, in one line: the first question (slow for whom?) already
 * holds the answer, because the slow requests are not bad luck, they are the
 * biggest customers.
 *
 * What earlier parts teach and this one only uses: percentiles (Part 1),
 * caches (Part 2), indexes and plans (Part 4), and the debugging steps and
 * the N+1 query's one-line definition (Part 7). Nothing here reuses their
 * examples: the case is a delivery company's list of parcels.
 *
 * On screen, scene by scene:
 *   - "hook" to "fast-why": the prompt in the serif, the bloodhound beside
 *     it. "hook-what" sets GET /parcels and three rows of its response.
 *     "fast" fills a list of ten causes, each with its fix, fast; the three
 *     fixes named light as they are said. "fast-why": the endpoint's name is
 *     swapped twice (GET /invoices, POST /login) and the list does not move.
 *   - "ask" to "roll-done": one chart of two hours, response time by minute.
 *     The median inks across it nearly flat, on a scale of milliseconds; then
 *     p95 climbs from a tenth of a second to two seconds and the scale
 *     shrinks under it. The three questions stack on the left as they are
 *     asked, each with its answer; "ask-so" draws what a shortage of servers
 *     would have done to the median and strikes "add a server". "when" drops
 *     the 14:00 release rule at the foot of the climb, "safe" shows the
 *     release's one added line, "roll" drops the 15:06 rule and the message
 *     to the team, and "roll-done" lets p95 fall.
 *   - "trace" to "trace-rule": one request as a waterfall over two seconds.
 *     The view goes in on its first queries, spelled out and timed (one for
 *     the list, then estimates, again and again, about 5 ms each), with the
 *     longest of all in large type; then it pulls back while those rows stay
 *     put and the rest pile up under them, a counter climbing to 401, until
 *     they run from corner to corner. The index and the cache are struck.
 *   - "code", "code-line": the release's listing beside the trace, then its
 *     one added line, then the two tables it reads: the loop's line lights
 *     once a parcel and a query crosses from that row to its estimate. One
 *     for the list, N for the rows.
 *   - "who", "who-turn": the picture of the case. Every customer a dot,
 *     response time against parcels, both axes logarithmic. All 400 start
 *     along one low band, as they were before the release; the people barely
 *     lift, the shops climb. The slowest one in twenty turn red in the pause
 *     before "who-turn", and all of them are shops. Two strips of twenty
 *     squares give the shops' share of the customers and of the parcels.
 *   - "fix", "fix-same": the fix's one added line; the staircase folds into a
 *     single query, and the two responses are set side by side.
 *   - "fix-flat", "limit": the one fast request is one point on an empty
 *     chart. Then 2, 20 and 400 parcels against 3, 21, 401 and 1, 1, 1, as a
 *     table and as two lines, one climbing, one flat; "limit" covers the
 *     climb from 50 parcels on, and what is left reaches 51 queries.
 *   - "guard": the release's own test (passes on both versions), the counting
 *     test (21 is not 3: fails on the release, passes on the fix) with its
 *     four lines, and an alert line on p95 that the median never nears.
 *   - "say", "say-sure": the answer as it is spoken, line by line; then the
 *     arithmetic under it (401 x 5 ms, about 2 s) and what would prove it
 *     wrong: p95 climbing while the count stays at one.
 *   - "close": the clump and the few again, small, the bloodhound still at
 *     it, and the question.
 *
 * Facts. The case and all of its data are made up, from fixed seeds
 * (check.mjs, into results.json, which data.ts reads); check.mjs fails when a
 * beat stops saying what it measured.
 *   - Measured, by running both versions of the endpoint (SQLAlchemy over
 *     SQLite, in Pyodide) for 400 customers and counting the statements sent:
 *     401 queries for a shop with 400 parcels on the release, one on the fix,
 *     3, 21, 51 and 401 at 2, 20, 50 and 400 parcels, the identical
 *     responses, the index each lookup uses, and the two tests' results.
 *   - Modeled, because milliseconds in WebAssembly are not a server's: every
 *     time. A request is a fixed part (a median of 75 ms) plus 5 ms for each
 *     query it sends, one after another, both jittered. The 5 ms is the whole
 *     query as the app waits for it (the driver, the round trip, the
 *     database's own work, building the object), which is why the words say
 *     "queries" and never "trips": Part 1 puts a bare round trip inside a
 *     data center at half a millisecond. Fed the measured counts, that gives
 *     the median (80 ms, then 93), p95 (104 ms, then 2,062), the minute p95
 *     crosses (14:02) and recovers (15:08), and the traced request (2,085 ms,
 *     its longest query 7.4 ms). In the video they are the interviewer's
 *     answers and the interviewer's trace.
 *   - Made up, and counted in the data: 40 of the 400 customers are shops,
 *     with 216 to 900 parcels and 95.7% of them all; the other 360 are people
 *     with one to five, two thirds of them with one or two. Of the slowest
 *     one in twenty requests during the release, every one is a shop's.
 *   - The ten causes and their fixes are the video's own list, not a
 *     recorded reply.
 *   - Reasoned: too few servers would slow the median too (one bad server
 *     would not, which is why "ask-so" says only "shortage"); an index cannot
 *     shorten a query that already uses one; a cache leaves each list's first
 *     load as slow as it was.
 *
 * Written for Drew's ear: p95 is "p ninety-five" (the screen says p95), N+1
 * is "N plus one", and times are said as people say them.
 */
export const script: NarrationScript = {
  id: "be-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    { id: "hook", scene: true, text: "This endpoint got slow an hour ago. Find out why.", pauseAfter: 0.8 },
    {
      id: "hook-what",
      text: "That's all you're told. A delivery company's app calls it to list a customer's parcels.",
      pauseAfter: 0.7,
    },
    {
      id: "fast",
      text: "Hand that to an assistant, and back come ten causes, each with a fix: add an index, add a server, add a cache.",
    },
    {
      id: "fast-tempt",
      text: "They all sound right. The cache is tempting: an afternoon's work, and the next load really would be faster.",
      pauseAfter: 0.7,
    },
    {
      id: "fast-why",
      text: "But ask about any other slow endpoint, and you'd get the same ten. Nothing on that list came from this one.",
    },

    // ── What you ask first ────────────────────────────────────────────────
    { id: "ask", scene: true, text: "So ask. Slow for whom?", pauseAfter: 0.6 },
    { id: "ask-mid", text: "The typical request has barely moved: eighty milliseconds before, ninety-three since." },
    {
      id: "ask-tail",
      text: "But one request in twenty takes two seconds or more, and that mark used to sit at a tenth of a second. It's called p ninety-five: ninety-five requests in a hundred finish faster.",
      pauseAfter: 0.7,
    },
    {
      id: "ask-so",
      text: "So it's probably not a shortage of servers. That would usually slow the middle as well.",
      pauseAfter: 0.7,
    },
    { id: "when", text: "Since when, and what changed? Since two minutes past two. A release went out at two." },
    {
      id: "safe",
      text: "Can it be undone safely? Yes. It added one field, which the app can do without, and changed nothing in the database.",
      pauseAfter: 0.7,
    },
    {
      id: "roll",
      text: "Then roll it back, and tell people you have. You don't know the cause yet. The customers who are waiting don't need you to.",
      pauseAfter: 0.8,
    },
    {
      id: "roll-done",
      text: "Within minutes, p ninety-five is back at a tenth of a second. The release did it, and you can find out how with nobody waiting.",
    },

    // ── The trace: no slow query, 401 of them ─────────────────────────────
    {
      id: "trace",
      scene: true,
      text: "Take one slow request from that hour and open its trace: every step it went through, timed.",
    },
    {
      id: "trace-none",
      text: "It lasted two seconds, so you go looking for the slow query. There isn't one. The longest took seven milliseconds.",
      pauseAfter: 0.8,
    },
    {
      id: "trace-count",
      text: "There are four hundred and one of them, about five milliseconds each, every one waiting for the one before.",
      pauseAfter: 0.8,
    },
    {
      id: "trace-rule",
      text: "An index won't help: every one of these already uses an index. And a cache only saves the second visit.",
    },

    // ── The line, and who was slow ────────────────────────────────────────
    {
      id: "code",
      scene: true,
      text: "With a trace and a release to read, an assistant has something to go on, and so do you. The release is one line, to show when each parcel arrives.",
    },
    {
      id: "code-line",
      text: "In the code, it reads like a field. But arrival times live in another table, so every parcel sends a query of its own. One for the list, then one per row: that's an N plus one query.",
      pauseAfter: 0.8,
    },
    {
      id: "who",
      text: "Most people have a parcel or two. That cost them a couple of extra queries, about ten milliseconds, and they never noticed. Shops have hundreds.",
      pauseAfter: 0.7,
    },
    {
      id: "who-turn",
      text: "And the slowest one in twenty weren't unlucky. Every one of them was a shop. Shops are one customer in ten, and they send nineteen parcels in twenty. It was slow for the customers the business lives on.",
    },

    // ── The fix, the proof, the guard ─────────────────────────────────────
    {
      id: "fix",
      scene: true,
      text: "The fix is to ask once: a single query that brings back every parcel with its arrival time.",
    },
    {
      id: "fix-same",
      text: "For the shop in that trace, four hundred and one queries become one, and the response is identical.",
      pauseAfter: 0.7,
    },
    {
      id: "fix-flat",
      text: "One fast request doesn't settle it, though. What matters is how the count grows. At two parcels, twenty, and four hundred, the release sends three queries, twenty-one, and four hundred and one. The fix sends one each time.",
      pauseAfter: 0.8,
    },
    {
      id: "limit",
      text: "A page limit is worth having too, but on its own it would only hide this: fifty parcels, fifty-one queries.",
      pauseAfter: 0.8,
    },
    {
      id: "guard",
      text: "The release did have a test. It used two parcels, so it passed. Add one that counts queries, and fails if twenty parcels take more queries than two parcels do. And put the alert on p ninety-five, since the middle barely moved.",
    },

    // ── What you'd say ────────────────────────────────────────────────────
    {
      id: "say",
      scene: true,
      text: "Then say it in one breath. The two o'clock release sent a query for every parcel, so our biggest accounts waited over two seconds. It's rolled back, and the fix sends one query, however long the list.",
      pauseAfter: 0.7,
    },
    {
      id: "say-sure",
      text: "How sure? Four hundred and one queries at five milliseconds each accounts for the two seconds. Still, I'd release the fix to a few servers first. If p ninety-five climbs again while the count stays at one, I'm wrong, and I'd pull it and open a new trace.",
    },

    // ── The close ─────────────────────────────────────────────────────────
    {
      id: "close",
      scene: true,
      text: "It was all in the first answer: fine for most people, terrible for a few. The rest was finding out who the few were. When someone tells you it's slow, hold the fix, and ask: slow for whom?",
    },
  ],
};
