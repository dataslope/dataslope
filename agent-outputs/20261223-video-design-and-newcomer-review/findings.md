# Every finding, video by video

369 findings from the [design and newcomer review](../20261223-1100-video-design-and-newcomer-review.md), worst first within each video. Times are from the released videos. The name in brackets is the beat in that video's `script.ts`.

The severe findings, and every wrong statement in the review's first table, were checked again on the real frames. The rest are as the reviewers reported them, so look at the page before changing it.

**All of these are now fixed**, a few of them in another way than suggested here. The list describes the videos as they were released on 2026-12-23, and stays here as the record of what changed.

These released videos had nothing worth reporting: BaseRate, BoxSizing, Llm-4-1-ConversationCost, Nlp-1-WhyTextIsHard, SimpsonsParadox, TypeErasure, WhyNormalization and WindowFunctions (which does show one "the lesson" caption).

## Data Analyst


### DataAnalyst-1-Sql (`da-sql`)

- Polish. Layout, 4:09 (`nulls-coalesce`): The highlighted line ROUND(AVG(COALESCE(discount, 0)), 1) runs flush into the right edge of its code box; the yellow strip even sticks out by a pixel or two. *Fix:* Make the code box about 20 px wider (it has 400 px of free space to its right).
- Polish. Self-contained, 7:03 (`cte-back`): The chapter goes Question 9, Question 10 (correlated subquery), then "Back to question nine", and the title flips back with it. A viewer who follows the question numbers loses the thread. *Fix:* Keep the title of question 10 and say: "A CTE gets the same three by working out each average once, then joining." Drop "Back to question nine."
- Polish. Self-contained, 9:01 (`r-rollup`): The two yellow rows show null in category (East, 840.75) and in both columns (2599.00). Nothing says these nulls mean "all", and this chapter taught that null means unknown. *Fix:* A small label beside the rows: "null here = all categories", and by the last row "grand total".

### DataAnalyst-2-Pandas (`da-pandas`)

- Polish. Arrow, 7:11 (`vector-axes`): The two vertical axis=0 arrows stand right against the first digits of q1 and q2 (under 10 px left of "100.555" and "120.111") and read as a table rule or a digit 1; the faded axis=1 arrows still run under the numbers. *Fix:* Run the vertical arrows through the gap further left, or as thin brackets above each column; remove the horizontal arrows completely once axis=0 is spoken.
- Polish. Self-contained, 9:07 (`r-resample`): "By month end, January sums to three hundred": the dates and amounts (100, 80, 120) have just left the page, so 300 cannot be checked. *Fix:* Beside the 300, write "100 + 80 + 120", or keep the small dates table of question 21 on the right.
- Polish. Self-contained, 9:33 (`r-dtypes`): "Number gives amount and score" answers for a df that is never shown: no table, no list of column types. *Fix:* Above the code, one line with the frame's columns and their types, so that one can see which two are numbers.

### DataAnalyst-3-StatisticsCommunication (`da-statistics-communication`)

- Color, 3:26 (`bias-truth`): In the bar "stayed" is blue and "churned" is red. In the axis right below, the line and label "stayed 6.56" are red. So red means the people who left in one half of the page and the ones who stayed in the other. *Fix:* Make the line, the label "stayed 6.56" and the dots that follow blue.
- Self-contained, 5:47 (`quantile-interp`): "Pandas goes eighty percent of the way from fourteen to one ninety." Where the eighty comes from is never said, neither in the voice nor on the page; it looks like a slip for ninety. *Fix:* Say: "Ninety percent of twelve steps is ten point eight, so pandas goes eight tenths of the way from the eleventh amount, fourteen, to the twelfth, one ninety." On the page: "0.9 × 12 = 10.8 steps".
- Polish. Fact, 2:50 (`coef-plot`): "Spearman: −0.01" stands on a perfectly symmetric y = x². With equal values tied, the rank correlation is exactly 0 (I computed it); the −0.01 is rounding noise in the ties. Sure. *Fix:* Show "Spearman: 0.00".

### DataAnalyst-4-AdvancedSql (`da-advanced-sql`)

- Color, 4:04 (`last`): The worst page here of blue numbers on tints: the results 100.00, 250.00, 75.00, 180.00 are blue on pink, and 180.00 four times blue on green. These are the numbers the answer rests on. *Fix:* Set the numbers in the highlighted cells in ink (near-black); the pink and green already say wrong and right.
- Polish. Self-contained, 3:10 (`frame-rows`): The caption "The frame: the rows the function sees for this one" does not say which one; the only hint is a small unlabelled blue dot left of the bracket, at row 3. *Fix:* Label the dot "current row", and write "The frame: the rows the function sees for the current row".
- Polish. Self-contained, 6:02 (`spine-calendar`): "Engines without generate series use a calendar table instead", and on the page "Other engines: a calendar table". What a calendar table is stays unsaid. *Fix:* Say: "Engines without generate series use a calendar table, one row per day, instead." On the page: "Other engines: a calendar table, one row per day".

### DataAnalyst-5-Spreadsheets (`da-spreadsheets`)

- Self-contained, 4:12 (`refs-mixed`): "The cross-tab formula locks the region's column and the month's row": the formula reads $D$2:$D$11, $B$2:$B$11 and $C$2:$C$11, but the sheet on the page only shows columns F to I. The orders that B, C and D belong to are nowhere to be seen, so the formula cannot be read. *Fix:* Caption under the formula: "B region, C month, D revenue, on the orders sheet". There is room for the ten rows themselves at the right.
- Polish. Self-contained, 2:27 (`index-ranges`): The line under the formula, "After it, Excel rewrites the range: D2:D5, still the prices", has an "it" that refers to nothing on the page. *Fix:* "After the insert, Excel rewrites the range: D2:D5, still the prices".

### DataAnalyst-6-Visualization (`da-visualization`)

- Fact, 1:10 (`choose-rank`): The voice says color saturation comes last "at about three times the error of position", and the bars read 1.0, 1.4, 1.8, 2.5, 3.0 with no source. Cleveland and McGill (1984) measured position, length and angle (roughly 1, 1.4 and 2 in error); area and saturation they placed in the ranking without such a ratio. So 2.5 and 3.0 look like measurements and are not. Fairly sure; an interviewer may ask where it is from. *Fix:* Say: "Position comes first, then length, angle and area, and color saturation last." Drop the numbers and the red line, and add "Order after Cleveland and McGill, 1984; bar lengths are a sketch".
- Polish. Type, 1:01 (`choose-under`): In the list of charts, "scatter" is lower case under "Line", "Bar", "Stacked bar", "Histogram or box plot". Its heading at the right says "Judgement" (British) where the series writes "color". *Fix:* "Scatter plot" and "Judgment error"; "neighbours" on the line-choose page becomes "neighbors".
- Polish. Layout, 4:50 (`log-log`): The left chart's end label "from 4,000, +6%" runs to within 4 px of the right chart's axis label "10,000" and reads as one line, "+6% 10,000"; the right chart's own label ends 28 px from the page edge. *Fix:* Narrow both charts by about 40 px, or break the end labels in two lines.
- Polish. Layout, 7:57 (`annot`): "The slope after it is about four times steeper": the two dotted trend lines that carry +1.1 and +4.3 a month lie exactly under the solid line and cannot be seen; the labels float well above it. *Fix:* Shade a small slope triangle under each half, or thicken and lift the trend lines, and put "+1.1 a month" and "+4.3 a month" against them.
- Polish. Self-contained, 9:13 (`access-safe`): The third panel, "Blue and orange", has no legend and no labels, while its two neighbors have Mobile and Retail. The panel that shows the good answer is the only one that cannot be read until the next beat. *Fix:* Bring the direct labels in with the panel, or start it with the same legend.

### DataAnalyst-7-AbTesting (`da-ab-testing`)

- Self-contained, 3:55 (`pvalue-gap`): "A gap of three point six four standard errors" is the whole measure of question 7, but what a standard error is comes only in question 9 ("how much the estimate would wobble from one run to the next"). Nor is it said that 3.64 is this test's own gap. *Fix:* Say: "This gap is three point six four standard errors, its usual wobble from run to run. If the change did nothing, one that big or bigger would turn up about three times in ten thousand. That's far below …"
- Self-contained, 6:01 (`power-mde`): "Pick it before launch, along with power and significance", and in power-n "with eighty percent power". Power is explained only in question 12, and the chart at the right is labelled "power to catch a lift from 10%" from the start. *Fix:* Say: "Pick it before launch, along with significance and power, the chance of catching a real effect, and the sample size follows."
- Color, 6:48 (`errors-beta`): "β 20.0%" is orange text on the orange area, about 13 px high: nearly unreadable, and it is the number being explained. On the next page (power-def) the right "2.5%" is red on green. *Fix:* Put both labels outside on white with a thin leader line, or set them in ink.
- Layout, 7:38 (`peek-run`): The label "Significant! Ship it." straddles the left edge of the pink band: "Significant! " on white, "Ship it." red on pink. It then seems to belong to the band and not to the flag at 800. *Fix:* Set it in two lines right of the flag, so that it ends before the band at 2,000.
- Self-contained, 8:20 (`simpson-stones`): "In the kidney stone study" sounds like something mentioned before; it was not. The table "stones, by size" does not say what is compared, or that pct is the share of successes. *Fix:* Say: "In a nineteen eighty-six study of two kidney stone treatments, A wins for small stones and for large ones, yet loses overall: seventy-eight percent against eighty-three." Table caption: "successful treatments, by stone size".
- Polish. Arrow, 1:43 (`north`): The arrow into "weekly active teams" stops about 28 px below the box, and the "messages sent" box sits 14 px left of the center, so its line makes a small kink into the arrow. *Fix:* Center the three boxes under the top one and end the arrow 6 to 8 px below it.
- Polish. Self-contained, 3:18 (`abtest-balance`): "differ by more than a tenth of a standard deviation, the usual flag", on the page "0.1: the usual flag": a flag for what? *Fix:* "… the usual flag for groups that aren't alike." On the page: "0.1: past here, not alike".
- Polish. Type, 6:01 (`power-mde`): The title has holes where a highlight used to be: "does sample size matter", "is a minimum detectable effect ?", with a space before the question mark. On all of question 10. *Fix:* Remove the padding of the two marked phrases when the highlight is gone.
- Polish. Layout, 6:48 (`errors-beta`): The three power curves of question 10 stay at the right through question 11 (Type I and Type II errors), where nothing refers to them; they take a third of the page and compete with the two bells. *Fix:* Take them off for question 11, make the bells wider, and bring the curves back at question 12 on "power rises with more users".

### DataAnalyst-8-AiAssisted (`da-ai-assisted`)

- Fact, 6:13 (`r-llm`): On the page: "Same settings every batch; a rerun gives the same labels". That is promised as a fact. The voice says the opposite duty: "rerun a sample to confirm the labels repeat". An LLM can label the same answer differently even at the same settings. Sure. *Fix:* Line 3: "Same settings every batch; rerun a sample to check the labels repeat".
- Polish. Color, 2:43 (`mistakes-precision`): The densest page of the series: nine rows by six columns, with blue true/false on pink and olive cells in rows 7 and 8, which are the two rows the argument is about; code, two totals and four captions around it. *Fix:* Drop order_id and status (gray out row 5 only), set true/false in the marked cells in ink, and enlarge the table by the width won.

## Data Scientist


### DataScientist-0-Interview (`ds-interview`)

- Layout, 0:18 (`loop`): The timeline hangs out to the left: the label "Probability & statistics" starts about 12 px from the page edge (at 1280), while the title starts at about 50. The code under the fourth dot ("df.groupby(…)", "SELECT") sits left of its dot. *Fix:* Shorten the timeline so its first label starts at the title's left edge, and center the code under dot 4.

### DataScientist-1-Statistics (`ds-statistics`)

- Fact, 3:38 (`mle`): Voice: "Its width is the precision." Screen: "The width is the precision". It is the reverse: the wide gray curve (12 of 40) is the less precise one. Certain. *Fix:* Say "The narrower the curve, the more precise the estimate." On screen: "narrower = more precise".
- Self-contained, 8:31 (`anova`): The data is never introduced: three groups without names, no title on the vertical axis, a dashed line without a label. The voice then gives "thirty-seven point nine here", an F for something unnamed. The line about Tukey's test then fades to a pale green that can't be read. *Fix:* Name the three groups and the axis (what is measured, in what unit), label the dashed line "overall mean", and keep the Tukey line in full ink.
- Fact, 8:39 (`anova-pairs`): "Ten t-tests on five identical groups flag something about a third of the time." I simulated it (40,000 runs each at 4, 10, 20 and 100 per group, normal data, pooled pairwise tests): 28.4 to 28.9 percent. A third is too high; the line on screen says the same. *Fix:* "…flag something more than a quarter of the time." Same change on screen.
- Polish. Layout, 1:34 (`se-root`): The dashed line at µ = 5.02 runs on for some 150 px below the sample into empty page (y 480 to 635 of 720). It waits for a histogram that only comes with question 3. *Fix:* End the line just under the sample dots and extend it when the histogram arrives.
- Polish. Arrow, 9:17 (`effect-small`): The thin leader that ties the full chart to the zoomed inset leaves the curve's peak nearly level, slightly tilted, and ends in empty space short of the label "mean of A". It points at nothing. *Fix:* Draw a zoom wedge from the spot near 100 on the axis to the two corners of the inset, or drop the leader.
- Polish. Self-contained, 10:46 (`r-param`): "Three monster tickets" is said without saying what is measured; only a small axis caption ("minutes to resolve a ticket") tells. Mann-Whitney is then named without saying it is the test on ranks. *Fix:* "Two support queues, timed in minutes per ticket, each with three monsters." Later: "The rank test, Mann-Whitney, finds the shift."

### DataScientist-2-Probability (`ds-probability`)

- Layout, 2:33 (`test-need`): The label "the base rate" sits above the box "10,000 people", as if the base rate were 10,000. It is the 1% on the branch below. *Fix:* Move the label beside the 1% on the branch and mark that number.
- Polish. Layout, 4:44 (`linear-sim`): The green line at the average runs through the "37%" printed on the bar. *Fix:* Print that bar's percentage above the bar, or start the line above the label.
- Polish. Layout, 7:51 (`bday-curve`): The formula "P(no match) = 364/365 × …" is squeezed right under the title (about 20 px below it), while the lower part of the page is free. *Fix:* Move the formulas and the chart down about 40 px, or put the formulas under the ring of people.

### DataScientist-3-MlEvaluation (`ds-ml-evaluation`)

- Self-contained, 2:38 (`enet-both`): The two correlated features are headed "s1, s2" in the table; what they are stands only under the other chart, and the numbers are not marked as coefficients. "keeps the pair" nearly touches the labels of the right chart. *Fix:* Head the columns "cholesterol s1" and "cholesterol s2", caption the table "coefficients", and shift the right chart about 40 px to the right.
- Layout, 6:48 (`imbalance-same`): The bars the whole comparison leads to (threshold moved to 0.02: 87% recall, 11% precision) finish at about 6:48, and the page is blank a second later. There is no time to compare them with the weighted model's bars. *Fix:* Cue the bars on "moving the threshold" instead of the end of the line, or hold the page two seconds longer.
- Layout, 7:02 (`cal-curve`): The label "scored 0.8: about 80% positive" starts left of the vertical axis, so the axis line runs through its words, and it is detached from the dot it describes. *Fix:* Put it inside the plot, to the right of and below its dot, with a short leader.

### DataScientist-4-MlModels (`ds-ml-models`)

