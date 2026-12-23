# Machine Learning Engineer, evergreen and age-of-AI review

Parts 0 to 10, about 109 minutes merged. Reviewed 2026-12-22 against the transcript and the on-screen text in `video/src/videos/mle-*`.

## Verdict

This is the more future-proof of the two tracks: nearly every answer turns on a silent failure (a leak, a skew, a wrong broadcast, dropout left on), which is exactly what a person is needed to catch when an assistant writes the code. Two lines are out of date now, both small (GELU in transformers, float32 on GPUs), and the LLM parts date in single sentences rather than in their structure: Parts 9 and 10 will hold up well. The weakest stretch is recall of older models in Parts 2, 5 and 6, and the main omission is being asked to debug a training run or somebody else's (or an assistant's) training code.

**Counts.** NOW 2. AGES 8 rows (13 beats). FINE 12 (the Zheng, vLLM and tau-bench papers; BERT, GPT and T5 as examples; the 70-billion-parameter model on eight 80 GB GPUs as a worked example; SMOTE, the boosting libraries, Redis, DVC, MLflow, Weights and Biases, and ONNX named as examples). Questions: 133 rows, 110 KEEP, 19 REFRAME, 4 CUT.

## The ten most valuable changes, ranked

1. **Fix GELU** (Part 5, 1:55), and with it the "three changes" line (Part 6, 4:45). The first is out of date and the second contradicts it about fifteen minutes later.
2. **Fix "it's what GPUs run on"** (Part 3, 3:54). The page was corrected and the video wasn't.
3. **Add one question on debugging training** (gap 1). Best home: the end of Part 5 or of Part 3. New work, and the biggest gain in relevance.
4. **Reword "the start and end of a long context"** (Part 10, 5:00). The advice stays; the claim about all models goes.
5. **Rewrite Part 0's series block for one video** (2:32 and 3:01). "This video answers one. Ten more answer the rest" is wrong once merged. See section 3.
6. **Say out loud that the broken code came from an assistant.** The bugs are already here; only the framing is missing. Three sentences do it. Part 3, 2:47: "The trap is that it never complains, so a training loop an assistant wrote can have it and still run." (re-voice ~101 characters). Part 1, 5:02: "Here's the eighty-five from the opening, in code an assistant could easily hand you." (~84). Part 5, 9:53: "Libraries fuse them on raw logits, so check that generated code doesn't apply softmax first. Applied twice over ten classes, the right class tops out at twenty-three percent, and the loss can't drop below one point four six." (~222).
7. **Cut the repeated hand-offs** between parts. Six pairs say the same sentence seconds apart in the merged video. All free. See section 3.
8. **Cut two dated sentences in the LLM parts**: hosted reasoning models refusing settings (Part 6, 11:22) and MCP (Part 10, 5:41). Free.
9. **Point the NLP evaluation line at Part 10** (Part 6, 11:31) instead of listing BLEU and ROUGE as the method.
10. **Introduce "the page", or stop saying it.** Fifteen spoken lines cite "the page's" run, data or example, and a viewer of a YouTube or GitHub video has never seen a page. The cheap fix is one sentence in Part 0: "When I say the page, I mean the written version of this track, on Dataslope." (re-voice ~75 characters). The three lines in Part 6 that count the website's own words need more; see section 3.

## 1. Evergreen: every NOW and AGES line

Character counts are for the replacement text only. Splitting a beat at a sentence break is free (`video/README.md`), so cuts inside a beat are free too. A cut beat can still need its scene's cues moved.

