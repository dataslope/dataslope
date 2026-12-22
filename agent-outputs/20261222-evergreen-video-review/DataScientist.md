# Data Scientist interview series: evergreen and age-of-AI review

Reviewed 2026-12-22. Twelve parts, about 105 minutes, 158 questions.

## Verdict

This is a strong track for the age of AI: the experiment, model evaluation, product sense and LLM evaluation parts are almost entirely judgement, and Part 11 treats AI as a statistics problem, which will outlast any model. Deep learning and pandas are the weak parts, and the modeling case that the overview names as one of four rounds is missing. Little is out of date, but as a merged video it needs work, because it keeps telling the viewer about "the page".

## The ten most valuable changes

1. **Remove "the page" from the soundtrack.** Thirteen spoken lines in seven parts point at a website the YouTube viewer is not on (table in section 3). About 839 characters re-voiced, counting two lines in the overview; four are plain cuts, and the WebAssembly line is counted in change 7. The most jarring are DataScientist-6 at 2:56, 3:44, 8:05 and 9:27.
2. **Add the modeling case.** Part 0 (0:00) names four rounds, and one is "A modeling case: how would you predict this?" No part works one. This is the round an assistant helps least with. New voicing, 1,500 to 2,000 characters, plus a scene.
3. **Shorten and reword what Part 0 says about AI.** DataScientist-0, 0:50 to 1:23. One new line of about 105 characters, three cuts. It is dated, and Part 11 says it again.
4. **Fix the wrong test in the checking question.** DataScientist-11, 6:40 `check-test`. "A t-test on skewed revenue" contradicts Part 1 (2:24) and DataAnalyst-3 (9:19), which both say large samples cope with skew. Say: "The wrong test, like treating a before and after on the same users as two separate groups. Or twenty segments tested at five percent each, with no correction." About 158 characters, and it reuses what Part 11 taught three minutes before.
5. **Turn Part 5 round.** Deep learning opens by saying "Interviewers rarely ask a data scientist to train a network", then spends eleven minutes mostly on mechanics: 3 KEEP, 10 REFRAME, 2 CUT, the weakest score in the track. The smallest useful change is a new first question, "When would you use a neural network at all?", and symptom-first wording for dropout, batch norm and activations (about 70 characters each; the answers survive).
6. **Ask question 8 of Part 9 about the bug, not the warning.** 5:05 `copy`. pandas 3.0 removed it. Two lines, about 155 characters, and one cut.
7. **Cut the two measurements that belong to the website.** Part 9, 7:14 `r-cat-bytes` (free) and 0:53 `vector-time` (about 80 characters).
8. **Fix the two lines in Part 10 that date or misplace it.** 0:29 `plan` sends viewers to "the data analyst videos", and 6:33 `next` promises "the newest round". About 120 characters.
9. **Cut the second telling of what Part 7 just taught.** Two sentences in Part 8 (5:35 and 7:57). Free.
10. **Cover linear regression.** The track never asks what a coefficient means. Second gap below.

## 1. Evergreen

Counts: **NOW 2, AGES 10, FINE 3** (attributed studies and old names that stay true). "The page" lines are in section 3. Cutting a sentence costs no audio, but any scene cue anchored on its words, and any `check.mjs` pin on them, has to move with it.