- Arrow, 2:32 (`tree-measures`): The tree falls apart: only a tiny caret-shaped stub shows above "petal width ≤ 1.75?", nothing joins the root box to it, and the caption "chance two random flowers differ" sits in the gap where the edge should be. *Fix:* Draw full edges from the box to the split and to both leaves, and move the caption beside the 0.5.
- Fact, 7:14 (`pca`): "Four columns become two, and the species still separate." In the picture one species stands apart and the other two overlap, as versicolor and virginica do. Certain. The label "component 1: most variance" also lies on top of the dots. *Fix:* "Four columns become two, and one species still stands apart; the other two overlap a little." Move the label to the end of the arrow, off the dots.
- Layout, 9:09 (`shap-perm`): The fullest page of the group: a four-column table, paired bars and a waterfall chart, all small. The answer of this beat (permutation gives "the ID seven percent, the plan fifty-three") is one small line of text at the bottom. *Fix:* Clear the table and the waterfall at "To ask whether", and draw permutation as a third set of bars beside the other two.
- Polish. Art, 0:19 (`hook`): The raccoon's right basket ends about 20 px from the page edge, while every other element keeps a margin of 50 or more. *Fix:* Shrink the raccoon by a tenth, or narrow the three plots a little.
- Polish. Fact, 1:16 (`logit-fit`): "The mean radius of their cells": in this data set the radius is measured on the cell nuclei. Certain. *Fix:* "…the mean radius of their cell nuclei."

### DataScientist-5-DeepLearning (`ds-deep-learning`)

- Self-contained, 4:11 (`opt-in`): "The step size was a question in the machine learning round" points to another video. A viewer of this one has not been told about the step size. *Fix:* "The gradient gives a direction. The optimizer decides the step."
- Layout, 8:11 (`bn-layer`): "standard deviation 1.75" is squeezed between the axis's last number, 10, and the checklist, and reads as an axis title. In the checklist, the bad news "If those are off, single examples go wrong" gets a green check mark. *Fix:* Put the value under the chart's own heading, and give the bad line a red cross or no mark.
- Self-contained, 9:13 (`attn-qkv`): The answer to "What is self-attention?" opens with "Three learned matrices turn each token's vector into a query, a key and a value". What attention does, and what the three are for, is never said; the last beat only gives "its row's blend of all four values". The page is just a title while the question is asked. *Fix:* Open with: "It lets each token draw on the others, weighted by relevance. The query is what a token looks for, the key what it offers, the value what it passes on." Then the matrices.
- Polish. Layout, 4:04 (`vanish-fix`): The two lines of formula sit right under the title, crowding it, with free space below the chart. *Fix:* Move them down to the chart's top edge, or below the chart.

### DataScientist-6-ExperimentDesign (`ds-experiment-design`)

- Layout, 5:36 (`noninf-end`): The captions of the two intervals are crossed by the dashed margin line (through "to") and by the zero line (through the 0). These are the numbers the voice reads. *Fix:* Put the captions to the right of the chart, level with their intervals.
- Polish. Layout, 0:27 (`plan`): A large pale yellow box stands nearly empty with small pills at its foot, and a small heron in the far corner: the page looks scattered. *Fix:* Shrink the box to its pills, and give the heron the space.
- Polish. Self-contained, 6:03 (`peek`): "It dips under point oh five at eight hundred, and again at two thousand." The curve then stays under the line until about 4,600. A viewer sees a long stretch of significance that nobody mentions, and it is the stronger warning. *Fix:* "…and again at two thousand, where it stays for thousands of visitors. Stop anywhere there, and you've shipped noise."
- Polish. Self-contained, 6:56 (`sprt`): "An SPRT tracks the likelihood ratio between two hypotheses" and the chart's axis is the log of it, but the ratio is not explained. In the chart, the zero of H₀ looks like the letter o, and the lower "stop" label lies on the gridline at −2. *Fix:* "…the likelihood ratio: how much better one hypothesis explains the data than the other." Use a true subscript zero and move the label off the line.
- Polish. Self-contained, 8:12 (`cuped-var`): "The variance falls from eight point oh nine to three point five two": variance of what? The axes say only "each user before the test" and "during it"; the metric is never named. *Fix:* Name it once, on the axes and in the voice: "On these five hundred users, the variance of orders per user falls from…" (or whatever was simulated).

### DataScientist-7-ExperimentsInPractice (`ds-experiments-in-practice`)

- Layout, 4:52 (`many-end`): The ranking table with its notes, which carries Bonferroni and Benjamini-Hochberg, is about 14 px high at 1280, while a faded chart that is finished with takes the left third of the page. *Fix:* Remove the faded chart when the table comes and draw the table half as large again.
- Self-contained, 7:13 (`did-math`): The two gaps the voice subtracts, 8.9 and 2.4, are the steps between dashed horizontal lines (the averages before and after), and those lines have no label. A stray "simulated" sits alone at the bottom left. *Fix:* Label one pair "average before" and "average after", and put "simulated" into the chart's caption.
- Polish. Layout, 3:09 (`simpson-def`): The green line that ends "…like an SRM." almost touches the "0%" of the chart's axis. *Fix:* Move the line down about 25 px.
- Polish. Arrow, 3:48 (`primacy-fix`): "→ you'd ship the wrong one" is an arrow aimed at its own text. The red line never gets a name, and "run past these weeks" is printed on the 16% gridline. *Fix:* Point an arrow at week 1 of the red line, label the lines "new" and "plainer", and move the note below the gridline.

### DataScientist-8-ProductSense (`ds-product-sense`)

- Polish. Layout, 0:29 (`plan-count`): Two captions in different sizes ("One made-up recipe app…" and "No code in this round") are squeezed between the title and the numbers. *Fix:* Set both in one size, and move "No code in this round" down to the row of squares.
- Polish. Art, 1:20 (`guard`): The drawn guardrail, two thin lines with posts, looks like a ruler or a time axis without numbers, above four pills that seem to belong to its ticks. A dotted curve from "unsubscribes" sweeps to "people quietly leave" although the two are close. *Fix:* Drop the rail (or draw thick rounded posts), and move "unsubscribes" right above the sentence so no curve is needed.
- Polish. Self-contained, 5:47 (`cant-baseline`): "Compare against a baseline, as difference-in-differences does" names the method only; what it does is a small gray line on the page. *Fix:* "Or compare the change with an untouched region's: that's difference-in-differences."
- Polish. Layout, 6:37 (`market-sanity`): "Sanity check: 500,000 searches ÷ 500,000 users…" starts in mid-page (x 561 of 1280) in line with nothing, and runs to the right margin, while every other line starts at the left. *Fix:* Start it at the left margin, in line with "Graded:".

### DataScientist-9-PythonPandas (`ds-python-pandas`)

- Arrow, 6:15 (`reshape-back`): The arrows under .melt() and .pivot() start and end at single rows: from the row "a 10 15" to "b q1 20", then from there to "a 10 15". In questions 5 and 6 such arrows meant "this row matches that row", so here they state something false. *Fix:* Use one straight arrow per step from table to table at the height of the header, under the method's name. The shading already shows which value goes where.
- Polish. Layout, 4:58 (`missing-column`): The small result table under df.isna().sum() has an empty header, so it starts with two rules a few pixels apart and looks unfinished. *Fix:* Drop the upper rule, or head it "missing".
- Polish. Self-contained, 6:45 (`r-chain`): The code adds a "tax" column and the result shows tax per region, but the voice doesn't mention tax and the frame it comes from isn't shown. *Fix:* "Method chaining writes the steps top to bottom: filter, add a tax column, group, sum, with no throwaway variables in between."
- Polish. Self-contained, 6:57 (`r-case`): The rapid page promises "a line of code apiece" but shows two methods, two pieces of code and two tables in twelve seconds. The table "Started from amount" has no code of its own, so the mistake it warns of is never seen. *Fix:* Show the wrong first line above that table, df["amount"].case_when([…]), or drop case_when and keep NumPy select.

### DataScientist-10-Sql (`ds-sql`)

- Color, 0:28 (`hook-sql`): In the cohort chart, "75%", "67%" and "60%" are white on light blue and hard to read, while "50%" beside them is black. The same chart comes back at 2:52 as the answer to question 4. *Fix:* Set every cell under 100% in ink.
- Self-contained, 2:23 (`rate-int`): The query on screen and its result disagree: the highlighted line still reads "conversions / sessions AS rate" while the table below changes from 0 to 0.1200. The fix is only a green scrap beside it, "conversions * 1.0 / …". Copied from the screen, the query gives 0. It stays that way to the end of the scene. *Fix:* Change the line in the query itself to "conversions * 1.0 / sessions AS rate" when the numbers change, and drop the scrap.
- Polish. Layout, 0:37 (`plan-nine`): "15 questions" and its row of circles are pushed up against the faded cohort chart (about 12 px), with a third of the page free below. *Fix:* Move the row down about 40 px.
- Polish. Self-contained, 6:45 (`next-llm`): "The last part asks you to measure what an LLM writes": the series now ends with a case after that part. *Fix:* "The next part asks you to measure what an LLM writes."

### DataScientist-11-LlmEvaluation (`ds-llm-evaluation`)

- Color, 6:58 (`check-rest`): Green check marks stand beside faults: "The wrong test", "Causal claims it can't support", "Leakage: a scaler fit before the split". At a glance the list says these are fine. *Fix:* Word each line as the check: "Rows counted at every step", "Scaler fit after the split", "The right test, corrected", "Causal claims it can support".
- Polish. Arrow, 0:15 (`hook`): From one question two dotted lines go to the two runs: one a short vertical, the other a long sagging curve that ends beside "Run 2", not over it. "the same model, asked twice" floats a few pixels above the question's line. *Fix:* Draw two matching elbow lines that end over "Run 1" and "Run 2", and set the note on the question's baseline.
- Polish. Art, 5:08 (`ab-pin`): The user in adjustment 1 is a black ball over a tiny black wedge and doesn't read as a person. In adjustment 2, "same input" and the three outputs are loose boxes with nothing joining them. *Fix:* Make the shoulders wider than the head, and draw three thin lines from "same input" to the outputs.

## Data Engineer


### DataEngineer-0-Interview (`de-interview`)

- Self-contained, 1:03 (`probe-parts`): The four layers are tagged Parts 1-2, 3-4, 6/8/10 and 7/9, with Part 11 at the bracket. Part 5 (Python) is missing: the voice never says Python is tested, and it only turns up as a tall bar in the later chart of parts. *Fix:* Tag the third row 'Parts 5, 6, 8, 10' and add a 'Python' pill to it; or add to probe-pipe: 'Part five covers Python, the language most of it is written in.'
- Polish. Self-contained, 0:23 (`probe-sql`): 'Incremental logic' is a pill under Advanced SQL, Parts 1-2, but neither SQL part covers it; incremental loading is worked through in the warehousing, pipelines and AI parts. *Fix:* Drop the pill and the words 'and incremental logic', or move the pill to the Pipelines row.

### DataEngineer-1-SqlPatterns (`de-sql-patterns`)

- Polish. Self-contained, 2:00 (`qualify-else`): The video runs everything in Postgres, then lists the engines that support QUALIFY without saying that Postgres is not one of them. A viewer following along gets a syntax error. *Fix:* Say: 'Postgres and MySQL don't: there, keep the subquery.'
- Polish. Self-contained, 4:45 (`moving-range`): The caption over the row of values reads 'daily_metrics: the video's own values, on user 1's login days', which is a production note, not something a viewer can use. *Fix:* 'daily_metrics: one made-up value per login day'
- Polish. Layout, 6:16 (`anti-in`): Last islands page: the two result tables on the right start about 14 px (of 1280) from the code box, while the gap on its left is about 47 px. Three dense columns of small type run together. *Fix:* Even out the two gaps, or drop the left table once the code is up and give its width to the code and results.

### DataEngineer-2-SqlPerformance (`de-sql-performance`)

- Self-contained, 1:28 (`explain-stale`): 'Fifty thousand pending orders arrived after the last analyze, too few for autovacuum to run another.' ANALYZE (collects statistics) is not explained until the end of the question, and 'explain analyze', a different thing, was just introduced. Autovacuum is never explained, on screen or by voice. The wrong estimate of 1 row hangs on this sentence. *Fix:* 'Postgres estimates from saved statistics, refreshed by a separate command, analyze. Fifty thousand pending orders arrived after it last ran.'
- Layout, 6:24 (`join-dist`): The answer to the question (hash join, sort-merge join, across machines) is three small drawings in a strip along the bottom, y 550 to 700 of 720, with the last captions almost on the edge, while the faded query plan keeps the upper half of the page. *Fix:* Take the plan and query away when the voice says 'Then pick the strategy', and let the three drawings fill the page.

### DataEngineer-3-DimensionalModeling (`de-dimensional-modeling`)

- Type, 3:36 (`norm-why`): Titles of questions 5, 7 and 8 have stray gaps around the highlighted words: 'denormalization : what's', 'OLTP versus OLAP , and', 'surrogate key , and', 'natural key ?'. With the highlight gone they read as typing mistakes. *Fix:* Remove the horizontal padding from highlighted spans in titles (or let the highlight overhang without taking up space).
- Fact, 8:15 (`r-wide`): 'A narrow table keeps few columns and joins to the rest', drawn as customers, customer_city and customer_plan joined by key. That describes normalization. 'Wide or narrow' usually means one column per attribute against one row per attribute (entity, attribute, value). About 75% sure an interviewer means the second. *Fix:* 'A narrow table has one row per attribute, its name and value: a new attribute is just new rows, but reading them side by side takes a pivot.' Draw rows customer_id / attribute / value.

### DataEngineer-4-ModelingHistory (`de-modeling-history`)

- Layout, 0:28 (`plan`): The line 'Depends on how her customer row handled the move' runs into the chameleon's back. *Fix:* Break the line after 'customer row', or move the chameleon about 40 px right.
- Self-contained, 6:18 (`mtm-fan`): The bridge rows carry promo_key 10, 20, 30; the result table lists SUMMER10, LOYALTY, FREESHIP, in another order, and nothing on the page maps one to the other. So a viewer can't check how 160, 40 and 140 add up to the wrong 340, which is the point. *Fix:* Add promo_name beside promo_key in the bridge rows (10 SUMMER10, 20 FREESHIP, 30 LOYALTY) and list the results in that order.
- Polish. Self-contained, 3:25 (`type4-kimball`): The voice sends the viewer to question thirteen without a word on what a mini-dimension is, and the screen only says 'a mini-dimension (13)'; the bare 13 is cryptic. *Fix:* 'Kimball's own Type four is different: a mini-dimension, fast-changing attributes in a small table of their own. That's question thirteen.' On screen '(question 13)'.
- Polish. Layout, 4:49 (`late-rekey`): Two beats talk about the alternative, one shared unknown row with key -1 whose facts must be re-keyed later, but it is only three small lines at the bottom left, under six blocks of small tables and SQL about the first method. *Fix:* Fade the first method, and show the alternative as a small fact table: customer_key -1 beside the kept customer_id 77.

### DataEngineer-5-Python (`de-python`)

- Type, 11:16 (`r-pitfalls`): The five pitfalls are the content of the answer, yet each is struck through in red the moment it is named ('x in a_list in a loop', 's += row in a loop', 'pd.concat row by row'); the line runs through small monospace and hides it. *Fix:* No strike-through: a red cross in front of each, the code in dark ink.
- Polish. Self-contained, 3:23 (`csv-off`): Just after 'ten chunks of a hundred thousand rows' the voice says 'the last chunk has only fifty thousand rows, so the mean of the three means ... is off'. It has switched to the first 250,000 rows without saying so. A line on the page does say it, under ten equal chunks that are still drawn, so voice and picture seem to disagree for a moment. *Fix:* 'A mean doesn't. Take only the first two hundred fifty thousand rows: the third chunk is half full, so a mean of the three means counts its rows double.'