| # | Class | Part · time `beat` | Quote | Why it ages | Replacement | Cost |
|---|---|---|---|---|---|---|
| 1 | NOW | 5 · 1:55 `q3-fix` | "GELU is the usual choice in transformers" | True of BERT, GPT-2 and vision transformers, not of the LLMs a candidate is asked about: gated activations, usually SwiGLU, [replaced GELU](https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison) in most of them. The merged video contradicts itself: Part 6 (4:45) says "a gated activation instead of ReLU". | "Leaky ReLU keeps a small slope below zero; ELU and GELU bend smoothly, and transformers use GELU or a gated relative of it." | re-voice ~123 characters; screen: "GELU: the usual in transformers" in `ActScene.tsx` |
| 2 | NOW | 3 · 3:54 `q6` | "and it's what GPUs run on" | Out of date for this job. Data-center GPUs are fastest a step or two lower: NVIDIA lists the [H200](https://www.nvidia.com/en-us/data-center/h200/) at 67 teraFLOPS in FP32 (989 in its reduced TF32 tensor mode), 1,979 in BF16 and 3,958 in FP8, the tensor figures with sparsity. The written page was corrected to say so; the video was not. Part 9 then serves its model "at sixteen bits". | "Float thirty-two halves memory and bandwidth, and GPUs go faster still at sixteen bits or fewer." | re-voice ~96 characters; screen: "and what GPUs run on" in `FloatScene.tsx` |
| 3 | AGES | 10 · 5:00 `q3-middle` | "Models use the start and end of a long context better than the middle" | A 2023 finding stated as a fact about all models. It is now model-dependent: a 2025 paper finds the effect ["not present"](https://arxiv.org/abs/2511.05850) for simple fact lookups in Gemini 2.5 Flash, while a 2026 preprint finds some models [collapse in the middle](https://arxiv.org/abs/2605.23170) and others barely move. The advice (few, well-ranked passages) stands either way. | "Many models lose the right passage in a crowd of loosely relevant ones, and you pay for all of them, so a few well-ranked passages often do better." | re-voice ~147 characters; the sentences on either side stay; screen: the long-context strip in `RagScene.tsx` |
| 4 | AGES | 6 · 4:45 `q6-modern` | "Today's LLMs keep that skeleton, with three changes" | "Today's", and a count that is already short: RMSNorm, shared key-value heads (which Part 9 explains) and mixture-of-experts layers are widespread too. | "The LLMs built since keep that skeleton and swap parts. Three to know: the norm before each sub-layer, rotary embeddings for relative position, and a gated activation instead of ReLU." | re-voice ~183 characters; screen: "Today's LLMs keep the skeleton, with three changes" in `BlockScene.tsx` |
| 5 | AGES | 6 · 11:22 `r-random-host` | "A hosted reasoning model may refuse these settings; there, you steer with the prompt, a reasoning-effort setting and structured outputs." | Describes some 2025-26 vendors' API rules. The idea above it, what temperature and top-p do to the scores, does not date. | None needed; the answer already ends on "Keep it low for extraction, higher for brainstorming." | cut (free) |
| 6 | AGES | 6 · 11:31 `r-eval` | "perplexity for language modeling, BLEU for translation, ROUGE for summaries, exact match and F1 for extracted answers" | The pre-LLM list, with the method people actually use (rubrics, judges, human ratings on real inputs) as an afterthought. Part 10 answers the same question far better. | "And evaluation starts from the task: exact match where there's one right answer, and human ratings or a checked judge where there isn't. Word-overlap scores like BLEU and ROUGE miss meaning. Part ten does this properly." | re-voice ~219 characters |
| 7 | AGES | 10 · 5:41 `q4-loop` | "The Model Context Protocol, or MCP, is an open standard for exposing tools and data to models, so one integration serves many clients." | A named protocol inside an answer that does not need it. It may well last, but the loop, the budget and the permissions around it certainly will. | None needed; `q4-design` follows directly. | cut the sentence (free); screen: "MCP: one integration, many clients" in `AgentScene.tsx` |
| 8 | AGES | 0 · 0:06 `hook-now`<br>0 · 1:13 `llm`<br>1 · 0:17 `hook-round` | "Now it's just as often: design an assistant over our documents."<br>"Classical ML didn't leave when LLMs arrived"<br>"Language models didn't retire classical machine learning" | "Now" and "didn't leave" answer a worry of 2023 to 2026. The frequency claim ("just as often") has no source. The two kinds of prompt are durable. | "Just as fair: design an assistant over our documents. Or: this LLM feature is too slow and too expensive. Fix it." | re-voice ~113 characters; cut `hook-round` (free; see section 3); leave `llm`. Screen: "Now, just as often" in `HookScene.tsx` |
| 9 | AGES | 5 · 6:53 `q8-choice` | "well-tuned SGD with momentum often generalizes slightly better on vision" | The folklore of the ResNet years. Common transformer-era vision recipes use AdamW. I did not look for a recent head-to-head, so treat this as unverified and low priority. | "Adam is the usual default, and SGD with momentum still trains well in a quarter less memory." | re-voice ~92 characters; only if the beat is voiced anyway |
| 10 | AGES | 0 · 2:32 `series-count`<br>0 · 3:01 `practice`<br>6 · 9:04 `q13-miss`<br>10 · 9:18 `close-practice` | "The track's pages ask a hundred and sixty-seven questions."<br>"Every topic page has concept checks, five challenges run in the browser, and a hundred and ten multiple-choice questions cover the whole track."<br>"Search this track's hundred and sixty-seven answers by shared words"<br>"To find the rounds that still need work, try each page's concept checks, and the hundred and ten multiple-choice questions that close the track." | Counts of website content: wrong as soon as a question is added, and the 110 is said twice in the merged video. Ending Part 10 on "and how would you know?" is the better ending. | "Each part has a written page with practice questions, and some have challenges you can run." | re-voice ~91 characters; cut `close-practice` (free); in `q13-miss` say "Search the answers in this series" (~34 characters) |

Optional, not counted: Part 9's cache formula (2:04) assumes standard attention with key-value heads. Some models compress or skip the cache in other ways. One added sentence would keep the arithmetic safe: "Other designs shrink the cache differently, so redo this sum for the model in front of you." (~90 characters).

## 2. Age of AI: question by question

Rows follow the spoken numbering, so a beat that answers two questions together ("Questions three and four") is one row. Part 9's "five more levers" are not questions and are not judged.


### Part 1: Generalization and evaluation  (KEEP 12)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:38 | Explain the bias-variance trade-off, and its decomposition | **KEEP** | Which fix works for which error, measured. |
| 1:54 | What is overfitting, and how do you combat it? | **KEEP** | Reads learning curves, not a definition. |
| 2:34 | What is underfitting? | **KEEP** | Same curves, opposite diagnosis. |
| 3:03 | L1 versus L2 regularization? | **KEEP** | Ends in serving cost and correlated features. |
| 4:02 | Why split data into train, validation and test? | **KEEP** | Sixty-four on validation, fifty on test: unforgettable. |
| 4:49 | What is data leakage, and how do you prevent it? | **KEEP** | The strongest question in the track. This is the bug in plausible code. |
| 5:47 | What is k-fold cross-validation, and when do you use it? | **KEEP** | Grouped folds are the point. |
| 7:00 | What are precision, recall, and F1? | **KEEP** | Moves from formula to reviewer capacity. |
| 8:10 | What is ROC-AUC, and when does PR-AUC matter more? | **KEEP** | Base rate. |
| 9:00 | What is class imbalance, and how do you handle it? | **KEEP** | Shows what reweighting quietly breaks. |
| 10:16 | Early stopping (quick) | **KEEP** | The plateau caveat. |
| 10:37 | RMSE, MAE, R squared (quick) | **KEEP** | What each model then predicts. |

### Part 2: Models and how they learn  (KEEP 12, REFRAME 5, CUT 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:29 | How does gradient descent work? | **REFRAME** | Explanation of a loop an assistant writes. Reframe: "The loss is flat, or rising. What do you check?" The runs in questions one to three are the evidence. |
| 0:58 | Batch, stochastic and mini-batch | **REFRAME** | Same diagnosis question; the noise-against-cost comparison survives. |
| 1:45 | How do you choose the learning rate, and schedule it? | **KEEP** | A procedure with a readout. |
| 2:56 | How does logistic regression work? | **KEEP** | Baseline, weights you can read, threshold from cost. |
| 3:31 | Why cross-entropy over MSE for classification? | **KEEP** | The why is needed to spot the wrong loss. |
| 4:18 | Parametric versus non-parametric? | **KEEP** | Turned into a serving decision. |
| 4:51 | How does kNN work? | **KEEP** | Leads to approximate search, which retrieval uses. |
| 5:25 | How does an SVM work? | **REFRAME** | Rarely the right model now. Reframe: "Why not a kernel SVM here?" `svm-cost` is the answer. |
| 6:17 | What is feature scaling, and why does it matter? | **KEEP** | A silent failure, measured. |
| 7:08 | What is PCA, and what does it do? | **KEEP** | Variance is not signal. |
| 7:59 | What are ensembles? Bagging and boosting | **KEEP** | Sets up the next two. |
| 8:28 | Random forest versus a single tree? | **KEEP** | Why weaker trees do better together. |
| 8:59 | What is gradient boosting? | **KEEP** | Tree count as a latency budget. |
| 9:49 | Supervised, unsupervised, reinforcement (quick) | **CUT** | Three definitions. |
| 10:03 | Which loss for which problem? (quick) | **REFRAME** | A list. Reframe with one case: "Prices, with a few wild outliers. Which loss?" |
| 10:21 | k-means (quick) | **KEEP** | Names where it fails. |
| 10:40 | One-hot encoding (quick) | **KEEP** | The unseen category at serving time. |
| 11:01 | Feature engineering (quick) | **REFRAME** | A list. Reframe: "Here are five features from an assistant. Which one leaks?" |

### Part 3: Coding for machine learning  (KEEP 13, REFRAME 1, CUT 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:24 | Why does vectorization beat a Python loop? | **KEEP** | Also covers one call per row, the usual half-fix. |
| 1:13 | Cosine similarity in NumPy? | **KEEP** | The all-zero item that ranks first for everyone. Ideal as "what is wrong with this code?" |
| 1:56 | Top-k scores efficiently? | **KEEP** | Cost choice. |
| 2:30 | What is broadcasting? | **KEEP** | A wrong loss with no error. Ideal as "what is wrong with this code?" |
| 3:08 | Pairwise Euclidean distances? | **KEEP** | Memory, then rounding. |
| 3:54 | float32 versus float64? | **KEEP** | Keep, with the wording fix in row 2. |
| 4:43 | Why subtract the max in softmax? | **KEEP** | Numerical failure. |
| 5:32 | Mini-batching for training? | **KEEP** | The reseeding bug. |
| 6:06 | Shuffling features and labels together? | **KEEP** | Another silent one: 96% to 53%. |
| 6:28 | What is reservoir sampling? | **KEEP** | Proves it, and shows the shortcuts failing. |
| 7:26 | Hash maps (quick) | **REFRAME** | Keep the majority-class baseline; it is the useful half. |
| 7:40 | De-duplicate, keeping order (quick) | **CUT** | One-liner anyone can look up. |
| 7:54 | argmax and axes (quick) | **KEEP** | Check the shape. |
| 8:08 | Metrics from scratch (quick) | **KEEP** | Zero over zero. |
| 8:26 | kNN cost (quick) | **KEEP** | Where the time goes; overlaps Part 2 question seven. |

### Part 4: Statistics and probability  (KEEP 15, REFRAME 2)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:22 | Standard deviation versus standard error? | **KEEP** | On a real decision: ship it or not. |
| 1:06 | What does the Central Limit Theorem say? | **KEEP** | And what it does not cover. |
| 1:47 | Law of Large Numbers versus the CLT? | **KEEP** | Two sentences, enough. |
| 2:03 | What is a confidence interval, really? | **KEEP** | Forty out of forty: the interval that collapses. |
| 2:58 | What is bootstrapping? | **KEEP** | Resample the unit that was sampled. |
| 3:40 | What exactly is a p-value? | **KEEP** | The most common wrong answer, corrected. |
| 4:03 | What is hypothesis testing? | **KEEP** | Peeking gives 19%. |
| 4:41 | What is a permutation test? | **KEEP** | Pairing changes the verdict. Excellent. |
| 5:36 | Type I, type II, and power? | **KEEP** | Sized on a real lift. |
| 6:39 | What is selection bias? | **KEEP** | More data does not fix it. |
| 7:26 | What is maximum likelihood estimation? | **KEEP** | Ties the losses together. |
| 8:25 | What is Bayes' theorem? | **KEEP** | Base rates, and precision moving under you. |
| 9:11 | PMF versus PDF (quick) | **REFRAME** | Definition; keep "the height can pass one". |
| 9:29 | Distributions to know (quick) | **REFRAME** | A list. Reframe: "Support tickets per hour. Which distribution, and what would rule it out?" |
| 9:51 | Sampling methods (quick) | **KEEP** | Fine. |
| 10:08 | Covariance versus correlation (quick) | **KEEP** | The parabola with zero correlation. |
| 10:26 | Correlation is not causation (quick) | **KEEP** | Predicting versus deciding. |

### Part 5: Deep learning  (KEEP 12, REFRAME 2, CUT 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:23 | What is a perceptron? | **REFRAME** | History. Fold into question two, where XOR does the work. |
| 0:45 | Why non-linear activations? | **KEEP** | Same weights, with and without. |
| 1:18 | Sigmoid, tanh, ReLU | **KEEP** | Keep, with the GELU fix in row 1. |
| 2:11 | Backpropagation and the chain rule | **KEEP** | Cost, memory, and how to test it. |
| 3:10 | Vanishing and exploding gradients | **KEEP** | Cause, fix, what to log. |
| 4:18 | Weight initialization: Xavier versus He | **KEEP** | The symmetry failure. |
| 5:04 | Batch norm versus layer norm | **KEEP** | The batch of one that ignores its input: a serving bug. |
| 6:01 | SGD, Momentum, RMSProp, Adam | **KEEP** | Memory arithmetic. |
| 7:07 | Dropout, L2, early stopping | **KEEP** | Dropout left on, unseen by the dashboard: the best answer in the part. |
| 8:22 | How does a CNN work? | **KEEP** | Fine. |
| 8:54 | Why CNNs for images? | **KEEP** | Assumptions traded for data. One line that transformers now do vision too, given more data, would keep it honest. |
| 9:38 | Transfer learning (quick) | **KEEP** | What most teams do. |
| 9:53 | Softmax with cross-entropy (quick) | **KEEP** | Applied twice: a common bug with a number that gives it away. |
| 10:21 | What is an RNN, and why does it struggle? | **REFRAME** | Its value is explaining why attention won. Part 6 question seven repeats it. |
| 11:01 | LSTMs and GRUs | **CUT** | Gate-by-gate recall for models rarely chosen now. One sentence inside question fourteen is enough. |

### Part 6: NLP and LLMs  (KEEP 13, REFRAME 6)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:21 | What is tokenization, and why subwords? | **KEEP** | Argued as a trade-off, with counts. |
| 1:44 | Word embeddings: word2vec and GloVe | **REFRAME** | The comparison of two 2013-14 methods is recall. Keep "similar things land near each other" and ask it with question three. |
| 2:22 | Static versus contextual embeddings | **KEEP** | With its cost. |
| 2:53 | What is self-attention? | **KEEP** | The scaling experiment is good. |
| 3:42 | Multi-head attention | **REFRAME** | Mostly definition; "same cost as one wide head" is the useful line. |
| 4:12 | Describe the transformer architecture | **KEEP** | Keep, with the wording fix in row 4. |
| 4:59 | Why did transformers replace RNNs? | **REFRAME** | Settled history, told two minutes after Part 5 tells it. Reframe: "When would you still not use a transformer?" |
| 5:34 | Why is attention's cost a bottleneck? | **KEEP** | Finds where it starts to matter. |
| 6:16 | What is a context window? | **KEEP** | Why a big one does not retire retrieval. |
| 6:55 | Pretraining and its objectives | **REFRAME** | Recall. Fold into question eleven. |
| 7:20 | Pretraining versus fine-tuning | **KEEP** | Cost and purpose. |
| 7:48 | Parameter-efficient fine-tuning (LoRA) | **KEEP** | Counted. |
| 8:43 | What is RAG, and why use it? | **KEEP** | Shows retrieval failing on its own question. |
| 9:28 | RAG or fine-tuning? | **KEEP** | Knowledge against behavior. Durable. |
| 10:06 | Embeddings beyond the input (quick) | **KEEP** | Uses. |
| 10:20 | Hallucination (quick) | **KEEP** | Cause, then controls. |
| 10:38 | Prompting styles (quick) | **REFRAME** | Names of techniques. Reframe: "The prompt fails on one case in ten. What do you do next?" |
| 11:02 | Controlling randomness (quick) | **KEEP** | After the cut in row 5. |
| 11:31 | Evaluating an NLP model (quick) | **REFRAME** | See row 6: point to Part 10. |

### Part 7: ML system design  (KEEP 13, CUT 1)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:22 | Batch versus online inference? | **KEEP** | Freshness against cost. |
| 1:19 | What is training-serving skew? | **KEEP** | Off by one, sixty to forty-two, no error. |
| 2:18 | What is a feature store? Offline and online stores? | **KEEP** | Point-in-time joins. |
| 3:21 | Throughput versus latency, and batching | **KEEP** | Knows when waiting is pure loss. |
| 4:48 | What is model quantization? | **KEEP** | Compare answers, not averages. |
| 6:01 | Label collection and feedback loops | **KEEP** | The three ways the loop bends. |
| 6:45 | Sketch a fraud detection system | **KEEP** | Waits for chargebacks before training. |
| 7:42 | Sketch a recommender, and cold start | **KEEP** | Why two stages. |
| 8:59 | Offline versus online features (quick) | **CUT** | Questions two and three again. |
| 9:18 | Data validation (quick) | **KEEP** | Fine. |
| 9:34 | GPU versus CPU serving (quick) | **KEEP** | A case where the GPU loses. |
| 9:50 | Knowledge distillation (quick) | **KEEP** | The nine that looks like a three. |
| 10:10 | Reducing latency (quick) | **KEEP** | "Find where the time goes" first. |
| 10:28 | Scaling under variable load (quick) | **KEEP** | Fine. |

### Part 8: Shipping and monitoring models  (KEEP 10, REFRAME 3)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:25 | What is MLOps, versus DevOps? | **REFRAME** | Definition. Reframe: "The code hasn't changed and the model got worse. How?" The hook already asks it. |
| 1:03 | What do you version, and how do you version data? | **KEEP** | The lucky seed. |
| 2:16 | CI/CD for ML, and the evaluation gate | **KEEP** | Wins overall, loses a slice. |
| 3:24 | How do you monitor a model in production? | **KEEP** | What moves first. |
| 4:02 | Data drift versus concept drift | **KEEP** | The loud alarm was the harmless one. Excellent. |
| 5:29 | PSI, and drift without labels | **KEEP** | Including how the metric misleads. |
| 7:07 | Rolling out a new model safely | **KEEP** | The rollback catch is state. |
| 8:01 | A/B versus shadow testing | **KEEP** | What each can never show. |
| 8:48 | Model registry (quick) | **REFRAME** | Tool description; "rollback as a lookup" is the keeper. |
| 9:09 | Retraining triggers (quick) | **KEEP** | Fine. |
| 9:26 | Blue-green (quick) | **KEEP** | Fine. |
| 9:44 | Experiment tracking (quick) | **REFRAME** | Tool description. Reframe: "Nobody knows which run is in production. Now what?" |
| 9:58 | Packaging a model (quick) | **KEEP** | Fine. |

### Part 9: Serving LLMs  (KEEP 4)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:23 | Why split inference into prefill and decode? | **KEEP** | Diagnosis from the symptom. |
| 1:48 | What is the KV cache, and how large does it get? | **KEEP** | Whiteboard arithmetic that transfers to any model. |
| 3:22 | Continuous batching and PagedAttention | **KEEP** | Mechanism first, product name second. |
| 5:14 | What do quantization and speculative decoding trade? | **KEEP** | Which one costs quality, and which does not. |

### Part 10: Evaluating LLM systems  (KEEP 6)

| Time | Question | Verdict | Why, and how to reframe |
|---|---|---|---|
| 0:26 | How do you evaluate an LLM application? | **KEEP** | Five layers, and what to do when they disagree. |
| 2:01 | When can you trust an LLM as a judge? | **KEEP** | Checking the checker. |
| 3:39 | How do you evaluate a RAG system? | **KEEP** | Failure points at its cause. |
| 5:22 | What is an agent, and how does tool calling work? | **KEEP** | Compounding reliability, idempotent tools. |
| 7:07 | How do you evaluate an agent? | **KEEP** | Outcomes, trajectory, all-k-pass. |
| 8:19 | When should you not use an LLM? | **KEEP** | The right last question. |


**On the CUTs.** The quick-round ones (Part 2 `r-types`, Part 3 `r-dedup`, Part 7 `r-features`) move nothing but the `plan` line that counts them. "Question fifteen" on LSTMs is the last number in Part 5, so it can go too, if the plan line changes. Together they are about a minute and a half: tidying, not a priority. The REFRAMEs that matter most are the learning-rate trio (Part 2, questions one to three), RNNs (told twice), and the evaluation line.

### Gaps, ranked

1. **"The loss won't go down," or "it trains, and it's no good in production." Debug it.** Overfit one batch, check labels against inputs, compare with a trivial baseline, look at the gradient norm, check evaluation mode. The pieces are scattered over Parts 1, 3 and 5 and nobody is ever asked to use them in order. The natural form is reviewing an assistant's training script with three planted bugs, as the backend track's Part 7 does.
2. **Framing the problem before the model.** What is the label, what proxy are we optimizing, what is the baseline, what metric would the business accept, what does each error cost? Part 7 starts at batch or online, with the target already chosen. It is the part of the job AI leaves to people.
3. **Hosted model, your own deployment, or a small trained one?** Part 9 counts how many requests fit on eight GPUs but never turns that into cost per request or a break-even volume. The backend track does the token arithmetic; this one does not.
4. **Explaining and defending a prediction.** Calibration as a method, feature attributions and their limits, performance by group, privacy of training data. Part 10 mentions "explanations a regulator will accept" and Part 8 sets a floor on slices, but no question asks for either.
5. **Training that does not fit on one GPU.** Mixed precision, data parallel against sharding, resuming from a checkpoint. Part 5 has gradient checkpointing and optimizer memory; there it stops, while serving gets a whole part.

A smaller mismatch: Part 0 promises "NumPy and pandas" (0:35), and no part asks a pandas or SQL question.

### The LLM parts and the overview: what lasts

| Claim | Part | Durable or snapshot |
|---|---|---|
| Three rounds, four areas | 0 · 0:26 | **Durable.** This has described the job for years. |
| LLM design prompts are "just as often" asked | 0 · 0:06 | **Snapshot**, and unsourced. The prompt itself is durable. |
| What LLMs added: design, economics, evaluation, when not to | 0 · 1:13 | **Durable** list. The best framing in the overview. |
| Some rounds allow an assistant, so ask | 0 · 2:13 | **Durable** as advice. |
| Subwords trade vocabulary against length | 6 · 0:21 | **Durable** while models read tokens. |
| Attention's cost, and where it starts to dominate | 6 · 5:34 | **Durable** reasoning; the 25,000-token crossover belongs to the example. |
| Three changes since the original transformer | 6 · 4:45 | **Snapshot.** |
| RAG for knowledge, fine-tuning for behavior | 6 · 9:28 | **Durable.** |
| Some models refuse temperature | 6 · 11:22 | **Snapshot** of vendor APIs. |
| Prefill is compute-bound, decode is bandwidth-bound | 9 · 0:33 | **Durable** while text comes out one token at a time. |
| Cache size arithmetic; memory caps concurrency | 9 · 2:04 | **Durable method.** The numbers are one model on one GPU generation, and are presented as such. |
| Keep the batch full; throughput means nothing without a latency | 9 · 4:57 | **Durable.** |
| vLLM's two to four times | 9 · 4:43 | **Attributed history**, fine. |
| Quantization can cost quality where averages hide it; speculative decoding doesn't | 9 · 5:48 | **Durable.** |
| Five evaluation layers, rerun on every change | 10 · 0:26 | **Durable.** |
| Public benchmarks saturate and leak | 10 · 1:47 | **Durable.** True of every generation so far. |
| A judge is an instrument: swap the order, calibrate, recalibrate | 10 · 2:01 | **Durable.** The biases came from a 2023 paper; the method does not depend on them. |
| Start and end beat the middle | 10 · 5:00 | **Snapshot**, now model-dependent. |
| MCP | 10 · 5:41 | **Snapshot**, though a likely survivor. |
| Reliability compounds; repeat runs; require all k to pass | 10 · 6:37, 7:38 | **Durable.** Arithmetic. |
| When not to use an LLM | 10 · 8:19 | **Durable.** Cost and latency limits will move; the question won't. |

## 3. As one merged video

| Time | Quote | Problem | Fix |
|---|---|---|---|
| 0 · 2:32 `series-count` | "The track's pages ask a hundred and sixty-seven questions. This video answers one. Ten more answer the rest, each once, and a question two pages share is answered once for both." | There are no other videos | "This part answers one question. The ten after it answer the rest, each once." re-voice ~76 characters |
| 0 · 1:56 `llm-not-when`, 10 · 9:00 `q6-why` | "It's the question that separates candidates who've shipped from those who've only prototyped." / "This is the question that separates candidates who have shipped from those who have only prototyped." | The same line opens and closes the video, with the same list of cases | Cut `llm-not-when` in Part 0 (free; its three topics in `LlmScene.tsx` need new cues); keep the payoff in Part 10 |
| 0 · 3:10 `next`, then 1 · 0:17 `hook-round` | "the first thing an ML round still tests is whether a model works on data it hasn't seen." / "the first thing an ML round still tests is whether a model works on data it hasn't seen." | Word for word, under half a minute apart | Cut `hook-round` (free) |
| 4 · 10:48 `next`, then 5 · 0:00 `hook` | "Minimizing log loss is maximum likelihood, and a deep network does it with millions of weights." / "Training a deep network is still maximum likelihood" | Same idea twice | In `next` keep only "Next: deep learning." cut (free) |
| 6 · 11:51 `next`, then 7 · 0:00 `hook` | "a model in a notebook isn't a product yet" / "A model that wins in a notebook is still just a file. To be a product" | Same | keep only "Next: ML system design, the system around it." cut (free) |
| 7 · 10:47 `next`, then 8 · 0:00 `hook` | "the world it learned from keeps changing" / "The world it learned from did" | Same | keep only "Next: shipping and monitoring models." cut (free) |
| 8 · 10:20 `next`, then 9 · 0:10 `hook-cost` | "generation is slow and memory-hungry" / "That's why generation is slow, and why it's hungry for memory." | Same, and it gives away the hook | keep only "Next: serving LLMs." cut (free) |
| 9 · 7:44 `next`, then 10 · 0:00 `hook` | "fast and cheap isn't enough if you can't tell whether the answers are good" / "It's fast now, and cheap. Is it any good?" | Same | keep only "Next: evaluating LLM systems." cut (free) |
| 5 · 10:27 `q14-a` to 10:51, then 6 · 5:05 `q7-a` | "long-range patterns are forgotten" / "slow to train, and forgetful over distance" | Why RNNs struggle is answered in full twice, in neighboring parts | Cut `q7-a` and `q7-grad` (free) and open the answer on `q7-tf` |
| 6 · 0:34 `q1-word`, 6 · 0:52 `q1-char`, 6 · 1:08 `q1-piece` | "Build one from this track's seven other pages, three thousand words, and read the NLP page with it" / "they make the page five times as long" / "averages one point four tokens a word on this page" | "This page" does not exist in a video, and the counts change when the pages do | "Build one from seven written chapters of this track, three thousand words, and read an eighth with it: …", then "that chapter" for "the page" and "this page". Three sentences, re-voice ~510 characters. Low priority |
| 2 · 5:53 `svm-cost`, 3 · 0:29 `q1-time` | "measured once in the browser's Python" / "Timed once, in the browser's Python" | "The browser's Python" means nothing off the website | Say "timed once" and leave the runtime to the on-screen note. re-voice, low priority |
| 7 · 9:50 `r-distill`, 9 · 7:11 `r-distill` | "Knowledge distillation trains a small student to match a large teacher" / "Distillation: train a small model to imitate the large one on a narrow task." | Defined twice | Cut the second (free), unless the "five more levers" count matters: that line would then need re-voicing |
| 10 · 3:09 `q2-cal`, on screen | "Worked through on the Data Scientist track" | Sends the viewer to another video without naming it | Drop the note, or name the part. screen only |

"The page's" is spoken in Parts 1, 2, 4 and 5 fifteen times, and printed in about a dozen scenes (`RegScene`, `CvScene`, `LeakScene`, `CeScene`, `LogitScene`, `PcaScene`, `ScaleScene`, `ActScene`, `CnnScene` and others). Change 10 covers the voice; the screens can say "This run" for free.

Checked and correct: every "Next:" names the part that follows, the part list at 2:45 matches the order, and the back-references by question number all point inside their own part.