| Class | Video | Time | Beat | Quote | Why | Replacement | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **NOW** | DataScientist-9 | 7:14 | `r-cat-bytes` | "Three hundred rows of four region names drop from eight thousand nine hundred bytes to four hundred eighteen." | True only in the 32-bit WebAssembly Python it was measured in. The same 300 rows in pandas 3.1.2 on 64-bit Python take 16,100 and 514 bytes, or 3,800 and 351 with PyArrow installed (I ran both). | Cut the beat. `r-cat` already gives the idea. | cut, plus screen |
| **NOW** | DataScientist-11 | 0:15 | `plan` | "This page has nine questions." | The page now has ten: one on evaluating a retrieval feature was added after the video. It is also a page reference (section 3). | Cut the sentence. `plan-seven` counts them for you. | cut |
| AGES | DataScientist-9 | 5:05 | `copy` | "What is the setting with copy warning, and how do you avoid it?" | pandas 3.0 (January 2026) removed the warning ([release notes](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)). The bug it warned about is permanent. | "You set a value on some filtered rows, and the frame didn't change. Why?" | re-voice ~72 characters, plus the card on screen |
| AGES | DataScientist-9 | 5:10 | `copy-chain` | "It warns about chained assignment: select the North rows, then set their amount, in two steps." | Has to follow the new question. | "It's chained assignment: select the North rows, then set their amount, in two steps." | re-voice ~84 characters |
| AGES | DataScientist-9 | 5:30 | `copy-error` | "Older versions said setting with copy, and interviewers still ask about it." | A claim about interviews this year. | Cut the sentence. | cut |
| AGES | DataScientist-9 | 0:53 | `vector-time` | "On a million rows, timed in WebAssembly, the way this page runs Python, the loop takes several hundred milliseconds." | A detail of the website, and a speed that changes with every runtime. `vector-ratio` then needs a second sentence to undo it. The laptop range is right: I measured about 58 times. | "On a million rows, expect the vectorized line to be ten to a hundred times faster." Cut the next sentence and all of `vector-ratio`. | re-voice ~82 characters |
| AGES | DataScientist-0 | 0:50 | `ai` | "AI has brought in new questions." | The first of a 30-second list that Part 11 repeats. "Is now treated as" (0:53) and "new questions" are a snapshot. | "An assistant can write the query and fit the model. These rounds test whether you can tell when it's wrong." Then cut `ai-eval`, `ai-exp` and `ai-check`, and keep `ai-rounds`. | re-voice ~107 characters |
| AGES | DataScientist-11 | 0:49 | `changed-layer` | "What's layered on top, mostly at mid and senior levels, is evaluating features built on an LLM." | Who gets these questions is this year's answer. | "What's layered on top is evaluating features built on an LLM." | re-voice ~61 characters |
| AGES | DataScientist-10 | 6:33 | `next` | "The newest round asks you to measure what an LLM writes." | It will not be the newest for long. | "The last part asks you to measure what an LLM writes." | re-voice ~53 characters |
| AGES | DataScientist-11 | 6:53 | `check-rest` | "Columns or functions that don't exist." | Tools that run their own code catch these themselves, and DataAnalyst-8 calls them the harmless kind because they fail loudly. | Cut the sentence. The silent errors around it are the ones that last. | cut, plus screen |
| AGES | DataScientist-5 | 1:53 | `act-relu` | "It's cheap, it never flattens for positive inputs, and it's the default for hidden layers." | Fair for a plain network, less so for the transformers this part ends on, which mostly use GELU and its relatives. Low priority, and a judgement call. | "It's cheap, it never flattens for positive inputs, and it's the usual first choice in a plain network." | re-voice ~102 characters |
| AGES | DataScientist-11 | 8:00 | `close-practice` | "a bank of a hundred and ten multiple-choice questions closes the track" | The count is right today. It goes wrong when a question is added, and Part 0 says it too. | Cut the beat. "How sure are you, and how would you know?" is the ending the series deserves. | cut, plus screen |

Fine to leave: "the question almost every loop includes" (Part 8, 3:02) and "the round most data science candidates are rustiest on" (Part 1, 0:00) have no source but will not date. pandas three is named twice more (Part 9, 0:13 and 5:23); both stay true.

## 2. Age of AI

| Part | KEEP | REFRAME | CUT |
| --- | --- | --- | --- |
| 1. Statistics | 9 | 10 | 0 |
| 2. Probability | 6 | 7 | 1 |
| 3. Evaluating models | 12 | 3 | 0 |
| 4. Machine learning models | 7 | 6 | 2 |
| 5. Deep learning | 3 | 10 | 2 |
| 6. Experiment design | 12 | 2 | 0 |
| 7. Experiments in practice | 12 | 2 | 0 |
| 8. Product sense and metrics | 13 | 1 | 0 |
| 9. Python and pandas | 3 | 7 | 4 |
| 10. SQL for data science | 7 | 7 | 1 |
| 11. Evaluating LLMs | 8 | 1 | 0 |
| **All 158** | **92** | **56** | **10** |

KEEP tests judgement, or a fundamental you need to check someone's work. REFRAME means the topic matters but the question is recall; the note says how to turn it round and whether the answer survives. CUT means neither.

Two CUTs are worked questions with spoken numbers (Part 2 question 9, Part 4 question 6). Renumbering costs more than they do, so leave them unless the part is being redone. The other eight are closing one-liners and can go for the price of a new count line.