### DataEngineer-6-Pipelines (`de-pipelines`)

- Arrow, 6:54 (`medal-why`): Two green arrows stand outside the dashed box, left of the layers (x about 291 of 1280), tip of one touching the tail of the next, and join nothing. Their labels ('rebuilt from the layer below', 'a wrong rule / fixed, rebuilt', 'still the original') sit another 120 px to the left. *Fix:* Put a short arrow in each gap, Bronze to Silver and Silver to Gold, and set the three labels right beside their layer.
- Self-contained, 7:45 (`kappa-batch`): 'Batch semantics' is explained by two terms this part never explains: 'with event-time windows and exactly-once results'. *Fix:* 'Batch semantics means the same answers a batch job gives: each event counted once, in the hour it happened.' Same words on screen.

### DataEngineer-7-DistributedProcessing (`de-distributed`)

- Fact, 1:41 (`hadoop-spark`): 'Only a shuffle still writes to local disk', and on screen 'disk only at a shuffle'. Spark also spills to disk when a sort, join or aggregation outgrows memory, and this video's own question 14 says the default cache is 'memory and disk'. Sure. *Fix:* 'A shuffle still writes to local disk, and so does a step that runs out of memory.' On screen: 'disk at a shuffle, or when memory runs out'.
- Polish. Layout, 1:17 (`mr-why`): At the end of the MapReduce example the space under the heading '1 Map' is empty: the right half of each of the three machine boxes is blank white, with the faded input rows on the left. The heading names a step the finished picture no longer shows. *Fix:* Leave the map outputs (key and value) there, faded, so the page still shows input, map, shuffle, reduce.
- Polish. Layout, 3:20 (`part-many`): The labels 'executor 1' to 'executor 4' come within about 13 px of the text column on their right; when repartition and coalesce are added below, the right half is crowded and the lower left is empty. *Fix:* Put the executor labels on the left of the core grid, or move the right column about 40 px over.
- Polish. Layout, 9:47 (`cache-when`): 'RDD, resilient distributed dataset', a note from question 13, is still at the top right on question 14, where it explains nothing. *Fix:* Remove it when question 14 starts.

### DataEngineer-8-Streaming (`de-streaming`)

- Self-contained, 3:25 (`sem-retain`): 'It can't save a message deleted by retention before anyone read it': retention is not explained here or before (it returns at backpressure as 'the retention period'). *Fix:* 'It's the usual default. But Kafka deletes messages after a set time, its retention, and one nobody read by then is still lost.'
- Arrow, 9:03 (`bp-rising`): The arrow 'push-based: "slow down" goes back to the producer' runs from the consumer to the producer around Kafka's own log, and stays in full strength to the end. The voice has just said Kafka does not do this ('Push-based systems push back instead'), so the picture contradicts it. *Fix:* Draw push-back as its own small producer/consumer pair, or fade the arrow and its label when 'Watch consumer lag' begins.
- Polish. Self-contained, 4:43 (`eos-producer`): 'So the broker drops a retried copy': broker appears here for the first time and is not explained. *Fix:* 'so the broker, the Kafka server, drops a retried copy.'
- Polish. Type, 5:23 (`eos-join`): The words 'idempotent producer' fill their box from edge to edge (box x 94 to 250), and 'via an idempotent producer too' does the same between the two boxes in the green frame. *Fix:* Widen the first box by about 30 px; shorten the second to 'idempotent too'.

### DataEngineer-9-Warehousing (`de-warehousing`)

- Fact, 6:44 (`sm-fix`): 'Or let a table format like Delta Lake or Iceberg compact them for you.' Iceberg does not compact by itself: you schedule its rewrite, or a managed service does. Delta has a command (OPTIMIZE) and an optional automatic mode. The screen's 'commits it atomically' is right. About 90% sure. *Fix:* 'A table format like Delta Lake or Iceberg makes it one command, safe to run while others read.'
- Polish. Layout, 4:04 (`cmp-codec`): The page is full to the bottom edge, and 'but slower to decompress' floats about 60 px after 'zstd (Zstandard): 6.3 MB', so it is not clear which bar it belongs to. *Fix:* Join it to its label: 'zstd (Zstandard): 6.3 MB, slower to decompress'. Fade the three column rows above while codecs are discussed.

### DataEngineer-10-Orchestration (`de-orchestration`)

- Self-contained, 4:06 (`kinds-part`): 'Part six shows how' sends the viewer to another video for the one condition all three answers depend on (idempotent tasks), though the very next question shows it: delete the date's rows, then insert them. *Fix:* 'The next question shows how: each run replaces its own date.' Drop 'Part 6' from the page.
- Self-contained, 5:01 (`bf-cost`): 'Eight thousand rows a day: by day seven hundred thirty, rebuilding everything reprocesses over six million rows.' 8,000 x 730 is 5.84 million. The model starts with 200,000 rows already in the table (the red line starts there), and neither voice nor page says so. *Fix:* 'Model a table of two hundred thousand rows that takes eight thousand more a day'; on the page '200,000 rows, then 8,000 a day'.
- Layout, 5:01 (`bf-cost`): Five blocks compete: code, year grid, two lines of commands, a throttling line and a chart. The code box ends 7 px from the right column ('Jan', 'Airflow:'), and the red chart label sits right under the throttling line. *Fix:* Clear the code and the command lines when 'That loop keeps each run small' starts, and give the chart the page.
- Polish. Self-contained, 0:11 (`hook`): 'The dashboard still shows yesterday's numbers' over a chart where June 3, the day just ended, is the missing bar: a nightly load is supposed to show yesterday's numbers, so the complaint sounds like normal behaviour. *Fix:* 'At six, yesterday is still missing from the dashboard.' On the page: 'June 3 never loaded'.
- Polish. Self-contained, 4:39 (`bf-tools`): The grey line 'catchup runs missed dates; the backfill command reruns past ones' brings in catchup, which nobody explains, and contradicts the voice, for whom a backfill also covers dates that never ran. *Fix:* Remove the line.
- Polish. Layout, 6:23 (`cb-retry`): In the lower chart the title 'Requests per second reaching it' and the note 'open 12 s at a time: nothing gets through' are printed over the grey band and its dark dividing line. In the upper chart the 50% threshold and the 'never recovers' curve share one red dashed style. *Fix:* Start the grey band below the title and put the note beside it; draw the threshold as a thin grey line.

### DataEngineer-11-PipelinesForAi (`de-pipelines-for-ai`)

- Self-contained, 1:25 (`rag-halves`): Embedding is never explained, by voice or on the page: 'the embedding bill', 'each question is embedded', 'one vector must cover several topics'. Questions 3 to 9 all build on texts with similar meaning lying close together, and a data engineer new to AI has not been told that. *Fix:* After 'RAG is retrieval-augmented generation ...' add: 'An embedding model turns a text into a list of numbers, a vector, so that similar meanings land close together.'
- Polish. Self-contained, 1:00 (`changed-verify`): 'If an assistant writes the pipeline code': until here 'the assistant' was the AI product the pipeline feeds; now it is a coding tool, without notice. *Fix:* 'And if an AI coding tool writes the pipeline, check what a quick read misses: ...'
- Polish. Layout, 1:03 (`rag-in`): 'Now: the pipeline itself' is a small lone line at the right of the row 'SQL / Modeling / Batch and streaming design', where it reads as a fourth item of that row. *Fix:* Remove it; the next page says it.
- Polish. Layout, 5:19 (`ann-measure`): The red label 'missed: across the border' runs over the dashed circle and the dots of the cluster to its right. On the last line under the drawing, 'often with product quantization' is a term nobody explains. *Fix:* Set the label above the red rings, in the gap between the clusters; drop 'often with product quantization'.

## Analytics Engineer


### AnalyticsEngineer-0-Interview (`ae-interview`)

- Layout, 0:20 (`hook-more`): The first page of the whole series has only the small red line 'Analytics engineer interview questions' and no headline, while almost every later opening page has a serif title. The diagram (Raw tables, three thin layer boxes, Dashboard) is small and sits in the upper half; the platypus fills the hole under it, the bottom third is empty. *Fix:* Add a serif title, for example 'Between raw tables and the dashboard', and draw the diagram about a third larger, centered on the page.
- Polish. Self-contained, 1:23 (`ai-sql`): 'Text-to-SQL' and 'semantic layer' are named as interview topics with no gloss; this is the one chapter everybody starts with. *Fix:* Say: 'Why text-to-SQL, a language model writing the query itself, gives confident wrong answers over raw tables, and how a semantic layer, one shared definition of each metric, prevents them.'
- Polish. Layout, 2:21 (`series-list`): The heights of the bars (22, 9, 20, 7 ...) are the most prominent thing on the page, the voice never mentions them, and what they count, 'Questions in each part', stands in small gray type under the axis at the far left. A viewer reads the bars as importance or length first. *Fix:* Move 'Questions in each part' up above the bars, where the eye starts.

### AnalyticsEngineer-1-FactsAndGrain (`ae-facts-and-grain`)

- Polish. Layout, 2:17 (`star-pick`): Two code blocks, a result table and the verdict are packed into the left three quarters, the right quarter stays empty; 'Rows one read has and the other lacks: 0' is a riddle. *Fix:* Replace that label with 'The same rows either way' and move the verdict 'Default: a star' to the free right column.
- Polish. Self-contained, 6:16 (`role-span`): 'Order to delivery took six point seven days on average, nine at most' appears from nowhere: the only order on the page is 101 (March 1 to March 7, six days), and nothing says how many orders the average covers. *Fix:* Change the label to 'Order to delivery, average over all N orders' with the real N; no new narration needed.
- Polish. Self-contained, 10:42 (`r-bank`): The bridge table lists customer_sk 1 and 2; the sums below speak of Ada and Ben. Nothing on the page says who is who, so the arithmetic (900 + 500) can't be followed at a glance. *Fix:* Write 'Ada (1) 1,400.00 + Ben (2) 1,000.00', or put the names in the customer_sk column.

### AnalyticsEngineer-2-ChangingDimensions (`ae-changing-dimensions`)

- Self-contained, 1:32 (`t1-mix`): Question one, on Type 1, ends with 'A dimension that versions the region can still treat the name as Type one' and a picture with two rows, 1001 East and 1002 West, on a split bar. Versioned rows are only introduced in the next question ('Add a row instead'), so the viewer meets the Type 2 table without knowing what the two rows or the numbers are. *Fix:* Move this beat to the end of question two, unchanged. If it has to stay: 'The next type keeps old versions as extra rows. Even there, the name can stay Type one, so a fixed misspelling is fixed on every version.'
- Self-contained, 1:47 (`t2`): Type 2 rests on 'Each version gets its own surrogate key', and Type 1 on 'a merge on the natural key'. Neither term is explained anywhere in this chapter (only in the facts chapter), and later beats lean on them: 'Store the surrogate key on the fact', 'a placeholder row with its own surrogate key'. *Fix:* In t1-when: 'a merge on the natural key, the customer's ID in the source'. In t2: 'Each version gets its own surrogate key, a number the warehouse makes up, a valid from, a valid to, and an is current flag.'

### AnalyticsEngineer-3-Dbt (`ae-dbt`)

- Layout, 3:26 (`layers-rule`): A dashed box int_orders_cleaned floats under 'Intermediate' with no arrow in or out, while the two arrows run past it from staging straight to the marts. It looks like a mistake. The voice counts 'three of the four models' with five model boxes in view, and what dashed means (ephemeral) comes two questions later. *Fix:* Leave the box out and write 'none in this small project' under Intermediate.
- Layout, 7:28 (`schema-dev`): The config block hangs centered under the divider, aligned with neither column, and the result line 'dbt_alice + staging -> dbt_alice_staging' starts back at the left margin below it. The eye has to jump right, then left, to see that 'staging' comes from the config line. *Fix:* Put the config block at the left margin, directly above 'dbt_alice + staging', so the two staging words are on one path.
- Polish. Layout, 3:33 (`mat`): For seven seconds the page shows only the title, and in the next beat (mat-view) one line of text. Question 5 is the longest comparison in the video and starts on a blank page. *Fix:* Bring in the four names, View, Table, Incremental, Ephemeral, as row headings while the question is read.
- Polish. Self-contained, 5:52 (`subset`): The voice says 'followed by a model's name', the first command on the page is '--select +fct_orders'. The plus, in gray before the highlighted name, is explained only two beats later. *Fix:* Show 'fct_orders' without the plus here and let the plus appear in subset-plus.

### AnalyticsEngineer-4-Incremental (`ae-incremental`)

- Self-contained, 0:12 (`hook`): The numbers don't add up for a viewer who checks: eight thousand a day for two years is 5.84 million, but the voice says 'over six million', the chart 6,040,000, and later '755 times' depends on it. The missing 200,000 rows the table starts with are never mentioned; the chart only starts a little above 100k on a log scale. The caption 'a model: 8,000 new rows a day' also uses 'model' for a calculation, in a chapter about dbt models. *Fix:* Open with: 'Take a table of two hundred thousand rows that gains eight thousand a day.' And label the chart '200,000 rows, then 8,000 new ones a day, log scale'.
- Polish. Layout, 7:01 (`refresh`): A two-line title, one row of small boxes right under it, and nothing on the lower 60 percent of the page for 18 seconds. *Fix:* Draw the two rows, 'A normal run' and '--full-refresh', larger and one under the other until the follow-up needs the space.

### AnalyticsEngineer-5-AdvancedSql (`ae-advanced-sql`)

- Color, 0:50 (`window-over`): The result everything is about, the column 'total', is bright blue digits on a green pill on a light blue row: the least readable numbers on the page (worst case of colored text on a tint in this series). *Fix:* Dark ink digits on the green pill, or no pill.
- Self-contained, 4:40 (`frame-def`): The voice says 'Here, two payments land on the same day', and the table has four payments (Jan 1, 2, 2, 3). The strip above it, where rows and range are actually explained, shows a different, unannounced dataset: fourteen rows with days 4 and 5 three times each. The viewer looks for the two payments in it and doesn't find them. *Fix:* Draw the strip from the four payments (days 1, 2, 2, 3), current row on the first '2'; the cells can then be much bigger too.
- Arrow, 5:43 (`lag-season`): The red arc (-285) and the black arc (-45) run into the same point, their heads on top of each other, right where the blue line drops too; the black arc also crosses the data line twice. Three lines merge at the one value the beat is about. The chart has no name: revenue only appears in the grayed-out formula. *Fix:* Drop the red arc and write -285 beside the drop itself; keep only the black year arc. Add 'Monthly revenue' above the chart.
- Self-contained, 6:28 (`spine-join`): May 1 has three dots like May 8, 14 and 15, but its point in the chart is lower and the number under it is 2. Nobody says that one user logged in twice that day; the only hint is COUNT(DISTINCT l.user_id) at the bottom left. The chart itself has no name for its values, and the dots sit left of center in their day boxes. *Fix:* Label the chart 'Users per day' and add a small note at May 1, 'one user, twice' (or give May 1 two dots). Center the dots.
- Polish. Arrow, 5:58 (`lag-gap`): Eight pale arcs tangle over the line, and '-45, should be -100' floats at the right without saying which month it belongs to; -45 was also the correct January figure one beat before, so it reads as a leftover. *Fix:* Keep the one strong arc and fade the others to a trace; label it 'Mar 2024: -45, should be -100'.

