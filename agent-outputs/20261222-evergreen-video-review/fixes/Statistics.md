# Statistics: what changed

Videos changed: Stats-2, 3, 6, 7, 8 and 9. "Free" means the sentence was cut from a take already recorded.

## Spoken

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| Stats-2 | next | "A summary and a plot describe the data you have. To reason about data you haven't seen, you need probability..." | cut | Stats-3 opens on the same two sentences |
| Stats-3 | next | "An expected value and a variance sum up one random variable. And many random variables share a handful of familiar shapes..." | cut | Stats-4 opens on it |
| Stats-6 | next | "So an interval says which values are plausible. A test asks about one value in particular..." | cut | Stats-7 opens on it |
| Stats-7 | size | "Nor is it the size of an effect. Hold a tiny effect fixed, and only grow the sample." | "Nor is it the size of an effect." (free) | Same demonstration as Stats-8 |
| Stats-7 | collapse, same | p from point eight three to zero as the sample grows | cut | Same |
| Stats-7 | hack-in | "Which leads to the easiest way to fool yourself." | "And p-values make it easy to fool yourself." | "Which" pointed at the cut beats |
| Stats-7 | ab, halve | The A/B test sized at 3,841 an arm, then 14,751 | cut | Stats-9 sizes the same test where it is used |
| Stats-8 | trio, together | "How big, how precise, and whether it's there at all. Report all three." | "How big, how precise, and whether it's there at all." (free) "Report them together." | Stats-9 says "Report all four together" |
| Stats-8 | hold (new) | nothing | "When you can't run one, regression can draw the line with age held fixed. But it can only account for what you thought to measure." | Names regression |
| Stats-9 | peek, identical | "And no peeking. Here's another test, with both arms identical. There's nothing to find." | "And no peeking, unless the test was built for it." "Here's another test, with both arms identical. There's nothing to find." | AGES: sequential tests are meant to be read early |
| Stats-9 | tiny | "A big enough test makes even eight percent rising to eight point oh two significant. It's real... and worthless." | cut | Fourth telling; Stats-8 keeps it |

About 314 characters voiced by Hope.

## On screen only

- Stats-2, 3 and 6: the closing scene ends on its finished figure, with no "Next" line.
- Stats-7: "The size of the effect" is struck beside the null-world figure, with "A p-value also depends on how much data you have." The sample-size scene is gone. Figures renumbered.
- Stats-8: during the regression line, the four age bands' fits turn parallel and "Regression, age held fixed: −1.8 mmHg per weekly hour" is printed. The number is computed in `data.ts` from the scene's own points. The coin steps out, and "but only because age was measured" takes its place.
- Stats-9: under "And no peeking.", the line "Unless it's a sequential test, with a stricter bar at every look", so a viewer has the name to look up.
- Stats-9: the decision scene is about the one test, larger; the huge test and its magnified interval are gone.

## Not applied, and why

- RandomWalks and the real Berkeley numbers: told not to.
- Stats-2 `libs`, the p-hacking and decide-before-you-look repeats: the report says leave.
- "Data over time", "missing values" and more on cause without an experiment: gaps, out of scope.

## Pages that now disagree (content/ was not edited)

None. `ab-testing.mdx:363` and `:391` already allow "a proper sequential-testing method", and `statistical-fallacies.mdx:177-178` and `ab-testing.mdx:107` already say you can only control for what you measured. `ab-testing.mdx`'s 8.00% to 8.02% quiz question and `p-values.mdx`'s growing-sample example are now only on the page.