#### Part 1. Statistics

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Parameter vs statistic | REFRAME | Definition. Fold into 2. |
| 2 | Standard error vs standard deviation | KEEP | The most common mix-up in a report. |
| 3 | Sampling distribution | KEEP | Everything after it rests on this. |
| 4 | Why the CLT matters | KEEP | Includes when it fails. |
| 5 | Law of Large Numbers | REFRAME | "More data keeps coming. Which settles, the mean or the total error?" |
| 6 | Maximum likelihood | REFRAME | Definition. Ask what the width of the curve tells you. Figure survives. |
| 7 | Unbiased estimators | REFRAME | Lead with the twist at 4:16: when is the biased one better? |
| 8 | What a 95% interval means | KEEP | Needed to correct a generated summary. |
| 9 | The four steps of a test | REFRAME | A recitation. Ask "which of these must happen before you see data, and why?" |
| 10 | Hypotheses for a CTR test | REFRAME | Overlaps DataScientist-6 question 7. Ask who gets to choose one-sided. |
| 11 | What a p-value is | KEEP | And what it is not, twice. |
| 12 | z-test or t-test | REFRAME | Software picks. Ask why the tails are heavier. |
| 13 | Chi-square | REFRAME | "Is churn related to device?" and let them pick the test. Figure survives. |
| 14 | ANOVA | REFRAME | "Someone ran ten t-tests on five groups." That line is already there, at 8:31. |
| 15 | Effect size | KEEP | Significant and too small to matter. |
| 16 | P-hacking | KEEP | An assistant can now try a hundred analyses for you. This question gets better with age. |
| 17 | Frequentist or Bayesian | REFRAME | "The team wants the chance that B is better. Can you give them one?" Example survives. |
| 18 | Parametric or not | KEEP | The t-test sees nothing and the ranks do. |
| 19 | Correlation or causation | KEEP | Permanent. |

#### Part 2. Probability

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Conditional probability | KEEP | The base for reading any rate. |
| 2 | State Bayes' theorem | REFRAME | A formula. Let question 3 introduce it. |
| 3 | Rare disease, sensitive test | KEEP | Same arithmetic as a fraud alert or an AI detector. |
| 4 | Independence | KEEP | A claim to justify, not assume. |
| 5 | Mutually exclusive | REFRAME | "Can two exclusive events be independent?" Answer survives. |
| 6 | Expectation and variance | REFRAME | Definitions. Use the bet in question 14. |
| 7 | Linearity of expectation | KEEP | Reasoning, with a lovely example. |
| 8 | The distributions to know | REFRAME | "Which one fits this metric?" for signups, revenue, waiting time. |
| 9 | Memoryless | CUT | A property few analyses use. |
| 10 | Poisson or binomial | KEEP | Choosing a model. |
| 11 | Monty Hall | REFRAME | Everyone has memorized it. Change the rule: the host opens a door at random. Then it is half and half. |
| 12 | Birthday problem | REFRAME | Ask it about random IDs colliding. Arithmetic survives. |
| 13 | Covariance vs correlation | REFRAME | "I switched to meters and the covariance fell a hundredfold. What changed?" Example survives. |
| 14 | Expected value of a bet | KEEP | Quick reasoning aloud. |

#### Part 3. Evaluating models

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Bias and variance | KEEP | The frame for every fix. |
| 2 | Overfitting | KEEP | Diagnosis. |
| 3 | L1 and L2 | KEEP | What each does to real coefficients. |
| 4 | Elastic net | REFRAME | "Refit the lasso and the features change. Why?" The resampling answer survives. |
| 5 | Cross-validation | KEEP | One split is one draw. |
| 6 | Train, validation, test | KEEP | Discipline, which tools do not supply. |
| 7 | Learning curves | KEEP | What to try next. |
| 8 | Precision or recall | KEEP | A cost question. |
| 9 | ROC AUC or PR AUC | KEEP | A flattering number, exposed. |
| 10 | Class imbalance | KEEP | The threshold does what the weights did. |
| 11 | Calibration | KEEP | The weights "broke the probabilities". Rarely taught this well. |
| 12 | Gradient descent | REFRAME | Show three loss curves and ask which rate made each. Figure survives. |
| 13 | RMSE, MAE, R squared | KEEP | A choice about what a big miss costs. |
| 14 | Cross-entropy or MSE | REFRAME | "Training stalls while the model is confidently wrong. Why?" |
| 15 | Choosing between two models | KEEP | Judgement. |