### AnalyticsEngineer-6-Warehousing (`ae-warehousing`)

- Self-contained, 0:30 (`plan-sizes`): 'Every model in a dbt project runs as a query' opens the video; twenty seconds later 'anything bigger is a model, said as one', with a purple tag 'model', means a calculation from assumptions. Both senses then alternate: 'a model built as a table', 'Here's a model, not a measurement'. 'Said as one' does not parse by ear. *Fix:* Call the second one an estimate, on the tag too: 'and anything bigger is an estimate, and labeled as one.' In compute-model: 'Here's an estimate, not a measurement.'
- Layout, 7:05 (`compute-size`): For almost half a minute (compute-def to compute-query) question nine is a few lines of small text at the top left and an otherwise empty page, although 'each step up doubles the rate, so a bigger one costs no more only if it finishes twice as fast' is the kind of sentence that needs a picture. *Fix:* Draw two bars whose area is the cost: size M for 10 minutes, size L twice as high for 5 minutes, the same area. It fits the empty half and can leave before the minute strips come.
- Polish. Layout, 1:13 (`split-catch`): The 'Loading, size L' box is a bit larger than its neighbors and sticks out to the left of the text margin; it reads as misaligned rather than as 'bigger'. *Fix:* Make it clearly larger (it is the size L one) and start it at the margin.

### AnalyticsEngineer-7-Testing (`ae-testing`)

- Fact, 5:06 (`ci-defer`): 'With the defer flag, the orders fact table reads it from production', and the drawing says '--defer', but the command on the page, titled 'The slim CI command', has no --defer. As printed, it would build fct_orders against a stg_orders that doesn't exist in the pull request's schema and fail (sure). A candidate copying the command from here gives the incomplete answer. *Fix:* Let '--defer' appear at the end of the command in this beat, highlighted.
- Polish. Layout, 0:30 (`hook-job`): Like the overview, this opening page has no serif title; it starts with a very small 24-row table (the amounts are hard to read on a phone), and the one good line, 'The last line of defense before a dashboard', is grayed out in the middle. *Fix:* Make 'The last line of defense before a dashboard' the title.
- Polish. Fact, 9:37 (`r-upstream`): 'Fixed once, for all three': raw.orders feeds fct_orders, fct_revenue and dim_customer. In every other diagram of the video dim_customer comes from raw.customers. *Fix:* Replace dim_customer with fct_refunds, which question four already names.

### AnalyticsEngineer-8-Metrics (`ae-metrics`)

- Self-contained, 1:15 (`disagree-widen`): 'Left alone, the gap grows' comes after the cure, and its chart of two diverging definitions stands right below 'One shared definition' and two matching green 1,949.25 cards, so the page says both things at once. The reason given, 'each definition weighs a shift in traffic differently, so they drift apart just when everyone is looking', is hard to picture: no traffic has been mentioned. *Fix:* Put this beat before disagree-cure, over the two unequal cards, and say: 'Left alone, the gap grows: every change in the business moves the two definitions by different amounts.'
- Polish. Self-contained, 1:05 (`disagree-cure`): 'One shared definition, in a semantic layer or a certified mart' offers the cure in a term the video defines only in question five, three minutes later (and uses again in question three). *Fix:* 'The cure is one shared definition, kept in a semantic layer, a central place for metric definitions, or in a certified mart, so both dashboards run identical SQL.'
- Polish. Layout, 5:13 (`nonadd`): The whole beat is a blank page with the one word 'Non-additive', and the spoken answer, 'Because they're non-additive', only repeats it. *Fix:* 'Because they're non-additive: the parts don't add up to the whole.' And let the order-by-product grid start here.

### AnalyticsEngineer-9-AiSemanticLayer (`ae-ai-semantic-layer`)

- **Severe.** Arrow, 1:36 (`t2s-decision`): A thin arrow about 940 px long (of 1280) runs from 'not a column.' to the right edge of the page and points at nothing; its caption 'Written down where the assistant reads it' sits above its far end, the leftover result table floats below. It looks as if the target had failed to load. *Fix:* A short arrow to a small box, 'net_revenue: completed orders, no test accounts', with the caption under the box.
- Self-contained, 0:52 (`t2s-guess`): 'Which join path, and does it fan out?' 'Fan out' is explained only in the metrics chapter; here it is one of the five things the assistant gets wrong and stands on the page as a list item. *Fix:* Voice and list: 'Which join path, and does it count an order twice?'
- Self-contained, 4:17 (`ready-input`): Heard, 'Drop the words and test accounts from the end of this description' says to drop two things, the words and the test accounts. Only the struck-out text on the page shows that 'and test accounts' is a quotation. *Fix:* 'Delete this description's last three words, the ones on test accounts, and an assistant writing its own SQL from it reports eleven hundred ninety.'
- Self-contained, 7:37 (`r-connect`): The central box of the picture is 'MCP, Model Context Protocol', through which every path runs, and the voice never mentions it. A candidate asked exactly this question would be expected to say what it is. *Fix:* Add after the first sentence: 'Often that goes through MCP, the Model Context Protocol, a standard way to hand a language model tools and data.'
- Polish. Color, 2:24 (`sem-fail`): 'Error: no metric matches' is set in the green used for right answers. The point (a refusal is good) is made by the voice, but at first glance error and green contradict each other. *Fix:* Set the error in ink and color only the verdict: 'Cheaper than a wrong number in a board deck' in green.
- Polish. Layout, 7:14 (`review-dup`): 'net_revenue 440.00 already exists revenue 1190.00': the red words between the two chips can belong to either, and red makes them look like the assistant's. In the checklist, Duplication is the only row without the red cross, although this beat finds the fault. *Fix:* Put 'already exists' in green under the governed chip (instead of 'governed') and give Duplication its cross.

## Backend Engineer


### BackendEngineer-0-Interview (`be-interview`)

- Polish. Layout, 1:38 (`ai-ask-practice`): The highlighted line "Ask the recruiter, for every round" sits between the two leaves "AI allowed" and "AI banned", on their line, so it reads as a third kind of round; the sub-label "Practice driving … Part 9" runs right under it. *Fix:* Move the highlighted line above the split, beside "Coding round", or onto a line of its own below both leaves.

### BackendEngineer-1-SystemDesign (`be-system-design`)

- Fact, 6:15 (`q4-goal`): q4 says "This diagram has three" single points of failure and the page ends on "No single point of failure ✓", but the shared counter that hands out ID blocks in question three is a fourth. It has silently left the diagram, and a candidate who repeats the count will be asked about it. *Fix:* Put the counter back in the diagram and add to q4: "The counter is a fourth, but a slow one: with a block in hand, a server can work for hours without it."
- Layout, 8:41 (`next-10x`): The closing picture of "a first design" is a small thumbnail of eight boxes, only "edge" labelled, on a page that is mostly empty. The one moment a viewer could take in the finished design shows nothing readable. *Fix:* Draw the design at two to three times the size with its labels (load balancers, app servers, cache, store, replica, counter).
- Polish. Self-contained, 2:40 (`q2-cache`): "so the hot set fits in one machine's memory": "hot set" is used without a gloss, on screen or in the voice, and it is the step the cache argument rests on. *Fix:* "Even a whole day of new links is five gigabytes, so the links people open most, the hot set, fit in one machine's memory."
- Polish. Type, 3:18 (`q2-tail`): The label on the tail of the latency chart, "one request in a hundred, or slower", is garbled. The bars from 100 ms up are also drawn 100 times taller; only a small label says so and the voice never does. *Fix:* Label: "one request in a hundred is this slow". Put "drawn 100× taller" right on the enlarged bars, in the ink of the other labels.
- Polish. Fact, 4:04 (`q3-key`): The alphabet is printed "a–z · A–Z · 0–9", but the worked example 9,876,543,210 → aMoY42 is only right with the digits first; in the printed order it is kWy8ec (computed). A viewer who checks it by hand gets a different key. *Fix:* Print "0–9 · a–z · A–Z".
- Polish. Fact, 4:17 (`q3-hash`): On screen: "and the same long URL always gets the same key". The same page says a taken key gets a salt and a new hash, so the key then depends on what was stored before it. *Fix:* "and the same long URL usually gets the same key", or drop the line.
- Polish. Arrow, 5:57 (`q4-fix`): The red rings are drawn over the arrowheads that reach the cache and the key-value store, so the tips look cut off. *Fix:* End each arrow outside its ring.
- Polish. Arrow, 6:15 (`q4-goal`): The arrow from store to replica is labelled only "failover", while app server B's arrow goes straight to the replica, so the replica looks like a second live store. *Fix:* Label the store-replica arrow "copies, takes over" and send both app servers' arrows to the store.
- Polish. Self-contained, 7:04 (`q4-how`): "retry with backoff and jitter, under a small budget" packs three terms with no gloss; the simulation before it shows the storm, not what a retry budget is. *Fix:* "So retry with backoff and jitter, waiting longer each time by a random amount, and cap how many retries are allowed."

### BackendEngineer-2-Scaling (`be-scaling`)

- Polish. Type, 1:25 (`q1-db`): The label "9× at 90%" lies on a gridline and across the edge of the green zone. *Fix:* Move it into the clear area left of the curve.
- Polish. Arrow, 2:54 (`q3-props`): A blue arrow leaves "app" to the left, with no label and nothing at its tip. *Fix:* Name it: the answer going back to the user.
- Polish. Self-contained, 7:01 (`q7-ours`): "if each server draws from its own block of IDs" refers to a scheme explained only in Part 1; here it arrives as known. *Fix:* "New keys can be minted on both sides, if each server holds its own block of IDs, handed out in advance."
- Polish. Layout, 11:42 (`next-api`): The closing page has no title: the top 200 px or so are empty and the diagram sits low, so it looks as if something failed to appear. *Fix:* Move the diagram up, or give the page the title "The design, at ten times the traffic".

### BackendEngineer-3-ApiDesign (`be-api-design`)

- Polish. Arrow, 0:23 (`hook-blog`): The page says every arrow between two boxes is an API, and right under it draws an arrow from "articles" to "comments", which is a relation between resources, not an API. *Fix:* Draw that link as a plain line labelled "has many".
- Polish. Arrow, 1:03 (`rest-why`): The GET, PATCH, PUT and DELETE arrows stop well short of /articles/42. *Fix:* Run each arrow up to the path it acts on.
- Polish. Self-contained, 7:33 (`limit`): "Part two, on scaling, covers how it counts" sends a viewer who opened this chapter alone elsewhere, though the sentence before it already gives the answer they need (a token bucket). *Fix:* Drop the sentence.
- Polish. Type, 9:21 (`styles-mix`): The strip of binary between orders and search, "1000101 001…", is cut off by the edge of the box, so it looks clipped by mistake. *Fix:* End the strip before the box, on a whole byte.

### BackendEngineer-4-Databases (`be-databases`)

- Type, 7:32 (`anomalies`): "Drawn: it needs two sessions at once", at the right of the anomaly pages and again on the deadlock pages, is a note from the makers. A viewer cannot tell what "drawn" is opposed to, and reads it as a condition of the anomaly. *Fix:* Remove it, or write "An illustration, not a recorded run".
- Arrow, 12:10 (`next`): Five request arrows converge into one lump of arrowheads and stop short of the database cylinder. The page is scattered too: checklist left, arrows in the middle, chipmunk right, and the sentence they illustrate alone at the bottom left. *Fix:* Spread the arrow ends down the side of the cylinder and let them touch it; put the sentence directly above or below the drawing.
- Polish. Type, 0:30 (`plan`): The list of tables shows "orders 1,000,000 rows" and, among the small tables, "orders 24", so one table seems to have two sizes. The "+1" badge is squeezed over boxes 1 and 2. *Fix:* Give the small one its purpose ("orders, small copy: 24") and move the badge clear of the boxes.
- Polish. Layout, 8:35 (`anomalies-abort`): The "retry" label and its arc are pressed right under the title. *Fix:* Lower the drawing by about 40 px, or draw the arc below the lanes.

### BackendEngineer-5-Concurrency (`be-concurrency`)

- Layout, 5:27 (`prevent-order`): The heading "Threads, each waiting forever for what another holds" stays above every fix in question six (one global order, a timeout, one lock, one owner thread), so each cure is captioned as the disease. *Fix:* On "prevent", change it to "The same two threads, fixed", or fade it out.
- Art, 8:02 (`block-fix`): The proof that the loop keeps running, "req 1 … req 6" turning green, reaches only about 5% opacity before the page fades (checked at 482.7 and 482.95 s). The line above "the loop" looks empty, so the fix is never seen to work. *Fix:* Cue the green requests earlier in the beat, on "thread or process pool".
- Self-contained, 10:21 (`r-starve`): "Fair locks help, and so does not handing out shared resources by priority" is a garden path by ear: it is first heard as "so does not". *Fix:* "Fair locks help. So does serving requests in arrival order instead of by priority."
- Color, 10:48 (`r-promise`): "future: the value" is green on the yellow ticket, the least readable pair in the video, on the words that carry the answer. *Fix:* Set it in the dark ink.
- Fact, 10:52 (`next`): "All of this was about code running at the same time" (on screen too: "at the same time") undoes question one, whose whole point is that concurrency is work overlapping, not running at the same instant. Async on one thread was a third of the chapter. *Fix:* "All of this was about work that overlaps in time." Change the words on screen to match.
- Polish. Type, 1:52 (`proc-iso`): In processes 1 and 3 the label "runs on" reads as a sentence cut off ("runs on … what?"). "CPython" is also first used here and only glossed in question four. *Fix:* "still running". Say "In CPython, the standard Python interpreter, …" here and drop the gloss later.
- Polish. Self-contained, 5:04 (`dead-break`): "2 of the 6 possible schedules end this way", and "0 of 2 schedules deadlock" at prevent-order, are never spoken or derived. A viewer cannot tell what counts as a schedule or why six became two. *Fix:* Remove both lines; the diagrams make the point.
- Polish. Arrow, 9:09 (`r-lock`): The loop arrow for the reentrant lock ends in empty space above the padlock instead of on it. *Fix:* Bring the arrowhead down to the shackle.

### BackendEngineer-6-ObjectDesign (`be-object-design`)

- Layout, 6:19 (`strat-one`): The voice now says that with one rule the interface is just indirection, but "✓ not edited" and "open-closed" from the beat before stay on, beside a large, mostly empty dashed box: the picture still praises the interface. *Fix:* Fade both labels and shrink the interface box to its one rule, or swap it for a box "a plain function".
- Polish. Layout, 3:15 (`lsp-hand`): The rectangle and square float low on the right, aligned with none of the three steps they illustrate, and the bottom third is empty. *Fix:* Line the shapes up with the first and third step.
- Polish. Type, 6:01 (`strat-ship`): The Shipment box says "asks its card for the cost". Nothing on the page or in the voice is called a card; the term is strategy. *Fix:* "asks its strategy for the cost".
- Polish. Color, 7:14 (`obs-fail`): "loyalty never hears", yet the Loyalty points box stays green like the listeners that did their job. *Fix:* Grey the box when the voice says "loyalty never hears".

### BackendEngineer-7-CodeReview (`be-code-review`)

