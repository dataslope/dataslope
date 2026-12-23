# Database Design with PostgreSQL: will it last?

Nine videos, 35:02. Read end to end, with the on-screen text, `data.ts` and `results.json`.

**Verdict.** This is the most evergreen of the four courses: the ideas are fifty years old, and Postgres is used as the thing that says no, not as the lesson. One ten-second stretch of the last video is out of date, and it can be cut for free. The work here is about the merged video, where five units open by repeating the sentence the unit before closed on.

## The most valuable changes, ranked

There are eight worth making, not ten.

1. **Cut "Postgres eighteen point three"**, DbDesign-9 [3:18 version], and the sentence before it, "It's run every query in this course." Free. The simplest clean cut is all of [3:10 tab] and [3:18 version]: [3:00 rename] ends "but most of us just say Postgres", and [3:23 upbringing] picks up "And it kept its upbringing." TabScene's opening is cued to those two beats, so it needs its cues moved to [3:23 upbringing].
2. **Cut one side of five doubled hand-offs** (table below). Free. The openings have to stay, because each video is also embedded alone in a lesson, so cut the "next" beats: DbDesign-1 [3:02 next], DbDesign-2 [3:07 next], DbDesign-5 [3:59 next], DbDesign-7 [4:29 next] and DbDesign-8 [4:36 next].
3. **Add a short scene on indexes.** It is what a learner will miss most: why finding one order among millions is fast, and which columns to index. The videos never use the word. The course leaves indexes for later on purpose (`design-and-scale.mdx:197`), so one line that names them and points on is the minimum.
4. **Tell the two-emails story once in full.** It is told in DbDesign-1, DbDesign-6 and DbDesign-7. Cut DbDesign-6 [3:55 twice] and [4:01 valid], free; [3:52 limits] then runs into the next beat, "Constraints stop bad values, not bad structure. One fact stored twice can still disagree with itself."
5. **Cut the junction-table and profile repeats in Unit 6**, DbDesign-6 [2:35 pair-in] to [2:58 second], 28 seconds, free. Unit 5 has just shown both, with the same refusals.
6. **Add one scene on transactions**: an order and its lines are saved together or not at all. DbDesign-8 [1:48 items] has the perfect example in front of it.
7. **Say more about choosing the ID.** DbDesign-4 [1:15 surrogate] says "a number the database makes up". One line on random IDs (UUIDs), for when several systems create rows, would finish it.
8. **Crow's foot once.** DbDesign-3 [1:08 ends] to [1:49 zero-or-many] is the full explanation. DbDesign-2 [2:50 line] and DbDesign-5 [0:23 ends] each give a short version. Cut DbDesign-5 [0:23 ends], free.

## NOW: wrong or out of date today (2)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| NOW | DbDesign-9-RelationalHistory [3:18] | version | "Ask it who it is, and it tells you. Postgres eighteen point three." | PostgreSQL 19 came out on 19 November 2026, and 18 itself is at 18.7 ([PostgreSQL versioning](https://www.postgresql.org/support/versioning/)). The site has moved too: `package-lock.json` has PGlite 0.6.3, which is PostgreSQL 19 (commit daf9df08). The screen prints the same version (`TabScene.tsx:216`). | none | cut |
| NOW | DbDesign-9-RelationalHistory [3:10] | tab | "It's run every query in this course." | The videos' queries ran on PGlite 0.5.8; the course pages now run another major version. It is also about the website, not the video. | none | cut this sentence, free, or cut the whole beat with the next one |

## AGES: true today, will date (0)

Nothing worth a row. PGlite and WebAssembly go with the cut above. Every error message on screen is a real Postgres reply, and its wording has been stable for many versions.

## FINE: dated but attributed (13)

The sample Social Security card, 1938 to 1943; IMS and Saturn V in the 1960s; Codd 1970; Boyce 1974; Chen 1976; Oracle 1979; IBM's own product and Codd's Turing Award 1981; Kent 1983; Sybase 1984 and SQL Server 1989 on screen; Postgres 1986; Postgres95 in 1994; the rename in 1996; the Mars Climate Orbiter 1999.

## As one merged video

| Ends | Opens | Fix |
| --- | --- | --- |
| DbDesign-7-Normalization [4:29 next] "Knowing the rules is half of it. The other half is a process for using them, and for changing a design once it's live." | DbDesign-8-DesigningSchemas [0:00 open] "Knowing the rules of good design gets you halfway. The other half is a process... for applying them, and for changing a design once it's live." | Cut the first, free |
| DbDesign-5-RelationshipPatterns [3:59 next] "Keys guard the links between tables. To guard what goes in them, you need constraints." | DbDesign-6-Constraints [0:00 hook] "Keys guard the links between your tables. But what guards what goes INTO them?" | Cut the first, free. The unit then ends on "Postgres takes it. One row updated.", on Ada managing herself. DbDesign-6 [3:23 dates] shows the tool that would stop it, a check that compares two columns |
| DbDesign-8-DesigningSchemas [4:36 next] "And none of this was obvious, once. It started with one paper, in nineteen seventy." | DbDesign-9-RelationalHistory [0:00 hook] "Every table in this course, every key, every join... none of it was obvious once." and DbDesign-9-RelationalHistory [0:07 paper] "It all started with one paper, in nineteen seventy." | Cut the first, free |
| DbDesign-1-WhyDesign [3:02 next] "By naming the things your data is about." | DbDesign-2-Entities [0:00 hook] "A design starts by naming the things your data is about." | Cut the first, free |
| DbDesign-2-Entities [3:07 next] "Entities never live alone... the lines between them carry as much meaning as the boxes." | DbDesign-3-Relationships [0:00 hook] "Entities never live alone." | Cut the first, free |

| Told more than once | Where | Fix |
| --- | --- | --- |
| Ada's email stored twice and half updated | DbDesign-1 [0:11 twice] to [0:44 anomaly]; DbDesign-6 [3:55 twice] to [4:01 valid]; DbDesign-7 [0:07 twice] to [0:29 siblings] | Change 4. Units 1 and 7 can both keep it: one poses the problem, the other solves it |
| Students, courses and a pair that can't repeat | DbDesign-3 [1:55 m2m]; DbDesign-4 [0:45 roster]; DbDesign-5 [1:02 cross] to [2:01 once]; DbDesign-6 [2:38 pair] to [2:46 again] | Change 5 |
| One user, one profile, second one bounces | DbDesign-5 [2:34 wide] to [3:05 unique-fix]; DbDesign-6 [2:52 oneone] to [2:58 second]; the badge in DbDesign-3 [2:09 badge] is the same idea | Change 5 |

No "in this lesson" or "on this page" in the narration. DbDesign-9 [0:00 hook] says "in this course", which still works. Four on-screen labels say "the lesson's" (ErdScene, CoddScene, PairScene, ShopScene): screen only.

## Missing or out of proportion, ranked

I checked the course's pages as well as the videos. Indexes come up there in passing and have no page of their own; transactions, UUIDs and JSON are not covered.

1. **Indexes.** Change 3.
2. **Transactions.** Change 6.
3. **Data that doesn't fit neat columns**: when a JSON column is reasonable, and when a relational design is the wrong tool. Learners meet that argument early, and the last unit's history is the natural place for a minute on it.
4. **Moments in time.** The course page on data types covers time zones; the video on types stops at numbers and money.

The proportions are otherwise right. The history unit is worth its 3:48.