#### Part 4. Machine learning models

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Logistic regression | KEEP | Reads a coefficient as odds, the one place the track does. |
| 2 | Why not linear regression | REFRAME | "It predicts 1.76 for a yes or no. Is that a bug?" Answer survives. |
| 3 | How a tree splits | REFRAME | Mechanics. Ask what makes one tree unstable. |
| 4 | Bagging or boosting | KEEP | Which error each one attacks. |
| 5 | Random forest | REFRAME | Fold into 4: why look at fewer features? |
| 6 | Gradient boosting vs AdaBoost | CUT | History. AdaBoost is rarely a live choice. |
| 7 | KNN | REFRAME | Ask only how to choose k. Figure survives. |
| 8 | K-means | KEEP | It always returns clusters. Its assumptions and starts are the check. |
| 9 | PCA | REFRAME | "Two components hold 96%. What did you lose?" |
| 10 | Curse of dimensionality | KEEP | Why distances stop working, embeddings included. |
| 11 | Built-in importance or SHAP | KEEP | The best question in the part: a meaningless ID ranks first. |
| 12 | Generative vs discriminative | CUT | A definition, and "generative model" means something else to most viewers now. |
| 13 | Scaling features | KEEP | One line of code, 69% to 95%. |
| 14 | Encoding categories | KEEP | Target encoding leaks. |
| 15 | Feature selection | REFRAME | Three names. Ask what happens if you select before splitting. |

#### Part 5. Deep learning

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | What a neuron computes | REFRAME | Mechanics. |
| 2 | Why non-linear activations | KEEP | Two layers collapse to one, shown. |
| 3 | Activation functions | REFRAME | A list. Ask "half the units output zero for every input. What happened?" |
| 4 | Backpropagation | REFRAME | Ask what it costs, and why the slopes multiply. |
| 5 | Vanishing and exploding gradients | KEEP | Diagnosis. |
| 6 | SGD, momentum, RMSProp, Adam | REFRAME | Four definitions. Show the paths and ask which is which. |
| 7 | Overfitting in a network | KEEP | Reading a loss curve. |
| 8 | Dropout | REFRAME | "Validation loss is lower than training loss. Is that a bug?" |
| 9 | Weight decay and L2 | REFRAME | A fine point about one optimizer. |
| 10 | Batch normalization | REFRAME | "Good in training, bad one example at a time. Why?" The answer is at 7:44. |
| 11 | CNN, RNN or transformer | REFRAME | Ask first whether the problem needs a network at all. |
| 12 | Self-attention | REFRAME | Mechanics. Keep the grid and ask what a row means. |
| 13 | Which loss for which output | REFRAME | Overlaps DataScientist-3 question 14. |
| 14 | Initialization | CUT | Libraries handle it. |
| 15 | Epoch, batch, iteration | CUT | Vocabulary. |

#### Part 6. Experiment design

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Design an A/B test | KEEP | The whole plan, before launch. |
| 2 | The primary metric | KEEP | Judgement. |
| 3 | The randomization unit | KEEP | 21% false alarms from the wrong unit. |
| 4 | Type I and II errors | REFRAME | "Which mistake costs more for this feature?" |
| 5 | Power | KEEP | What moves it. |
| 6 | Sample size | KEEP | Three of the four inputs are choices. |
| 7 | One-sided or two-sided | KEEP | What you agree not to see. |
| 8 | Non-inferiority | KEEP | Not significant is not the same as not worse. |
| 9 | Peeking | KEEP | Priced: 5%, 12%, 26.5%, 35%. |
| 10 | SPRT | REFRAME | "The team wants to look daily. What do you offer?" Answer survives. |
| 11 | CUPED | KEEP | Half the users for the same power. |
| 12 | Sensitive or robust | KEEP | A trade-off. |
| 13 | Stratified randomization | KEEP | When a coin is not enough. |
| 14 | A/A tests | KEEP | Checks the platform. |