- Fact, 2:59 (`debug-repro`): On screen: "With ends 0 to 4, no single interval fails; 35 of 225 pairs do". The voice never mentions it and "fails" is undefined. I recomputed it: 35 is only the pairs that return an interval ending before it starts. Measured against the video's own final fix, 155 of the 225 pairs come back wrong. *Fix:* Remove the line. If the count should stay: "Of 225 pairs with ends from 0 to 4, 35 return an interval that ends before it starts".
- Polish. Self-contained, 2:01 (`bugs-past`): "Three of them are in our diff" counts kinds of bug (boundaries, assumptions, tests). Later "there are two more" and "caught all three" count bugs in the code. The two threes are different sets, and a viewer keeping score mixes them up. *Fix:* "Three of these seven kinds are in our diff." And in review-back: "would have caught all three bugs".

### BackendEngineer-8-Algorithms (`be-algorithms`)

- Polish. Type, 1:07 (`big-next`): "Counted; the rest worked out", floating right of the 1,000 row, is a note on how the table was made, and it is unclear which rows it covers. *Fix:* Remove it.
- Polish. Self-contained, 1:53 (`hash-worst`): "nearly six hundred thousand key comparisons" for a thousand keys is more than the 499,500 pairs the previous page gives for 1,000, so a careful viewer thinks one is wrong. Both are right: a Python set looks at some keys twice while probing (my run: 605,201). *Fix:* "Give a thousand keys the same hash, and each insert walks past the keys already in, some of them twice: nearly six hundred thousand comparisons to fill a Python set."
- Polish. Layout, 2:13 (`hash-when`): The right column runs past the page's right margin: "(a weak hash, or keys picked to collide)" and "each new key can hit" end about 40 px (of 1280) from the edge, where other pages stop near 80. With the heap page (heap-build), it is the fullest page of the chapter. *Fix:* Break the bracket onto its own line, or drop it, since the voice says it.
- Polish. Self-contained, 5:06 (`bfs-deque`): "two hundred seventy-five billion moves here": the last thing named was the long chain, where the queue holds one node and nothing shifts. The number belongs to the million-node tree, as only the red label says. *Fix:* "two hundred seventy-five billion moves on that full tree".
- Polish. Type, 6:00 (`heap-build`): Two lines the voice never explains crowd an already full page: "Counted: push 19, pop 20 compares" and "heapify makes at most 999,993 swaps, under n", next to the 1,499,986 comparisons it does talk about. *Fix:* Remove both. The two bars already show that building is linear.
- Polish. Self-contained, 6:20 (`dijk-run`): The voice goes straight to "C costs four directly but three through B" without saying where the path starts. A never gets named as the source. *Fix:* "Start at A. C costs four directly, but three through B."
- Polish. Arrow, 12:15 (`r-kahn`): The edges 1 → 2 and 2 → 1 are drawn on one line, with a grey head at one end and a red one at the other. The cycle the answer is about looks like a single two-headed arrow. *Fix:* Draw two parallel or gently bowed arrows.

### BackendEngineer-9-AiRound (`be-ai-round`)

- Self-contained, 4:14 (`design-path`): "the reply is validated, and the app streams it back", then "stream tokens … so the user sees the first token instead of waiting for the last", then "validate every response against a schema". A whole reply cannot be schema-checked before its first token is shown, and the diagram puts validation in front of the stream. A good interviewer asks exactly this. *Fix:* Add to design-shape: "That means waiting for the whole reply, so stream text a person reads, and validate first when code reads it."
- Arrow, 5:18 (`design-quality`): The finished diagram has dead ends: the cache has a "miss" arrow but no way back for a hit, and nothing takes jobs off the queue. The cache as drawn never answers anyone. *Fix:* Add a "hit" arrow from the response cache back to the app server, and one from the queue to the provider.
- Polish. Fact, 2:26 (`hour-past`): "That's fifty to fifty-five minutes, and building is only half of it": 30 of 50 to 55 is 55 to 60%. The picture is right: "30 of 60: half". *Fix:* "That's fifty to fifty-five minutes, and building is only half the hour."
- Polish. Type, 5:49 (`design-herd`): Two footnotes the viewer cannot use: "a simulation (Python's random.Random, seed 1); no provider is called" and "The next two waves, after 2 and 4 s: busiest tenths 60 and 35". "Seeded" in the voice and the heading is production talk as well. *Fix:* Keep "Requests per tenth of a second, simulated". Say "Model it with a small simulation".

## Machine Learning Engineer


### MachineLearningEngineer-0-Interview (`mle-interview`)

- Polish. Self-contained, 2:04 (`llm-ask`): On screen: 'AI-on coding rounds at some companies'. 'AI-on' is jargon; only the voice says what it means. *Fix:* Write 'Some coding rounds allow an AI assistant'.
- Polish. Self-contained, 2:50 (`next`): The title 'Decisions, and how you'd know.' does not say what the page shows (the parts and their questions); a newcomer cannot finish the sentence: know what? *Fix:* Retitle it for the chart, e.g. 'What the series covers'.

### MachineLearningEngineer-1-Generalization (`mle-generalization`)

- Self-contained, 3:19 (`reg-run`): The two sets of 20 bars have no axis, value or 'each bar is…' label, and the voice says ridge's useless ones 'shrink below a quarter' without saying a quarter of what. The small grey bars this is about are almost invisible. *Fix:* Caption 'Each bar: one feature's weight, absolute size', put a value on the tallest bar and a faint line at 0.25, and darken the grey bars. Say 'the useless ones shrink below a weight of a quarter'.
- Fact, 6:45 (`cv-groups`): Voice: 'Shuffled folds put every user on both sides', but in the drawn grid about 14 of the 60 columns have no validation dot and so are on one side only. The page also never says that a column is a user, what the red and green dashes mark, or that 97% and 50% are accuracies. *Fix:* Say 'Shuffled folds put most users on both sides', and add a caption: 'One column per user; dash = on both sides / on one side'. Write 'accuracy' by 97% and 50%.
- Polish. Color, 1:09 (`bias-dart`): The formula at the top sets bias in purple and variance in orange, but the brackets and words 'bias' and 'variance' on the right-hand chart are both the same olive-gold. *Fix:* Color the bias bracket and label purple and the variance ones orange.

### MachineLearningEngineer-2-Models (`mle-models`)

- Self-contained, 4:16 (`ce-run`): The red squared-error curve ends slightly above the green cross-entropy curve (about 87% against 85%) and nobody mentions it, so the chart seems to say squared error wins in the end. The green dotted line also runs through the '14% right' label. *Fix:* End the axis at about step 240, or add 'They end about level; the difference is two hundred wasted steps.' Move the '14% right' label off the line.
- Self-contained, 5:45 (`svm`): 'The boundary with the widest margin' is illustrated with a closed curved ring around one class, before the kernel trick has been mentioned; a newcomer cannot see a margin between two classes in it. The plot is also a small tile (about 295 px wide of 1280) with the right 40% of the page and the bottom empty, and one point lies outside the frame. *Fix:* Open with two separable clouds, a straight boundary and its margin, drawn larger; bring in the ring when the kernel is explained.
- Fact, 6:14 (`svm-time`): Voice: 'doubling the rows more than tripled the fit time'; the bars on the same page say x 4.3 and x 4.8. True but far off what is shown, so it sounds like an error. *Fix:* Say 'Timed once, doubling the rows more than quadrupled the fit time.'
- Polish. Self-contained, 0:10 (`hook`): The opening page never names the part: the red line says only 'Machine learning engineer interview questions' and the title is 'Eleven numbers, or every row.' The same holds for generalization, coding ('One user, 100,000 items, the ten closest.'), deep learning and llm-evals; the NLP, system design, MLOps and serving parts do add their topic ('… · Serving LLMs'). *Fix:* Add the topic to the red line in every part, e.g. '… · Classic models'.
- Polish. Layout, 5:29 (`knn-trade`): The label 'New point' is printed on top of the scatter dots, left of the dashed circle, and dots show through its letters. *Fix:* Move the label outside the frame with a short leader line, or give it a white background.
- Polish. Self-contained, 6:36 (`scale`): 'Age, 20 to 70 years, at the same scale: 0.3 px tall' talks about the drawing's pixels, which mean nothing to a viewer. *Fix:* Write 'thinner than a hair' or 'too thin to see'.
- Polish. Color, 10:44 (`r-kmeans`): The red rings around the wrongly assigned points cover the points themselves, so neither shape nor shade can be read there; the key 'Shape: true cluster, shade: k-means' is tiny grey type. *Fix:* Use a thin ring with a gap around the point, or recolor the wrong points, and set the key at the size of the other labels.

### MachineLearningEngineer-3-Coding (`mle-coding`)

- Polish. Self-contained, 1:55 (`q2-guard`): 'Sorted by NumPy: 0.2 0.5 0.9 nan' uses numbers that appear nowhere else on the page, where the items score 0.05, 0.61, 0.79, 0.95 and 0.99. The row also stays up after the guard has removed the nan. *Fix:* Use the page's own scores in the row, and fade it out when 'With the guard, it scores 0' arrives.
- Polish. Type, 8:33 (`r-metrics`): The line that carries the method, 'each count a mask, summed, no loop: TP = ((y_pred == 1) & (y_true == 1)).sum()', is the smallest and palest type on the page. *Fix:* Give the code its own line in ink at the size of the lines above, with 'each count: a mask, summed' as its label.

### MachineLearningEngineer-4-Statistics (`mle-statistics`)

- Fact, 1:46 (`q2-limit`): Voice: for a median or a p95 latency 'there's no such formula'. There is one: sample quantiles are also approximately normal for large samples, with a spread that depends on the density at the quantile (very sure). The screen is right: 'No simple formula'. *Fix:* Say 'For a median, or a ninety-fifth percentile latency, the formula isn't that simple.'
- Color, 6:06 (`q9-trade`): Alpha (false positives) and beta (false negatives) have the same red area and red label on the page whose point is trading one for the other. The alpha sliver is tiny, and beta's leader line crosses the axis. *Fix:* Give alpha another color (orange or purple), keep beta red, use the same two colors in the definitions at the right, and end beta's leader inside its area.
- Polish. Type, 1:46 (`q2-limit`): The question titles of this part (Question 1 at 0:38 through Question 12) carry yellow marker boxes over up to half of the title, often two in one line, and the box edge runs into the closing '?'. No other part does it, and it emphasizes nothing. *Fix:* Drop the marker from the titles, or mark only the one term being defined, with the box ending before the punctuation.
- Polish. Self-contained, 9:51 (`r-dist`): 'Their supports and moments say which likelihood fits' uses three unexplained terms at once as the takeaway of a quick answer. *Fix:* Say 'The values each one can take, and its mean and variance, tell you which one fits.'

### MachineLearningEngineer-5-DeepLearning (`mle-deep-learning`)

- Layout, 1:39 (`q3-sat`): In the table of sigmoid's slopes the five numbers are jammed together ('0.105 0.235 0.25 0.235 0.105') in uneven columns, and the inputs above them are not centered over them, so the slope of a given input has to be guessed. *Fix:* Use evenly spaced columns, or keep three: -2, 0 and 2.
- Layout, 2:53 (`q4-check`): The caption of the bars, 'Forward passes per gradient, counting multiply-adds', sits directly above the caption of the scatter below, '20 weights: by nudging, and by backprop'; the two read as one paragraph and belong to different charts. *Fix:* Move the first caption above its bars, or open a clear gap between the two charts.
- Self-contained, 6:37 (`q8-rms`): The gradients are 'a hundred times apart', yet SGD's steps are said to be 'a hundred and four times apart' (104x on screen). Plain SGD should give 100, and nothing explains the extra four, so it looks like a mistake. *Fix:* Say 'SGD's steps stay about a hundred times apart; Adam's come out nearly equal', and write 'about 100x' and 'about 1x', or note on screen that the gradients are noisy.
- Layout, 8:18 (`q9-l2`): Dropout, the dropout bug, L2 and early stopping all share this page: about eight small pieces, with L2 and early stopping squeezed into a strip at the bottom and a hole in the middle. *Fix:* Clear the dropout figures before L2 arrives and give L2 and early stopping the full width.
- Fact, 9:32 (`q11-cost`): 'Twenty-two million multiply-adds, cheap to store, not to compute' follows a dense layer of 150 million weights, which also costs 150 million multiply-adds. Without that number the viewer concludes the convolution costs more to run; it costs about a seventh (sure). *Fix:* Say 'twenty-two million multiply-adds: a seventh of the dense layer's, but from only four hundred and forty-eight weights.'
- Polish. Color, 8:41 (`q10-a`): The feature map's + and - cells share the same blues, and nothing says what the signs mean, so 'lights up on the vertical edges' can only be read from tiny symbols. *Fix:* Give negative cells a second color and add 'plus: ink to the right; minus: ink to the left'.
- Polish. Arrow, 11:29 (`q15-a`): In the LSTM the 'output' gate is connected to nothing but an arrow leaving the cell, so it seems to put out a value of its own. In the GRU beside it (11:43) the reset and update gates touch the line with no x or + sign. *Fix:* Branch from the cell-state line down through an x at the output gate to the outgoing arrow, and put operators on the GRU's line.

### MachineLearningEngineer-6-NlpAndLlms (`mle-nlp-llms`)

- Layout, 1:43 (`q1-cost`): Five blocks are on the page at once (Words, Characters, Subwords, the embedding table and the balance), nearly all in small type; the six 'unknown' pills run past the end of their column's rule. At 0:54 the same page is a filled left column with scissors floating alone in the empty middle. *Fix:* Reduce each finished column to its heading and one number when the next one starts, drop the scissors, and use the freed space for larger type.
- Self-contained, 5:19 (`q7-tf`): Question 7 asks why transformers replaced RNNs, but the voice only praises transformers; what was wrong with RNNs ('One step at a time: slow to train', 'Forgetful over distance: gradients vanish') is only in small red text, and RNN is never spelled out. *Fix:* Start the answer with 'An RNN, a recurrent network, reads one token at a time, so it trains slowly and forgets over distance.'
- Self-contained, 7:38 (`lora-in`): The caption 'Each block's width: what the stage costs, not to scale' contradicts itself: if width is cost, it is a scale. As drawn, instruction tuning and RLHF cost more than twice what fine-tuning does, which nobody says. *Fix:* Draw the three later stages at one small width and write 'Pretraining costs by far the most; widths are not to scale'.
- Polish. Layout, 4:33 (`q6-a`): The word 'residual' touches the dashed border of the transformer block, in the only spot where the label is needed. *Fix:* Widen the dashed frame by about 20 px or set the label left of the residual line.
- Polish. Arrow, 7:09 (`q10-a`): All six arrows of the causal row end in a tight comb of arrowheads over the last '?' box, about 8 px apart, so single arrows cannot be followed. *Fix:* Join the six lines into one trunk with a single arrowhead at the '?' box; do the same on each side of the masked row.
- Polish. Self-contained, 8:26 (`q12-serve`): The two thin LoRA matrices disappear at the merge, but '0.39% of the numbers' stays under the frozen 4,096 x 4,096 square, where it now seems to describe the square. *Fix:* Fade that line together with the thin matrices, or write 'adapter: 0.39% of the numbers'.

### MachineLearningEngineer-7-SystemDesign (`mle-system-design`)

