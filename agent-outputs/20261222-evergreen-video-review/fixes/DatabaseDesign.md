# DatabaseDesign: what changed

Videos changed: DbDesign-1, 2, 3, 5, 6, 7, 8 and 9. Every spoken change is a cut from takes already recorded, so nothing was voiced. DbDesign-4 needed nothing.

## Spoken

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| DbDesign-1 | next | "So where does a good design start? By naming the things your data is about." | cut | DbDesign-2 opens on it |
| DbDesign-2 | next | "But look how much that one line said. Entities never live alone..." | cut | DbDesign-3 opens on it |
| DbDesign-5 | ends | "Two bars by customers mean exactly one. A crow's foot and a circle by orders mean zero or many." | cut | DbDesign-3 explains the marks in full; the labels stay on screen |
| DbDesign-5 | next | "Keys guard the links between tables. To guard what goes in them, you need constraints." | cut | DbDesign-6 opens on it |
| DbDesign-6 | pair-in, pair, again | A student and a course, each pair only once | cut | DbDesign-5 has just shown it, with the same refusal |
| DbDesign-6 | oneone, second | One profile for each user | cut | DbDesign-5 again |
| DbDesign-6 | twice, valid | Ada's email copied onto every order, then half updated | cut | DbDesign-1 poses it and DbDesign-7 solves it |
| DbDesign-7 | next | "Knowing the rules is half of it. The other half is a process..." | cut | DbDesign-8 opens on it |
| DbDesign-8 | next | "And none of this was obvious, once. It started with one paper, in nineteen seventy." | cut | DbDesign-9 opens on it |
| DbDesign-9 | tab | "Compile it to WebAssembly, and you get PGlite... It's run every query in this course." | cut | NOW: about the website, and no longer true of it |
| DbDesign-9 | version | "Ask it who it is, and it tells you. Postgres eighteen point three." | cut | NOW: Postgres 19 is out |

## On screen only

- DbDesign-1, 2, 7 and 8: the last scene ends on its finished figure, with no "Next" line. DbDesign-7 shows the three normal forms with "Normalize first" and sits lower on the page.
- DbDesign-2: "Customers and orders, as a diagram". DbDesign-3: "The query: one join for each key". DbDesign-5: "One enrollment, inserted twice". DbDesign-9: "Three of 24 customers, and their orders". These four said "the lesson's".
- DbDesign-5: "exactly one" and "zero or many" ink in on "many", since the sentence that named them is gone.
- DbDesign-6: the pairs scene is gone. Its short recap (NOT NULL and UNIQUE ticked, then two wrong values) now closes the unique scene. The flat table with Ada's two emails is still drawn, under "One fact stored twice can still disagree with itself." Figures renumbered.
- DbDesign-9: the browser tab and version scene is replaced by "Postgres kept its upbringing.", with Fig. 7 "Who raised PostgreSQL" (1986 a Berkeley lab, 1996 volunteers, never a sales team) beside the two tables. The refused insert is the same one.
- `check.mjs` and `results.json` no longer hold the figures for the cut pairs, the cut profile and the version string. Every fact still spoken is still pinned.

## Not applied, and why

- Scenes on indexes, transactions and random IDs: told not to.
- JSON columns and time zones: gaps, out of scope.
- The two-emails story stays in both DbDesign-1 and DbDesign-7: the report says both can keep it.
- DbDesign-5 ended on "Postgres takes it. One row updated.", an open question on its own lesson page. It now adds: "Stopping that takes one more kind of rule, a constraint." (56 characters)

## Pages that now disagree (content/ was not edited)

- None state something the videos contradict. `content/courses/database-design-postgresql/from-ingres-to-postgresql.mdx:103-104` still runs `SELECT version();` ("Ask the database who it is"). It prints whatever version the site ships, so it stays true; the video no longer shows it.