#### Part 7. Experiments in practice

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Common pitfalls | REFRAME | A table of contents for the part. Make it "here is a winning readout. What do you check?", which the hook already sets up. |
| 2 | Sample ratio mismatch | KEEP | Look here first. |
| 3 | No significant difference | KEEP | What a null result can and cannot say. |
| 4 | Simpson's paradox | KEEP | With the right reading for a randomized test. |
| 5 | Novelty and primacy | KEEP | Week one misleads. |
| 6 | Multiple comparisons | KEEP | Three real effects out of ten. |
| 7 | Interference | KEEP | Permanent. |
| 8 | Switchbacks | KEEP | Design. |
| 9 | Tests running at once | KEEP | Design. |
| 10 | Difference-in-differences | KEEP | With its assumption, and how to check it. |
| 11 | ATE or ATT | REFRAME | "An opt-in feature: whose effect do you report?" Last line survives. |
| 12 | Long-running tests | KEEP | Judgement. |
| 13 | Holdbacks | KEEP | Did the win last? |
| 14 | Meta-analysis | KEEP | The winner's curse. |

#### Part 8. Product sense and metrics

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | North-star metric | KEEP | Judgement. |
| 2 | Guardrails | KEEP | What you refuse to harm. |
| 3 | Leading and lagging | KEEP | With the catch: it has to cause the outcome. |
| 4 | Goodhart's law | KEEP | Permanent. |
| 5 | Metrics for Save for later | KEEP | Applied. |
| 6 | An 8% drop in users | KEEP | Diagnosis. |
| 7 | Signal or noise | KEEP | Measure the normal swing first. |
| 8 | Test a recommendation algorithm | KEEP | Overlaps DataScientist-6 question 1, but applied. |
| 9 | When you cannot run a test | KEEP | Judgement. |
| 10 | Estimate a size | KEEP | Structure over the number. |
| 11 | Size a feature's impact | KEEP | Arithmetic kills the idea. |
| 12 | Competing metrics | KEEP | Judgement. |
| 13 | Vanity metrics | REFRAME | Question 1 already says it. |
| 14 | Ratio metrics | KEEP | Read both halves. |

#### Part 9. Python and pandas

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Vectorize or loop | REFRAME | "This notebook takes an hour. Where do you look?" |
| 2 | Split, apply, combine | REFRAME | Definition. |
| 3 | agg, transform, apply | KEEP | The shape of the result. |
| 4 | Percentage within a group | REFRAME | Fold into 3. |
| 5 | merge, join, concat | REFRAME | Ask which one can change the row count. |
| 6 | A merge that blows up | KEEP | The best question in the part, and its hook. |
| 7 | Missing data | KEEP | Why it is missing decides the fix. |
| 8 | SettingWithCopy | REFRAME | See the table above. |
| 9 | Wide and long | REFRAME | Ask which shape the next step needs. |
| 10 | map, apply, DataFrame.map | CUT | Method names. |
| 11 | Method chaining | CUT | Style. |
| 12 | A vectorized CASE | REFRAME | Keep the trap: rows that match nothing keep their old value. |
| 13 | The category dtype | CUT | And its numbers do not reproduce. |
| 14 | Datetimes | CUT | Syntax. |

#### Part 10. SQL for data science

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | Inner or left for retention | KEEP | An inner join reports 100% retention. |
| 2 | Active, then gone | KEEP | The nulls are the answer. |
| 3 | A rate without dividing by zero | KEEP | An honest blank, not a zero. |
| 4 | Cohort retention | KEEP | Grain and denominator. |
| 5 | Sessionization | KEEP | The threshold is a choice. Say so more plainly. |
| 6 | Median and percentiles | KEEP | What counts as typical. |
| 7 | WHERE or HAVING | REFRAME | "Why does Postgres refuse this?" |
| 8 | Window or GROUP BY | REFRAME | Definition. |
| 9 | Ranking functions | REFRAME | "Two people tie. Who gets the prize?" |
| 10 | Day-over-day change | REFRAME | "Tuesday is missing. What does this return?" |
| 11 | Top N per group | REFRAME | Add the tie: who is dropped? |
| 12 | Running total | REFRAME | Keep the tied day, already mentioned. |
| 13 | Latest row per key | REFRAME | Add the tie. |
| 14 | Pivoting | CUT | Syntax. |
| 15 | COUNT, three ways | KEEP | Volume against reach. |

#### Part 11. Evaluating LLMs