- Polish. Layout, 2:18 (`q2-silent`): By the end the left half holds five loose pieces at uneven gaps: the two boxes, the leftover 'Different code data timing' row, a log window, 'Offline report' and the green line at the bottom. The right half is an orderly chart. *Fix:* Clear the 'Different…' row when the log arrives and set the log, the report line and the fix as one block.
- Polish. Color, 3:15 (`q3-time`): The wrong lookup, 'Today's value: the future', and its line fade to a very pale pink, so the mistake this page warns about is the hardest thing on it to read. *Fix:* Keep the label and arrow in full red, and fade the online store, which is no longer needed.
- Polish. Layout, 5:54 (`q7-qat`): The axis label '0%' sits right on top of the 'post-training' pill, so the two notes on quantization look like part of the accuracy chart. *Fix:* Move the two notes down about 30 px, or clear the digits below the bit bars and put them there.
- Polish. Layout, 8:29 (`q10-why`): The '10,000,000 items' bar runs off the right edge of the page with no sign that it goes on. Against the 2 px mark for 500 candidates it shows a ratio of about 600, not the 20,000 stated. *Fix:* End the bar inside the margin with a break mark and 'about 30 more pages like this', or drop the bar and keep the two numbers.
- Polish. Self-contained, 8:46 (`q10-cold`): 'Collaborative filtering has nothing to embed' brings in collaborative filtering without a definition, although the whole cold-start answer depends on it. *Fix:* Say 'so collaborative filtering, which learns from who clicked what, has nothing to embed.'

### MachineLearningEngineer-8-Mlops (`mle-mlops`)

- Arrow, 2:57 (`q4-gate`): Voice: 'Code, data or a schedule can trigger it', the pipeline. The three arrows point at 'Train', the third box, so a trigger seems to skip 'Validate data' and 'Test transforms', the checks this answer is about. *Fix:* Point the three trigger arrows at the first box, 'Validate data'.
- Color, 9:43 (`r-bluegreen`): The page explains blue and green environments with two identical black-outlined boxes, and the blue arrow (live traffic) ends in the box named Green. The one place where the colors should mean something, they contradict the names. *Fix:* Outline the Blue box in blue and the Green box in green, and draw the traffic arrow in ink.
- Polish. Self-contained, 2:40 (`q4`): 'Promotes it in the registry' is said at 2:40, but what a model registry is comes only in the quick round at 9:09. *Fix:* Say 'promotes it in the model registry, the catalog of trained versions'.
- Polish. Layout, 3:17 (`q4-slice`): The caption 'Simulation: retrained on last month, 11 of its 4,000 rows from the group' ends beside the third line of the gate's note, 'or the build fails', in the same grey and size and almost on one line; they read as one sentence. *Fix:* Move the simulation block down about 40 px or drop the third line of the note when the simulation starts.
- Polish. Color, 4:31 (`q7-defs`): In the data-drift plot 'y = 0' and 'before the shift' are two greys that are hard to tell apart in the key, and no y = 0 point is visible in the plot after the shift, so the key sends the viewer looking for something that is not there. *Fix:* Draw the old positions as hollow rings and leave 'y = 0' out of the left-hand key.
- Polish. Self-contained, 5:29 (`q7-respond`): 'Track accuracy and calibration over time, against stable cohorts where you can': neither calibration nor a stable cohort is explained, and this is the core of the answer on detecting concept drift. *Fix:* Say 'track accuracy, and whether the predicted probabilities still match the outcomes, on a group of customers that hasn't changed.'
- Polish. Layout, 6:10 (`q9-conv`): The stable / needs action scale stops at 0.4, but 'A large shift, PSI 1.4' stands directly above it and has no place on the scale. *Fix:* Add an axis break and a dot at 1.4, plus one at 0.01, so the two examples sit on the scale.
- Polish. Arrow, 7:39 (`q11-canary`): The new model's arrow ends under "Returned to users", although its answers are only logged. *Fix:* End it on the log.

### MachineLearningEngineer-9-ServingLlms (`mle-serving-llms`)

- Color, 1:40 (`q1-follow`): The key says dark blue is 'all weights', but the eight stripes in the prefill box and the upper mark in each decode strip, which are tokens, are the same dark blue; nothing on the page says what those are. *Fix:* Give tokens another color (yellow or green), add 'token' to the key, and label the prefill stripes 'prompt tokens'.
- Self-contained, 2:59 (`q2-long`): The whiteboard step mixes units: '500 GB free, 40 GiB each', answer 11. Dividing what is on screen gives 12. At 3:15 the same happens with '20 GiB each', answer 23, where the division gives 25. Only the 8K case at 2:48 shows the conversion ('2.5 GiB = 2.68 GB'). *Fix:* Show the conversion every time: '40 GiB = 42.9 GB each' and '20 GiB = 21.5 GB each'.
- Self-contained, 5:08 (`q3-latency`): The bar at the top is still titled 'One request's cache, reserved up front: 8,192 tokens' with '2,000 used' below, but it now holds four requests ('Room for three more requests'). Title and picture say opposite things until the end of the question. *Fix:* When the three blocks slide in, change the title to 'The same 8,192 tokens, now four requests' and drop '2,000 used'.
- Polish. Type, 1:40 (`q1-follow`): 'Wait to fill a bigger batch' is red and struck through with a slanted line of the same red that cuts through the letters and leaves the end of the phrase almost bare. *Fix:* Set the phrase in ink with a level red strike, and keep only 'only adds delay' in red.
- Polish. Self-contained, 6:02 (`q4-risk`): 'Before it shows in average perplexity': perplexity is not explained in this chapter, and it is the reason given for not trusting the generic number. *Fix:* Say 'before it shows in average perplexity, the usual score for next-token prediction'.

### MachineLearningEngineer-10-LlmEvals (`mle-llm-evals`)

- Fact, 0:33 (`q1`): Voice: 'In layers, from cheap to expensive', and the axis runs from cheap at 1 to expensive at 5. That puts 'Evals as CI' (4), an automated rerun, above 'Human review of a sample' (3), which costs more each time it is done (fairly sure). *Fix:* Say 'In layers, from offline to online', and label the axis 'offline' and 'online'; or swap layers 3 and 4.
- Layout, 1:26 (`q1-ci`): The row reads 'prompt change (check), model change (cross), retrieval change (check), blocked'. The red 'blocked' stands beside the retrieval change, which passed, two items away from the model change it belongs to. *Fix:* Put 'blocked' directly after or below the crossed-out model change.
- Polish. Self-contained, 0:12 (`hook`): 'It's fast now, and cheap' leans on the chapter before this one (serving); watched alone, 'now' refers to nothing. *Fix:* Say 'Suppose it's already fast, and cheap. Is it any good?'
- Polish. Arrow, 5:48 (`q4-loop`): 'done' floats in the middle of the loop with no arrow, so the way out of the loop, which is what the sentence is about, is not drawn. *Fix:* Draw an exit arrow from 'Model' to 'done, answer the user', outside the loop.

## Statistics


### Stats-1-ThinkingStatistically (`thinking-statistically`)

- Fact, 5:08 (`double`): "One test catches it. Would doubling the value mean anything?", with the screen verdict "No. That's nonsense, so it's a label." The test is wrong as a general rule: a temperature in °C, a year or a date fails it (twice 20 °C is not twice as hot), yet all are quantities and average fine. A learner who applies it will call them labels. Sure. *Fix:* Test the gap instead. Say: "One test catches it. Does the gap between two values mean anything? Between two prices, it's money. Between two zip codes... it's nonsense." Screen: heading "The gap test", then "42.50 - 19.99 = 22.51 Yes. Money." and "94105 - 10001 = 84104 No. So it's a label."
- Polish. Self-contained, 3:18 (`variable`): "That makes a statistic a random variable" uses the term about 20 minutes before chapter 3 explains it; here nothing says what one is. *Fix:* Say: "That makes a statistic a random variable: a number that chance decides, with a center and a spread of its own."

### Stats-2-DescribingData (`describing-data`)

- Self-contained, 1:02 (`orders`): The histogram ("Here are five hundred customer orders") is never introduced: nobody says what a bar or its height is. "Bin" then arrives at 6:59 ("A histogram's bin width is a knob") without a meaning either. *Fix:* Add at 1:02: "Each bar counts the orders in one small price range, called a bin."
- Self-contained, 3:39-4:04 (`incomes`): "Nine fall between thirty-eight and a hundred and twenty. The tenth is nine thousand." Neither the voice nor Fig. 6 ("Ten incomes", "median 50.5", "IQR 14.0") gives a unit, so the viewer hears incomes of 38 dollars and one of 9,000. *Fix:* Caption "Ten incomes, in thousands of dollars"; say "Nine fall between thirty-eight and a hundred and twenty thousand. The tenth is nine million." Same caption fix on Fig. 10 (5:43).
- Self-contained, 4:56 (`tails`): "Draw twenty thousand values from a normal distribution": the normal distribution is explained only in chapter 4, and it is the baseline the whole heavy-tail comparison rests on. *Fix:* Say: "Draw twenty thousand values from a normal distribution, the classic bell curve, and just one lands beyond four standard deviations."
- Self-contained, 5:43 (`flag`): "The box-plot fences flag six points. The z-score rule flags just two." Box plots have not been shown yet (they come at 7:33), and even there the box is never explained: "a box only knows its quartiles". The rules themselves follow a beat later, but not what a box plot is. *Fix:* At 5:43: "One common rule flags six points. Another flags just two." At 5:53: "The first sets fences one and a half times the IQR past the quartiles. The second, the z-score rule, flags..." At 7:33: "To compare groups, box plots: a box around the middle half, with a line at the median. But it can't show a second peak."
- Polish. Layout, 5:01 (`heavy`): Fig. 9: the row label "Heavy-tailed" runs right up against the yellow "beyond 4 SD" band, last letter on its edge. *Fix:* Start the band and axis about 20 px further right.
- Polish. Self-contained, 6:24 (`dino`): "They share their means, their standard deviations and their correlation": correlation is explained only in chapter 7 (also used at Stats-6 4:35). *Fix:* Say: "...and their correlation, how closely x and y move together, to within a hundredth."

### Stats-3-Probability (`probability`)

- Self-contained, 1:39 (`table`): "split by plan, and by whether they churned this quarter": churn is product jargon, never defined, and the whole scene (and the chi-square scene in chapter 7) is about it. *Fix:* Say: "...and by whether they churned, that is, cancelled, this quarter."
- Layout, 4:22 (`neglect`): The page holds five things at once: 99% / 9%, three lines of formula, "10 to 1", the Fig. 5 bars and a sentence. The blue and yellow highlighter bands run through the middle of "P(sick)" and the formula terms, so they look like strikethroughs, and the long red arrow from 99% to 9% has no label. *Fix:* Put the bands behind the full height of the text, drop either the arithmetic line or the bars, and label the arrow "flip the question".
- Art, 5:04 (`host`): The door the host opens (door 3) is empty with only the word "goat" on it, while a separate small picture of a door with a goat floats at the right (about x 1000, y 300 of 1280x720) and reads as a fourth door in a three-door game. *Fix:* Put the goat inside door 3 and drop the small picture.
- Polish. Color, 7:22 (`million`): The expected profit "$35" is green, but the simulated profit that confirms it, "$35.05", is red, the color of the payout and of the buyer's loss on the same page. *Fix:* Make $35.05 green.

### Stats-4-Distributions (`distributions`)

- Self-contained, 3:53 (`quantile`): "Say response times average two hundred milliseconds" and out comes 599 ms. The average alone does not give that; it needs the exponential shape, which only the small label "expon(scale=200)" mentions. "Exponential" was last named two scenes earlier. *Fix:* Say: "Say response times are exponential, averaging two hundred milliseconds, and you want..."
- Fact, 5:41 (`position`): "But a z of two isn't a two percent chance." The very next number, 97.7% below, leaves 2.3% above: a score higher than that IS about a two percent chance. The example contradicts the point it makes. *Fix:* Say: "But a z isn't a probability. It's a position. Look up the area to its left..." and change the struck-out label from "a 2% chance" to "a chance".
- Fact, 6:38 (`use`): "Now the model answers questions the raw data can't, like a ninety-fifth percentile." 500 measurements give a 95th percentile directly: sort them and take the 475th (chapter 2 did this with the ECDF). *Fix:* Say: "Now two numbers stand in for all five hundred, and they answer questions on their own, like a ninety-fifth percentile of eighty-one point four."
- Polish. Self-contained, 4:13 (`cutoff`): binom(...), poisson(3), expon(scale=200), cdf, ppf and .ppf(0.95) appear as code on many pages, but no chapter says they come from SciPy. A beginner cannot tell where to type them. *Fix:* Write the first one in full, "scipy.stats.binom(200, 0.03)", and say once: "In code, SciPy has every one of these shapes built in."

### Stats-5-Sampling (`sampling`)

- Layout, 0:21-0:38 (`sampling-bias/high`): The "Fig. 1" caption sits above the headline and the headline inside the figure, unlike every other page. The dotted zoom lines from Fig. 1 to Fig. 2 are broken: short stubs under the axis, a gap of about 65 px, then diagonals that start from nothing. *Fix:* Headline first, caption under it, and draw each zoom line in one piece from the bracket to the corners of Fig. 2.
- Fact, 2:19 (`sampling-bias/variance`): Fig. 6 labels the spread "Variance ± 0.68, one standard deviation" (later "± 0.16"). A standard deviation is not a variance; chapter 2 has just taught that the variance is its square. *Fix:* Label it "Scatter ± 0.68, one standard deviation" and say: "Variance is about scatter, from one sample to the next."
- Self-contained, 10:50 (`standard-error/times`): "A hundred and twenty conversion times average eight point two seconds": nobody says what a conversion time is. "Convert" stays unexplained in Stats-6 (3:04) and Stats-7 (0:16) too. *Fix:* Say and caption "120 checkout times, in seconds". At Stats-6 3:04, on its first use: "convert, that is, buy".
- Polish. Type, 9:42 (`standard-error/numbers`): "one average, 40.63" in red is printed on top of the cloud of blue dots and is hard to read. *Fix:* Move it above the cloud with a short line to the red dot.

### Stats-6-Estimation (`estimation`)

- **Severe.** Self-contained, 0:27-0:38 (`margin`): "Multiply it by a critical value, two point oh one": the word and the number come with no meaning, in the first formula of the chapter. Eleven seconds later, "Why not the usual one point nine six?", but no earlier chapter ever mentions 1.96 (they say "two"). *Fix:* At 0:27: "How many standard errors cover ninety-five percent? Here, two point oh one: the critical value. Multiply, and you get the margin of error..." At 0:38: "On a normal curve it would be one point nine six. Why more here?"
- Fact, 2:09 (`safer`): "And a wider interval isn't safer. It's just less precise.", shown with a 99.99% interval beside the 95% one. A 99.99% interval does miss the truth less often, so in the plain sense it is safer; ten seconds later the chapter itself says "More confidence costs precision". *Fix:* Say: "And a wider interval isn't simply better. It misses less often... but it tells you less." Strike out "Wider is better" and write "It misses less, and says less."
- Self-contained, 3:43 (`test`): "the difference is significant at the five percent level" and "a test at the five percent level rejects..." come a chapter before tests, significance or rejecting are explained. *Fix:* Say: "If it leaves out zero, luck alone is a poor explanation. That's what people mean by significant, and it's where the next chapter starts." Cut the "pair" beat or shorten it to "Ninety-five here, five there: the two always agree."
- Polish. Self-contained, 1:49 (`fixed`): "the true mean, μ = $48: fixed" appears on the page as if known, right after the lesson that you never see it. Nothing says it is supposed. *Fix:* Label it "suppose the true mean is $48".
- Polish. Self-contained, 4:01-4:07 (`eight`): Fig. 6 has no unit on its axis (-4 to 20), so "includes eight: can't rule out a big one" cannot be judged. *Fix:* Caption "...two groups' means, in dollars" and put $ on the ticks.

### Stats-7-TestingHypotheses (`testing-hypotheses`)

- Self-contained, 6:44 (`designs`): The chapter teaches t-tests, ANOVA, chi-square and correlation without naming one assumption. A learner leaves with the recipes but not with when they break: dependent rows, tiny skewed samples, chi-square cells with almost nothing expected. *Fix:* Add after 6:44: "All of them assume the observations are independent, and that averages follow a bell, which takes a fair-sized sample."
- Self-contained, 9:15 (`welch`): "Welch's t-test sees nothing": a new name that no beat introduces; the viewer looks for what is different about it. *Fix:* Say: "Those outliers swell the noise, and the two-group t-test sees nothing." Keep "Welch's t-test" as the small label.
- Polish. Self-contained, 0:16 (`checkout`): The chapter opens on a real question, 11.4% against 10.1%: is it luck? It gives no sample size and never comes back to it. *Fix:* Give the counts and close the loop at 9:39, or say at 0:28 that the last chapter runs a test like this from start to finish.
- Polish. Layout, 8:24 (`related`): Fig. 18: "222 adds 1.1" in the Mobile row runs into the left edge of the next column's bar, so 1.1 reads as part of "Churned". *Fix:* Move the Churned column about 40 px right or shorten the bars a little.

### Stats-8-InterpretingResults (`interpreting-results`)

- **Severe.** Fact, 7:03 (`close`): "Of these traps, three share one flaw. The analysis was shaped by the data", with "Simpson's paradox" as the first of the three chips. Simpson's paradox has nothing to do with choosing the analysis after looking: it comes from a lurking variable spread unevenly over the groups, as this video says at 3:28. The cure given next (decide first, confirm on fresh data) would not touch it: fresh data shows the same reversal. Sure. *Fix:* Say: "Two of these traps share one flaw: cherry-picking and the sharpshooter. The analysis was shaped by the data, instead of decided in advance." Remove the Simpson chip. Next line: "The cure is the same for both..."
- Self-contained, 6:38 (`people`): Fig. 12, right panel: one dot per person, at heights of 30% to 80%, with no name on that axis. One person votes or does not, so a 57% turnout for a person makes no sense as shown. *Fix:* Name the axis on both panels "share of elections voted in" ("average" on the left), and say: "average income and turnout, the share of elections people vote in, correlate at..."
- Polish. Fact, 2:20 (`interval`): Fig. 5 draws the 95% interval as a bell of "plausible lifts" with "the middle 95%" shaded. That is the picture of "a 95% chance the true lift is in here", which chapter 6 struck out as Misreading 1. *Fix:* Draw it as a plain bar with ends at 0.3 and 2.1, as Stats-9 does in Fig. 4, and drop "the middle 95%".
- Polish. Layout, 3:32 (`ask`): Fig. 6: the thick orange line crosses out "700" in "600 of 700 men applied here". *Fix:* Move that label to the right of the blue dot, under "65%".
- Polish. Layout, 3:49 (`rises`): Fig. 7: the red "one hour" under the slope triangle is printed over four data points. *Fix:* Put it inside the triangle, or give it a white backing.

### Stats-9-StatisticsInPractice (`statistics-in-practice`)

- **Severe.** Fact, 1:49-2:02 (`once`): The page breaks the rule it teaches. All 244 bills were just explored, and "Does Friday tip more?" came from them. Now the same 244 are split into 171 and 73, and the Friday question is tested on the 73, "on bills that never shaped the hunch". They did shape it. The voice says "split before you explore", but the picture shows the split after. Sure. *Fix:* Say at 1:49: "Not from these bills. You've already seen them all. Next time, split before you explore: seventy percent to roam in... and thirty locked away." Caption the dots "the next 244 bills" and replace "Does Friday tip more?" by "a new lead".
- Self-contained, 3:55 (`result`): Three sample sizes for what looks like one story: 3,841 per arm planned (3:21), 8,000 planned in Fig. 3 (3:46), and then "a finished test, with six thousand users in each arm", with the same two buttons, right after "set the number, and look once". It looks as if the test ran past its plan. *Fix:* Say: "Here's a finished test. It planned for six thousand users in each arm, and stopped there."
- Self-contained, 4:27 (`four`): "Report all four together: the lift, its interval, the p-value, and an effect size." The lift already is the effect size (chapter 8 says so at 2:20). The fourth, "Cohen's h = 0.07 ... very small", is never spoken or explained, and "very small" sits next to "about a fifth more sales". *Fix:* Say: "Report all three together: the lift, its interval and the p-value. Never the p-value alone." Remove the Cohen's h block.
- Polish. Self-contained, 2:50 (`traits`): Fig. 2: "Health literacy" is an odd hidden trait for a checkout button (left from a medical example), and the dashed line at 0.1 has no label until 2:58. The pink band also starts inside the word "Health". *Fix:* Use "Patience", widen the band; show "0.1: the usual balance line" together with the line.
- Polish. Self-contained, 3:21 (`size`): "three thousand eight hundred per arm": "arm" is not explained; so far they were groups. *Fix:* Say "in each group".

## Database design


### DbDesign-1-WhyDesign (`db-why-design`)

- Self-contained, 0:33 (`legal`): "Postgres did exactly what it was told." The first mention of Postgres in a beginners' course, with no word on what it is. *Fix:* Say: "Postgres, the database this course uses, did exactly what it was told."
- Self-contained, 1:20 (`sql`): "SQL is just how you write the answers down. It isn't the design." A beginner has not been told what SQL is; the name is spelled out only in chapter 9, after eight chapters of SQL code. *Fix:* Say: "SQL, the language you give a database its orders in, is just how you write the answers down."
- Color, 1:20 (`sql`): The third column, "How SQL writes it down" (CREATE TABLE, PRIMARY KEY, REFERENCES, NOT NULL, UNIQUE, CHECK), is dimmed to pale lavender while the voice is talking about exactly that column. *Fix:* Keep the third column at full strength and dim the first two, or dim it only after the sentence.
- Self-contained, 2:36 (`building`): "That rule lives in the schema". Schema is never explained, and chapters 3, 6 and 8 lean on it ("your schema is a first guess", "a live schema"). *Fix:* Say: "That rule lives in the schema, the design as the database keeps it, so it doesn't guard one app's front door."
- Fact, 2:47 (`orbiter`): "Even a type is a rule" (title and voice) is not what the story shows. Both programs passed plain numbers of the same type; the units differed. The cure on the next beat is a column's NAME, impulse_n_s numeric, and a numeric column would have taken the wrong unit without a word. Sure. *Fix:* Say: "Even a column's name does work. In nineteen ninety-nine, NASA lost …" Title: "A name can carry the unit."
- Layout, 2:47 (`orbiter`): The figure is three small boxes in the left third; a 120 px satellite floats alone right of the middle; the right third and everything below 510 px are empty. This is the most memorable story of the chapter and has its weakest page. *Fix:* Set the two programs and the file across the page from left to right, and the orbiter large (300 px or more) at the end of the line.
- Polish. Type, 2:36 (`building`): The red strike runs through the whole of the refused INSERT lines, over the 0 and the 99 the argument is about, and the error text is about 14 px of 720. *Fix:* Strike with a small red ✗ at the start of each line instead; error text two sizes up.

### DbDesign-2-Entities (`db-entities`)

- Polish. Layout, 2:11 (`entity-or`): "One value per cell" and "an entity of its own" are two figures on one page: when Fig. 11 comes, the first is gone and the small customers box stands alone in the middle, with the title still "One value per cell." *Fix:* Keep Fig. 10 at the left at half strength and set Fig. 11 at the right, with a title of its own: "Details of its own? Its own table."

### DbDesign-3-Relationships (`db-relationships`)

- Self-contained, 3:05 (`joins`): "Each one is a join, so the diagram maps out the query." The word join appears here for the first time, over four lines of JOIN code, and is never explained; chapters 5 and 7 build on it ("a left join keeps Ada", "a join rebuilds it"). *Fix:* Say: "Each one is a join, which matches rows from two tables on that key, so the diagram maps out the query."

### DbDesign-4-Keys (`db-keys`)

- Self-contained, 1:57 (`email`): "It goes wrong quietly, too." Then Postgres refuses with a red ERROR box: that is as loud as it gets. The word contradicts the picture and the sentence after it. *Fix:* Say: "It goes wrong in smaller ways, too. Make email the key, …"
- Type, 3:16 (`setnull`): Fig. 11 puts three deletes side by side, each with tables, a DELETE and an error or a result, all at about 14 px of 720; the last DELETE runs to 50 px from the right edge. The smallest type of the course, on the page that compares three rules. *Fix:* Show one rule at a time across the full width, and end on a three-line summary: RESTRICT blocks, CASCADE deletes the children, SET NULL clears the pointer.
- Polish. Self-contained, 0:30 (`rules`): "unique, and never null": null is first explained two chapters later ("In a database, a missing value is null"). *Fix:* Say: "unique, and never null: never left empty."

### DbDesign-5-RelationshipPatterns (`db-relationship-patterns`)

- Self-contained, 3:40 (`alias`): "A left join keeps Ada, with no manager." What a left join does, and that an ordinary one would lose Ada, is only in a small caption ("An inner join would drop Ada"), itself with a new word. *Fix:* Say: "A left join, which keeps rows that match nothing, keeps Ada, with no manager." Caption: "A plain join would drop Ada".
- Polish. Self-contained, 2:45 (`split`): The keys are typed serial here (and in the products table of chapter 6), a word never explained; chapter 4 taught GENERATED ALWAYS AS IDENTITY for the same thing. *Fix:* Show the type as integer (or identity) in the ER boxes, or add "serial: numbers itself" once.

### DbDesign-6-Constraints (`db-constraints`)

- Self-contained, 1:24 (`money`): The voice says "as floats", "a float is approximate"; the table says double precision. A beginner has met neither word and cannot tell that they are the same. *Fix:* Label in the table: "float (double precision)". Say: "Add ten cents and twenty cents as floats, the usual way code stores decimals, then ask Postgres if that's thirty cents."
- Polish. Layout, 1:49 (`null`): Three small boxes in the middle of an otherwise empty page; from 400 px down there is nothing. The box that matters (null) is the only one without anything in it or the word null. *Fix:* Make the boxes twice as large, spread them over the width, and label the first "null: no value".
- Polish. Self-contained, 2:54 (`banana`): "Status has to be draft, active, or archived": ten beats ago status was an account's ("An account's status has a safe fallback"); now, without a word, it is a product's. *Fix:* Say: "A product's status has to be draft, active, or archived."

### DbDesign-7-Normalization (`db-normalization`)

- Self-contained, 3:21 (`kent`): "Somebody later added... so help me Codd." The joke needs Codd, who is introduced only two chapters later. A beginner hears a mistake for "God". *Fix:* Say: "Somebody later added, for Ted Codd, who invented this kind of database... so help me Codd."
- Polish. Self-contained, 3:52 (`stale`): The blue chips "INSERT 0 2" and "INSERT 0 1" are raw Postgres replies; they look like a number that matters (0? 2?) and nobody explains them. *Fix:* "2 rows added" and "1 row added", or leave them out.
- Polish. Self-contained, 4:05 (`prices`): "Northwind stores a price on each product": who or what Northwind is stands only in the caption. *Fix:* Say: "Northwind, Microsoft's practice store, keeps a price on each product, and another on every order line."

### DbDesign-8-DesigningSchemas (`db-designing-schemas`)

- Fact, 2:23 (`copy`): "Every fact in one place. Except this design copies one fact, on purpose", title "One fact, copied on purpose." Chapter 7 has just taught the reverse on the very same case: "some copies aren't copies", the catalog price and the price charged are two facts with the same name. The page's own numbers (10.00 and 12.00) show it too. Sure. *Fix:* Say: "Step seven, normalize: every fact in one place. Two prices look like a copy, but they're two facts." Title: "Two prices, two facts." In the beat without: "Without the price charged, forty-eight is all it could say."; label "Without the copy" becomes "Without it".
- Type, 4:24 (`scale`): The wide table is about 13 px of 720 and cut off at the left ("ordered_at" fades out). The caption counts "One email on 4 rows" and "4 columns called id", but by now no email column and only two of the id columns are on the page. *Fix:* Show the whole table once as a picture of its shape (blocks of color per source table), then zoom to the four rows with email and the id columns the caption counts.
- Polish. Arrow, 3:21 (`risky`): The arrows between the version boxes run 4 px below the middle of v1 to v5 and hit the middle only of "v6 and on", which is taller; their open heads touch or enter the boxes. *Fix:* Same height for all six boxes, arrows at their middle, ending 4 px before the box.

### DbDesign-9-RelationalHistory (`db-relational-history`)

- Fact, 1:30 (`systemr`): Fig. 3, "Could matching values be fast enough?", has two solid bars without axis or unit. Is longer faster or slower? The lengths are invented, but they look like a benchmark in which System R reaches 86% of IMS. *Fix:* Drop the bars and set "Follow a pointer" and "Match a value" as two short diagrams, or label them "Speed (a sketch, not a measurement)".
- Polish. Arrow, 0:42 (`broke`): The red ✗ sits on the left edge of box 127, half on the arrowhead and almost touching the 1; two beats earlier (walk) the red dot covers the arrowhead at 125 in the same way. *Fix:* Put the ✗ above the arrow between 103 and 127, and the dot inside the box or above it.
- Polish. Self-contained, 1:54 (`boyce`): "His name lives on in Boyce-Codd normal form": the course stopped at third normal form, so the name says nothing. *Fix:* Say: "His name lives on in Boyce-Codd normal form, a stricter third normal form."

## Large language models


### Llm-1-Tokens (`llm-tokens`)

- Self-contained, 4:19 (`azul`): Fig. 11 promises "Hello in four scripts" but shows no script but ours: only the romanized konnichiwa, namaste and azul. The numbers then look wrong: "5 characters × 3 bytes" beside a ten-letter word, "6 characters" beside a seven-letter one. The script is the whole point of the page. *Fix:* Set the real word large, with the romanization small under it: こんにちは (konnichiwa), नमस्ते (namaste), ⴰⵣⵓⵍ (azul).

### Llm-2-1-AttentionScore (`llm-attention-score`)

- Self-contained, 0:35 (`toy`): The whole hand calculation runs on query, key and value numbers that appear from nowhere, and in Fig. 10 the values (10, 0), (0, 10) and (1, 1). Only a small caption says "Example numbers". A newcomer will ask where a model gets them, and nothing answers. *Fix:* Add to `toy`: "The numbers are made up. A real model learns in training how to turn each token into its three."
- Polish. Fact, 0:12 (`ask`): "Attention gives the pronoun a weight on every token" contradicts the rule of the chapter before (itself and earlier tokens only). Certain. *Fix:* "Attention gives the pronoun a weight on every token so far, and trophy should win."
- Polish. Self-contained, 1:56 (`raise`): "Raise e to the power of each scaled score": e is never explained here, nor in Llm-3 `softmax`. *Fix:* "Raise e, a constant near two point seven, to the power of each scaled score."

### Llm-2-Meaning (`llm-meaning`)