| # | Question | Verdict | Why |
| --- | --- | --- | --- |
| 1 | How have interviews changed | REFRAME | A snapshot, and Part 0 answers it too. |
| 2 | Measuring an LLM feature | KEEP | Start from the decision. |
| 3 | How large an eval set | KEEP | Sampling error and pairing. Permanent. |
| 4 | Trusting an LLM judge | KEEP | Agreement beyond chance. |
| 5 | A/B testing an LLM feature | KEEP | A treatment that changes by itself. |
| 6 | Counting with an imperfect labeler | KEEP | The most original question in either track. |
| 7 | Checking an analysis | KEEP | See the table for two examples to change. |
| 8 | Thumbs-up rate | KEEP | A metric that rewards confidence. |
| 9 | Benchmark contamination | KEEP | Your test set in their training data. |

### Gaps, ranked

All twelve parts were checked for these.

1. **A modeling case, worked end to end.** "Predict which customers will cancel." When is the prediction made, what counts as cancelling, what was known at that moment, what does a simple rule score, what does each mistake cost, what happens with the score. Choosing the problem is the part an assistant cannot do. Include "would you use an LLM here, a boosted tree, or a rule?"
2. **Reading a linear regression.** What does this coefficient mean, what is held fixed, what happens when two features move together, what is missing? Linear regression appears only as the wrong tool for a yes-or-no target (Part 4, 1:16). It is a standard question, and the check on every generated "driver analysis".
3. **"The score is 0.99. What do you check?"** Leakage gets three passing mentions (Part 3 3:22, Part 4 9:58, Part 11 6:34) and no question. Generated code leaks easily, and the result looks like success.
4. **Good offline, flat online, or slowly getting worse.** Drift, a changed population, a metric that never matched the goal. The site's machine learning page already has "How do you monitor a model after it ships?", written after the video, so the answer is drafted.
5. **Explaining a model to someone who doesn't build them.** Part 0 lists it among the five things probed. No part asks it. DataAnalyst-3 questions 8 to 10 are the model to follow.

The LLM evaluation page also has a tenth question the video lacks, on evaluating a retrieval feature. It is useful but more fashionable than these five.

### The AI part and the overview

| Claim | Durable or snapshot |
| --- | --- |
| Part 11 questions 2 to 4: rubric, sampling, intervals, paired comparison, kappa | Durable. Ordinary measurement, applied to text. |
| Part 11 question 5: sticky users, more variance, pinned version, guardrails | Durable while features call a model somebody else runs. |
| Part 11 question 6: correcting a labeler's count | Durable. It works for any classifier, or a person. |
| Part 11 question 7: checking an analysis | Durable once the two examples are changed. |
| Part 11 questions 8 and 9: thumbs-up rate, contamination | Durable. |
| Part 11 question 1: "The core loop hasn't" changed | Durable, and worth keeping. |
| Part 11 `changed-layer`: "mostly at mid and senior levels" | Snapshot. |
| Part 0 `ai`, `ai-eval`: "new questions", "is now treated as" | Snapshot in wording, and repeated in Part 11. |
| Part 0 `ai-rounds`: some rounds allow an assistant, others ban it | Durable. Better than the Data Analyst version. |
| Part 0 `loop` and `probe-list`: four rounds, five skills | Durable, but the videos cover only three of the rounds and four of the skills in full. |

## 3. As one merged video

### Lines that point at a page or another video