- Fact, 4:59 (`square`): The chapter opens on "The trophy didn't fit in the suitcase because it was too big" and says the meaning of "it" comes from the words around it, with "big" and "small" highlighted. Here it says a token scores "every token before it, never a later one". "big" comes after "it", so by this rule "it" can never see the word that decides. Certain. *Fix:* Add one sentence to `square`: "In our sentence, big comes too late for it, so a later token has to put the two together."
- Self-contained, 5:47 (`params`): "That model has about seven billion parameters": the word is used for the first time in the course here and never explained. The numbers a model learns were called weights until now, so a newcomer does not know what is being counted in the bar below. *Fix:* "That model has about seven billion parameters, the numbers it learned in training. So where do they live?"
- Self-contained, 6:51 (`best`): The prompt followed through the model in Fig. 17 is "the cat sat on the mat", but the top guesses for the next token in Fig. 22 are cat, dog, bird and rock. They belong to "her new pet is a", a sentence the viewer first meets in the next chapter. *Fix:* Label the vector in Fig. 22 "after 'her new pet is a'", or use guesses that follow "the mat".
- Polish. Type, 4:51 (`heads`): The small attention grids in Fig. 15 have tiny rotated "from" and "to" labels and filled squares nobody explains, one beat before Fig. 16 explains how to read such a triangle. *Fix:* Drop the axis words from the small grids, or move the figure after the triangle.
- Polish. Self-contained, 5:19 (`path`): The word "transformer" is only in the small kicker and caption; the voice never says it in the whole course. A newcomer finishes a course on language models without hearing the name of the design. *Fix:* End the walk through the blocks with "This design is called a transformer."
- Polish. Self-contained, 5:29 (`block`): "then a feed-forward network works on each token alone" is all that is said about it, yet a few beats later it holds more than half of all the parameters. *Fix:* "then a feed-forward network, a small network of its own, works on each token alone"

### Llm-3-Generation (`llm-generation`)

- **Severe.** Fact, 5:05 (`square`): "Every token attends to every other token", and the title and Fig. 16 (a full square: 6 tokens, 36 pairs) say the same. Chapter 2 taught the opposite: only itself and earlier tokens, 10 tokens making 55 scores. A viewer who learned that is told it was wrong. Certain; the growth with the square still holds. *Fix:* "Every token scores itself and every token before it, so the work grows roughly with the square of the length." Draw Fig. 16 as triangles: 6 tokens 21 scores, 12 tokens 78.
- Self-contained, 3:58 (`window`): "the system prompt" is never explained anywhere in the course, though it is billed on every turn in Llm-4 and is a block of its own in Llm-4-1. *Fix:* "the system prompt, which is the app's standing instructions, the documents, the history, …"
- Self-contained, 4:34 (`costs`): "unless a cache steps in" comes a whole chapter before a cache is explained, and the page answers with "(Unit 4)", the numbering of the course website. *Fix:* "unless the provider kept its work from last time, which the next chapter gets to". Take "(Unit 4)" off the page.
- Polish. Layout, 7:06 (`effort`): Fig. 22: the label "the lowest that passes your tests" runs into the red dot on the slider, with "low" and "set on purpose" stacked right under it. *Fix:* Lift the label a line above the dot and drop "set on purpose"; the voice says it.

### Llm-4-Cost (`llm-cost`)

- Self-contained, 1:14 (`weights`): "Each pass moves every weight in the model … So while it writes, the hardware mostly waits." Moves them where, and waits for what? The step that explains why output costs more is missing. *Fix:* "Each pass has to fetch every weight from memory, whether it carries eleven tokens or one. So while it writes, the hardware mostly waits on memory."
- Self-contained, 3:30 (`ten-turns`): "ten turns cost thirteen cents" cannot be followed: the bill depends on a system prompt of 2,000 tokens, messages of 150 and replies of 400, and only the message size is on the page. *Fix:* Put it in the caption of Fig. 8: "2,000-token system prompt, 150-token messages, 400-token replies".
- Self-contained, 4:48 (`route-cost`): "about four thousand dollars a month on the large model, and about a hundred on the small one": the size of a request is not given. It works out to 600 tokens in and 15 out, while the table just before had ticket classification at 800 in and 20 out, so a viewer who checks gets another number. *Fix:* Use the 800 and 20 of the table, or write "600 tokens in, 15 out" in the caption of Fig. 12.
- Polish. Fact, 1:35 (`tenth`): "about a tenth of the work, so it sells for about a tenth of the price": the first half has no source and the next beat shows a twentieth. The price is a fact; the share of the work is not. Fairly sure. *Fix:* "That skips most of the work, so it sells for about a tenth of the price, and sometimes less."

### Llm-5-Benchmarks (`llm-benchmarks`)

- **Severe.** Fact, 4:27 (`close`): "if two still look close after thirty examples, they probably are. Pick on cost." Thirty examples cannot show that: a real gap of ten points is about one standard error there, and the video's own Fig. 12 has 80% against 78% still near a coin flip after many more. Certain. The next scene then prices a gap of three points as if it were known. *Fix:* "And if two still look close after thirty examples, thirty can't separate them. Add examples, or pick on cost."
- Self-contained, 3:29 (`transfer`): "still predict agentic coding, because they look like the job": agents never come up in the course, so the one benchmark that does transfer predicts something the viewer cannot name. *Fix:* "Tasks like SWE-bench still predict how well a model fixes code on its own, because they look like the job."
- Layout, 4:49 (`misses`): A code snippet sits in the top right corner at the height of the title, very small, never mentioned by the voice, above a dense table of ten rows. The most crowded page of the video. *Fix:* Delete the snippet, and give its space to the table: the seven misses larger, the rest in gray.
- Polish. Self-contained, 5:20 (`cost`): The four accuracies, 91 to 95%, come right after the advice to test on thirty examples. Thirty cannot tell them apart; it takes about a thousand each. *Fix:* "Say four tiers score ninety-one to ninety-five percent, measured on a few thousand examples, at a million requests a month."

## Natural language processing


### Nlp-2-1-LemmasAndTags (`nlp-lemmas-and-tags`)

- Polish. Self-contained, 2:01 (`tags`): "a Penn Treebank tag" is used without saying what it is. The explanation comes in the next chapter (Nlp-3 `penn`). *Fix:* "It gives each word a short code, called a Penn Treebank tag: …"

### Nlp-2-CleaningText (`nlp-cleaning-text`)

- Polish. Layout, 4:32 (`count`): "About 200" is set huge beside three small chips, and its caption lines up with neither. *Fix:* Set the number at the size of the other figures and align its caption with its left edge.
- Polish. Self-contained, 4:45 (`removed`): "the seven left carry the meaning: quick brown fox, lazy dog, park" names six. "jumps" is on the page and stays unlit. *Fix:* "quick brown fox jumps, lazy dog, park", and light "jumps" too.

### Nlp-3-1-ZipfsLaw (`nlp-zipfs-law`)

- Self-contained, 1:01 (`fit`): "its slope comes out at minus one point one four" and the video moves on: whether that is a good match is not said. The fitted line is not drawn either, and the one dashed line on the chart (slope −1) looks like it. *Fix:* "… minus one point one four, close to the minus one of the law." Label the dashed line "the law, slope −1" and draw the fit, or leave the fit out.

### Nlp-3-CountingWords (`nlp-counting-words`)

- Layout, 3:55 (`extract`): Fig. 10: the tagged sentence starts about 350 px of 1280 in, while its caption and every row under it start at the left margin. It looks like a mistake, and it stays through `pairs-in`. *Fix:* Start the sentence at the left margin.
- Type, 4:20 (`together`): The title is made of the three examples and reads as one broken sentence: "New York machine learning not good". *Fix:* Title "Some words only mean something together.", with New York, machine learning and not good as three chips under it.
- Polish. Type, 5:06 (`bigram`): The caption "Praise has a lone not too" cannot be read at first sight. *Fix:* "not alone turns up in praise too"

### Nlp-4-TextToFeatures (`nlp-text-to-features`)

- Polish. Self-contained, 6:44 (`limits`): In Fig. 18 one row treats "unpredictable" as a negative word and the next says it is in neither list. *Fix:* Use another word in one of the two rows, or say "after adding unpredictable" in the first.

### Nlp-5-History (`nlp-history`)

- Self-contained, 1:20 (`demo`): "The course's tiny version does the same", with the caption "The course's next-word counts", points at code on the website that the earlier chapters never showed. *Fix:* "Here's a tiny version: after the word the, cat comes three times and dog twice, so it guesses cat." Caption: "Next-word counts in a tiny text".
- Polish. Self-contained, 3:04 (`rules`): The caption of Fig. 9, "The course's ELIZA", again names something the video never showed. *Fix:* "A small ELIZA: four lines in, four replies out"
- Polish. Arrow, 4:56 (`transformer`): The lower dashed arrow runs into the word "loan". *Fix:* Move "loan" a little right, or end the arrow before it.
- Polish. Fact, 5:28 (`end`): The table "Still underneath, and the year it came from" dates tokens to 1935. That is Zipf's word counts, not tokenizing. Fairly sure. *Fix:* Write "word counts" in that row, or drop the year.

## Stand-alone videos


### CPointers (`c-pointers`)

- Polish. Arrow, 0:59 (`nothing`): Fig. 2 at the end of the scene: the "copy" arrow leads from x = 1 to a box holding 2, and from y = 2 to one holding 1, so it reads as a copy that went wrong. *Fix:* Fade the copy arrows when a and b trade.

### JavaEquality (`java-equality`)

- Self-contained, 0:48 (`boxing`): "Box one hundred twenty-seven into two Integers": boxing is the trap itself and is never explained. Someone who knows int and String has no idea what a box is, or why a number has "arrows" two beats later. *Fix:* "Numbers hide a sharper trap. Java can wrap a plain number in an object, an Integer. That's boxing. Box one hundred twenty-seven twice, and equals equals says true."
- Polish. Self-contained, 1:21 (`rule`): "save equals equals for primitives": the word is not explained, and the whole rule hangs on it. "the heap" in `refs` is not either. *Fix:* "save equals equals for plain values like int, or for when you mean the same object"

### LeftJoinTrap (`left-join-trap`)

- Polish. Self-contained, 0:12 (`tables`): Caption "Four of the lesson's customers, and every order they placed": there is no lesson for someone who finds this video alone. *Fix:* "Four customers, and every order they placed"
- Polish. Self-contained, 0:43 (`inner`): "exactly what an inner join would": the term is new here, and the page calls it "a plain JOIN". *Fix:* "exactly what a plain join would: only customers with a matching order"

### ListVsSet (`list-vs-set`)

- Art, 0:44 (`jump`): The chest of drawers in Fig. 2 sits on top of the bucket number "2,097,151" and hides the top of its digits. It looks broken. *Fix:* Move the art up into the free space beside "bucket 999,999 of 2,097,152", or make it smaller.
- Polish. Self-contained, 0:04 (`hook`): Caption "The lesson's lookup, on a million numbers" points at a lesson the viewer does not have. *Fix:* "One lookup, on a million numbers"
- Polish. Fact, 0:17 (`ratio`): "242,000×" with "5.53 ms ÷ 22.8 ns, rounded to the nearest thousand": dividing the numbers on the page gives 242,544, which rounds to 243,000. Certain. *Fix:* "about 240,000×", and drop the rounding note.
- Polish. Type, 0:44 (`jump`): "1 comparisons", set large. *Fix:* "1 comparison"

### LlmTemperature (`llm-temperature`)

- Self-contained, 0:16 (`logits`): The video asks "which word comes next?" and then speaks of tokens ("the top token", "draw twenty tokens", "the likeliest tokens") without ever saying what one is. Watched alone, that is the main noun of the video. *Fix:* "First, it gives every candidate word, or token, a score, called a logit."
- Polish. Art, 0:28 (`softmax`): The wheel shows its largest slice in yellow and a small one in blue. On this page yellow is bird (12%) and blue is cat (65%), so it contradicts the bars beside it. *Fix:* Swap the blue and the yellow of the wheel.
- Polish. Self-contained, 1:37 (`rule`): "when there's one right answer, like extraction or code": extraction means nothing to a newcomer. *Fix:* "like pulling a date out of an email, or writing code"

### Overfitting (`overfitting`)

- Self-contained, 0:15 (`cubic`): "Degree three follows it well. Degree eleven threads all twelve points." The voice never says degree of what. "Polynomial" is only in captions, and nothing says a higher degree means a curve that can bend more, which is the cause of everything that follows. *Fix:* "Let the curve bend. A polynomial of degree three follows it well." then "The higher the degree, the more it can bend. Degree eleven threads all twelve points, …"
- Layout, 1:05 (`cvresult`): Fig. 3b: the line shoots off the top after degree 7 with no "off the chart", and right beside the spike stands "the new points agree: lowest at degree 3", which reads as the label of the spike. In Fig. 2 the same place holds "26.4 at degree 11, off the chart". *Fix:* Write "off the chart" beside the spike, and put "the same degree as on the 1,000 new points" under "lowest, 0.052 at degree 3".

### PandasGroupby (`pandas-groupby`)

- Polish. Arrow, 0:36 (`combine`): Once the three totals have moved to the right, the three "sum" arrows point at empty page. *Fix:* Fade the arrows out with the totals, or leave a pale copy of the totals behind.
- Polish. Self-contained, 0:40 (`miss`): "Agg gives you one row per group": the voice never said agg before. It was only in the code of the caption, while the voice called it "a sum". *Fix:* "What you just saw is agg, and it gives you one row per group."

### RandomWalks (`random-walks`)

- Self-contained, 1:15 (`rule`): The closing rule rests on a word nobody explains: "time-series work tests for stationarity". The page adds "Dickey-Fuller p-value", "rejects the unit root" and "The lesson's rule". The viewer leaves without knowing what this walk failed. *Fix:* "That is why time-series work first asks whether a series is stationary: does it stay around one level, or drift? This walk drifts. Its differences don't." Footnote: "Dickey-Fuller test: a p-value under 0.05 counts as stationary."

### RecursionFib (`recursion-fib`)

- Fact, 0:20 (`repeat`): Fig. 2 says "6 different values. 8 of the 15 calls redo work an earlier call already did." Fifteen calls less six values is nine. The missing one is the fib(1) under the left fib(3): it is drawn white, "first time", but fib(1) was already called one level lower, under fib(2). Certain. *Fix:* Color that fib(1) as a repeat and write "9 of the 15 calls".
- Polish. Self-contained, 0:04 (`hook`): "This is Fibonacci in C plus plus, written straight from the definition": the definition is not given, and the caption says "The lesson's fib" (again "The lesson's fibMemo" at Fig. 4). *Fix:* "This is Fibonacci in C plus plus: each number is the sum of the two before it." Captions: "fib, straight from the definition", "fibMemo: the same recursion, with a table".
- Polish. Self-contained, 1:16 (`depth`): "Memoization removes the repeats": the name appears here for the first time, never tied to the fix it names. "The stack" in `stack` is not explained either. *Fix:* In `fix`: "The fix is to write each answer down. That's memoization." In `stack`: "The stack, the calls still waiting for an answer, only holds one path …"

### SqlNullTrap (`sql-null-trap`)

- Polish. Type, 0:16 (`culprit`): The red underline of "Nobody," runs through the feet of the letters instead of under them. The same in SimpsonsParadox `totals` ("less often.") and LeftJoinTrap `tables` ("break it."); other titles have it clear of the word. *Fix:* Lower the underline by about 6 px in these two-line titles.

### TfIdf (`tf-idf`)

- Self-contained, 0:07 (`hook`): Four places point at a lesson the viewer does not have: "Three tiny documents, from the lesson", "Inverse document frequency, as the lesson defines it", "Textbook, as in the lesson" and, on the closing page, "The lesson's formula". *Fix:* "Three tiny documents", "Inverse document frequency", "Textbook" and "The formula".
- Self-contained, 0:18 (`counts`): "The scores two in every row", "The is in all three", "The is two in six, times zero": without the italics of the page these are not sentences to the ear. This video has no voice yet, so it can still be fixed in the text. *Fix:* "The word the scores two in every row", "The word the is in all three", "The word the is two in six, times zero", as the hook already does.