| Video | Time | Beat | Quote | Fix | Cost |
| --- | --- | --- | --- | --- | --- |
| DataScientist-0 | 1:33 | `series` | "The series runs in the track's order: eleven videos, from statistics to LLM evaluation, and a hundred and fifty-eight questions." | "There are a hundred and fifty-eight questions here, from statistics to LLM evaluation." | re-voice ~86 characters |
| DataScientist-0 | 1:33 | `series` | "Machine learning and experimentation each get two videos. In every one, the questions worth a figure come first, and the one-line answers close it." | "In every part, the questions worth a figure come first, and the one-line answers close it." | re-voice ~90 characters |
| DataScientist-0 | 1:51 | `practice` | "Each page carries practice too." | Cut the beat. | cut, plus screen |
| DataScientist-3 | 8:57 | `r-values` | "On the page's five predictions, they come to point three four, point three, and point nine five." | "On these five predictions, they come to point three four, point three, and point nine five." | re-voice ~91 characters |
| DataScientist-5 | 3:07 | `backprop-page` | "and the page's code checks it the same way" | Cut the beat. `backprop-chain` has just made the check by hand. | cut, plus screen |
| DataScientist-6 | 2:56 | `power` | "The page's code sizes a test for an effect of point two standard deviations: three hundred ninety-three users per arm gives eighty percent." | "Take an effect of point two standard deviations: three hundred ninety-three users per arm gives eighty percent." | re-voice ~111 characters |
| DataScientist-6 | 3:44 | `size-n` | "The page's formula says three thousand eight hundred forty-three users per arm." | "That takes about three thousand eight hundred forty users per arm." | re-voice ~66 characters |
| DataScientist-6 | 8:05 | `cuped-var` | "On the page's five hundred users, the variance falls from eight point oh nine to three point five two." | "On these five hundred users, the variance falls from eight point oh nine to three point five two." | re-voice ~97 characters |
| DataScientist-6 | 9:27 | `r-aa` | "The page's code runs a thousand of them, and five percent come out significant, as they should." | "Run a thousand of them, and five percent come out significant, as they should." | re-voice ~78 characters |
| DataScientist-9 | 0:53 | `vector-time` | "the way this page runs Python" | See the evergreen table. | counted there |
| DataScientist-9 | 4:50 | `missing-handle` | "The page fills with the mean, ninety." | "Here they're filled with the mean, ninety, which also makes the data look less spread out than it is." | re-voice ~101 characters |
| DataScientist-10 | 0:29 | `plan` | "The page asks fifteen questions." | "There are fifteen questions." | re-voice ~28 characters |
| DataScientist-10 | 0:29 | `plan` | "The other nine come quickly at the end, since the data analyst videos take them apart in depth." | "The other nine come quickly at the end." | re-voice ~39 characters |
| DataScientist-10 | 1:42 | `rate` | "Four variants in the page's funnel had no sessions at all." | "Four variants in this funnel had no sessions at all." | re-voice ~52 characters |
| DataScientist-11 | 0:15 | `plan` | "This page has nine questions." | Cut (also out of date). | cut |
| DataScientist-11 | 8:00 | `close-practice` | "Each page has concept checks to try, most have code you can run" | Cut the beat. | cut, plus screen |

The same words are on screen, and changing them is free: "The page's five predictions"; "The page's check:"; "The page's code: effect 0.2 SD"; "The page's formula"; "The page's code: 1,000 A/A tests"; "The page's funnel"; "concept checks on every page", with "Every page" and "eleven videos." in Part 0. Part 0's grid also names four parts differently from the title cards that follow: "Machine learning I" and "II", "Experimentation I" and "II", against "Evaluating models", "Machine learning models", "Experiment design" and "Experiments in practice".

### The same thing said twice

| Repeated | Where | What to do |
| --- | --- | --- |
| How AI changed the interview | DS-0 1:20 `ai-check`: "Checking code or an analysis an assistant wrote."; DS-11 0:49 `changed-layer`: "Checking code and analysis an assistant wrote." | Cut the list in Part 0 (free). |
| The 64% false-alarm figure, three times | DS-1 9:18 `hack`: "With twenty tries, the chance of at least one is sixty-four percent."; DS-7 3:58 `many-20`: "the chance that at least one of them fires is sixty-four percent"; DS-11 6:40 `check-test`: "which gives a sixty-four percent chance of at least one false alarm" | Drop the third with the `check-test` rewrite below. |
| Difference-in-differences, explained twice | DS-7 6:31 `did`: "What is a quasi-experiment, and how does difference-in-differences work?"; DS-8 5:35 `cant-instead`: "Difference-in-differences takes how much the treated regions moved, minus how much the untreated ones did." | Cut the second sentence (free). The two methods after it are new, so keep them. |
| Simpson's paradox | DS-7 2:18 `simpson`: "What is Simpson's paradox in an experiment?"; DS-8 7:57 `r-simpson`: "That's Simpson's paradox." | Cut `r-simpson` (free). |
| One-sided or two-sided | DS-1 5:43 `ctr`: "Two-sided is the safer default"; DS-6 4:23 `sides`: "What's the difference between a one-sided and a two-sided test?" | Leave it. An hour apart, and the second adds the cost. |
| Designing a test | DS-6 0:31 `design`: "How would you design an A B test for a new feature?"; DS-8 4:39 `rec`: "How would you design an experiment for a new recommendation algorithm?" | Leave it. The second is applied. |
| Overfitting | DS-3 1:05 `overfit`: "How do you detect and fix overfitting?"; DS-5 5:23 `overfit`: "How does overfitting show up in a neural network, and how do you fight it?" | Leave it. |

Every "Next" line leads to the right part.

## Where the two tracks teach the same thing differently

The tracks share roughly 40 questions. Most agree, often with the same example, so any fix to a shared line must be made twice. (The same table is in the Data Analyst report.)

| Topic | Data Analyst says | Data Scientist says | Verdict and fix |
| --- | --- | --- | --- |
| Sample size, 10% to 12%, 80% power, 5% alpha | DA-7 6:07 `power-n`: "three thousand eight hundred forty-one users in each arm"<br>DA-7 6:07 `power-n`: "it's fourteen thousand seven hundred fifty-one" | DS-6 3:44 `size-n`: "three thousand eight hundred forty-three users per arm"<br>DS-6 4:07 `size-half`: "it's fourteen thousand seven hundred fifty-two" | **Two exact answers to one question.** Both are right for their own formula (DA splits the variances, DS pools them; I recomputed both). DS also reads the constants aloud as 1.96 and 0.84, which by hand gives 3,838. Say "about three thousand eight hundred forty" and "about fourteen thousand seven hundred fifty" in both. |
| Skewed data and the t-test | DA-3 9:19 `r-normal-why`: "so skewed raw data doesn't break them by itself" | DS-11 6:40 `check-test`: "The wrong test, like a t-test on skewed revenue"<br>DS-1 2:24 `clt-why`: "That's why one formula builds intervals and tests for almost any metric." | **Contradiction, and DS-11 is the one to change** (it also contradicts DS-1). A better wrong test, and one DS-11 has just taught, is an unpaired test on paired data. |
| Invented columns in generated code | DA-8 3:07 `mistakes-rest`: "Invented columns and wrong-dialect functions fail loudly, so they're the harmless kind." | DS-11 6:53 `check-rest`: "Columns or functions that don't exist." | **They disagree on priority.** DA is right: they error out. Cut the DS sentence (free). |
| Is AI allowed in the coding round? | DA-0 1:25 `ai-off`: "And the live SQL round is usually AI-off, so fluency still matters." | DS-0 1:23 `ai-rounds`: "And some coding rounds allow an assistant and grade how you check its work. Others ban it, so ask the recruiter about each round." | **Different claims about the same round.** The DS wording will last; move DA to it. |
| Simpson's paradox in a test | DA-7 8:27 `simpson-segment`: "So segment before you conclude." | DS-7 2:48 `simpson-def`: "In a randomized test the mix should match, so check it in each arm: a gap is a bug, like an SRM" | **Different lesson.** DA uses an observational study inside its A/B part and never says randomizing should prevent this. "Segment first" also invites the false alarms DS-7 warns about at 3:48. Re-voice DA: "In a randomized test, check that both arms have the same mix before you trust the total." (~88 characters). |
| Day-over-day change with `LAG` | DA-4 6:10 `r-lag`: "Day over day change is the amount minus its lag."<br>DA-4 5:00 `moving-days`: "Rows counts rows, not days." | DS-10 5:31 `r-dod`: "lag puts yesterday's amount on today's row, and you subtract" | **Both skip the trap DA-4 itself teaches** a minute earlier: with a day missing, `LAG` returns the row before, not yesterday. Add "fill in missing days first" to either. |
| Filling missing values | DA-2 4:42 `missing-choose`: "but only if missing really means zero" | DS-9 4:50 `missing-handle`: "The page fills with the mean, ninety." | DA states the condition for its fill; DS fills with the mean and gives no caution. Fold the caution into the DS line, which has to be re-voiced anyway ("the page"). |
| Confidence interval, in words | DA-7 4:51 `ci`: "we're confident the true lift is between one and three" | DS-1 4:51 `ci-not`: "So it isn't a ninety-five percent chance that the mean is in this interval." | Not a contradiction (one is for a stakeholder, and DA-7 5:15 then gives the exact meaning), but a viewer of both will ask. Leave it. |

## Checks run

- pandas 3.1.2 on 64-bit CPython, with and without PyArrow: the category figures, and the warning's new name. The loop against the vectorized line on a million rows: about 103 ms against 1.8 ms.
- Both sample-size formulas, recomputed with SciPy: 3,843 and 14,752 pooled, 3,841 and 14,751 with separate variances.
- The site: 110 bank questions, runnable challenges on 4 of 9 topic pages, 15 SQL questions, and 10 LLM evaluation questions where the video says nine.
- Not confirmed: how common AI-allowed rounds are for data scientists. Prep sites describe them; I found no company source.
