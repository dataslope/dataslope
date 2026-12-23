import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "Why text is hard" (16:9), Unit 1 of Natural Language
 * Processing with Python, the course's first video. One argument in three
 * parts, after content/courses/natural-language-processing-python/
 * what-is-nlp.mdx and the-nlp-pipeline.mdx:
 *
 *   1. Text is unstructured, ambiguous and messy ("hook" to "do-in"): the
 *      lesson's opening sentence and its questions, the flat string a
 *      computer gets, what NLP is for; why learn these tools when a large
 *      language model could do most of it ("why");
 *      lexical, structural and referential ambiguity on the lesson's own
 *      examples; and the five kinds of mess. Splitting on spaces against a
 *      tokenizer is Unit 2's opening, so it is only named here.
 *   2. What an NLP system does ("layers" to "pipe-in"): structure added in
 *      layers, processing that is not understanding, and rules against
 *      learning, briefly.
 *   3. The pipeline ("pipeline" to "silent"): the lesson's sentence through
 *      its five steps, preprocessing against analysis (the lesson's names for
 *      the two halves; "cleaning" is left to step 3), and the lesson's proof that
 *      order matters. It ends there: Unit 2 opens on its own question, where
 *      one word ends.
 *
 * Every animation in the scenes is cued to a word below, so edit freely: a cue
 * whose word disappears throws in the Studio rather than silently drifting.
 *
 * Facts. Every token, list and count on screen is what NLTK 3.9.4 returned
 * when measure.py ran the lessons' own code (measurements.json; data.ts reads
 * it), and measure.py checks each printed line against the site's own
 * prepopulated output (lib/generated/block-outputs.json):
 *   - The opening sentence is what-is-nlp's: "I can't believe Dr. Smith's
 *     startup raised $2.5M, it's unreal!", 62 characters ("sixty-two"). The
 *     three questions are the lesson's, shortened for the ear. Its tokens
 *     under "structure a program can compute with" are word_tokenize's 16,
 *     and "sixteen" reads them back as the answer: can't in two (ca, n't),
 *     Dr. kept whole, the dollar sign alone. That beat also introduces NLTK
 *     at its first use.
 *   - "turn unstructured text into structure a program can compute with" and
 *     the definition of NLP are what-is-nlp's; "back into text again" is the
 *     other half of the field, writing and translating.
 *   - Why learn the older tools: the reasons given are ones that do not
 *     depend on a product or a year (cost at volume, speed, the same answer
 *     every time, a rule you can read, a baseline). Fig. 4 draws them, not
 *     measures them: its token row is word_tokenize's own cut of "can't",
 *     and its rule is the one that makes it (the Treebank tokenizer splits
 *     before n't). The two bars stand for no scores.
 *   - "A program that only counts words has no idea" which "it" the trophy
 *     sentence means. Trained language models do resolve such sentences
 *     (Kocijan et al., "The Defeat of the Winograd Schema Challenge", 2022),
 *     so the line says which kind of program.
 *   - The three ambiguities ("bank", "I saw the man with the telescope", the
 *     trophy and the case) and the five kinds of mess (contractions,
 *     punctuation, casing, morphology, multi-word units) are the lesson's
 *     own examples. For casing the video takes the lesson's "a word
 *     capitalized only because it starts a sentence", which lowercasing
 *     fixes, not its "Apple the company vs. apple the fruit", which
 *     lowercasing merges. The lesson leads with "lead" and adds "bank"; the video
 *     takes "bank", because spoken, "lead" the metal and "lead" the verb
 *     sound different and the ear would resolve what the eye cannot.
 *     "reasons" and "roots" read out the lesson's "Every one of these is a
 *     reason a later page exists": the step tags in Fig. 5 are the ones the
 *     lesson names (tokenization, case folding, stemming and lemmatization)
 *     plus n-grams for multi-word units, the
 *     course's ngrams.mdx and pos-tagging.mdx ("New York" as a unit whose
 *     meaning lives in the combination).
 *   - The layers are what-is-nlp's diagram (characters, tokens, normalized
 *     tokens, tagged tokens, patterns and counts), every layer on the same
 *     three words (the counts box counts those three); "count, match and
 *     transform" and the spam filter are its callout; rules against learning
 *     is its table.
 *   - The pipeline: "The Cats are RUNNING quickly, and the dogs are barking
 *     loudly!" through the lesson's five steps: 13 tokens, 13 lowercased, 11
 *     cleaned, 6 after stopwords (five dropped: the, are, and, the, are),
 *     then cat, running, quickly, dog, barking,
 *     loudly. "running" and "barking" stay as they are because the
 *     lemmatizer reads every word as a noun unless told otherwise; told
 *     "verb", it gives run and bark (measure.py's asVerb). The video says so
 *     in one clause ("running"); the deep dive on lemmatizing with a part of
 *     speech, and Unit 2, take it further. `tokens = [t.lower() for t in tokens]`
 *     is the lesson's own case-folding line.
 *   - Order: "The The THE end is near". Lowercase then filter gives end,
 *     near; filter then lowercase gives the, the, the, end, near (all three
 *     survive, which is what the page prints, and what the lesson's caption
 *     and prose now say; they once said one survived). NLTK's English list
 *     has 198 words, all lowercase.
 *
 * Written for Hope's voice, upbeat and clear: short spoken sentences, no
 * symbols or parentheses, numbers as words, contractions, questions the next
 * sentence answers.
 */
export const script: NarrationScript = {
  id: "nlp-why-text-is-hard",
  voice: "hope",
  // The series intro plays first; its lead-in lives in editorial/intro.ts.
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── Part 1. Text is unstructured ──────────────────────────────────────
    { id: "hook", scene: true, text: "Here's an easy question. How many words are in this sentence?", pauseAfter: 0.8 },
    {
      id: "questions",
      text: "Is can't one word, or two? Does the period after Doctor end the sentence? Is the dollar sign a word?",
      pauseAfter: 0.9,
    },
    { id: "human", text: "You read it in a second. A computer gets one flat string of sixty-two characters.", pauseAfter: 0.7 },
    {
      id: "implied",
      text: "Nothing in it says where a word starts, where a sentence ends, or what any of it means.",
      pauseAfter: 0.9,
    },
    { id: "nlp", text: "Natural language processing, NLP for short, closes that gap." },
    {
      id: "nlp-turns",
      text: "It turns text into structure a program can compute with, and sometimes back into text again.",
      pauseAfter: 1.0,
    },
    {
      id: "sixteen",
      text: "NLTK, the Python toolkit this course uses, says sixteen: can't becomes two, Doctor keeps its period, and the dollar sign stands alone.",
      pauseAfter: 0.9,
    },

    {
      id: "why",
      scene: true,
      text: "You could hand most of this to a large language model. So why learn the older tools? They're fast, and cheap enough for millions of documents. They give the same answer every time, and you can see how they got it. And they set the score a bigger model has to beat.",
      pauseAfter: 0.9,
    },
    { id: "ambig-in", text: "Whichever you use, text is hard. And part of what makes it hard is ambiguity." },

    {
      id: "ambiguity",
      scene: true,
      text: "Language is full of it, and we resolve it so easily that we rarely notice.",
      pauseAfter: 0.6,
    },
    {
      id: "lexical",
      text: "One word can mean two things. A bank is the side of a river, or a place for money. That's lexical ambiguity.",
      pauseAfter: 0.9,
    },
    {
      id: "structural",
      text: "One sentence can group two ways. I saw the man with the telescope. Did I use it, or was he holding it? That's structural ambiguity.",
      pauseAfter: 0.9,
    },
    {
      id: "referential",
      text: "And a word can point two ways. The trophy didn't fit in the case because it was too big. What was too big?",
      pauseAfter: 0.8,
    },
    { id: "answer", text: "You know it's the trophy." },
    { id: "answer-count", text: "A program that only counts words has no idea.", pauseAfter: 0.5 },
    { id: "answer-name", text: "That's referential ambiguity.", pauseAfter: 0.9 },
    { id: "mess-in", text: "Real text is also messy in plainer ways." },

    { id: "contractions", scene: true, text: "Contractions hide words. Don't is do, and not.", pauseAfter: 0.6 },
    { id: "period", text: "One period ends a sentence, shortens Doctor, and marks a decimal point.", pauseAfter: 0.6 },
    { id: "casing", text: "A capital letter at the start of a sentence doesn't make a new word.", pauseAfter: 0.6 },
    { id: "forms", text: "Run, runs, running and ran are four spellings of one idea.", pauseAfter: 0.6 },
    { id: "units", text: "And New York is one place, written as two words.", pauseAfter: 0.8 },
    {
      id: "reasons",
      text: "Contractions and punctuation are why we tokenize: we cut the text into words and marks, called tokens. Casing is why we lowercase.",
      pauseAfter: 0.6,
    },
    {
      id: "roots",
      text: "Word forms are why we stem or lemmatize, reducing each to a root. And multi-word units are why we count runs of words, called n-grams.",
      pauseAfter: 0.9,
    },
    { id: "do-in", text: "So what does a classic NLP system actually do?" },

    // ── Part 2. What an NLP system does ───────────────────────────────────
    { id: "layers", scene: true, text: "It adds structure in layers. Characters become tokens.", pauseAfter: 0.8 },
    {
      id: "layers-up",
      text: "Tokens get normalized, tagged with their part of speech, and turned into counts and patterns.",
      pauseAfter: 0.9,
    },
    {
      id: "understand",
      text: "None of this understands the text. It counts, matches and transforms. A spam filter scores words without knowing what they mean.",
      pauseAfter: 0.9,
    },
    {
      id: "rules",
      scene: true,
      text: "A step can follow rules that write down what people already know, like a list of stopwords, the little words to skip.",
      pauseAfter: 1.0,
    },
    { id: "readable", text: "Rules need no training data, and you can read exactly why they did what they did.", pauseAfter: 0.8 },
    {
      id: "learning",
      text: "Or it can be learned, from labeled examples, or from a huge amount of plain text, the way large language models are.",
      pauseAfter: 0.5,
    },
    { id: "opaque", text: "That's powerful, but opaque.", pauseAfter: 0.8 },
    { id: "course", text: "This course sticks to rules and counts, where the intuition lives.", pauseAfter: 0.8 },
    { id: "pipe-in", text: "And rules like these run in a pipeline." },

    // ── Part 3. The pipeline ──────────────────────────────────────────────
    {
      id: "pipeline",
      scene: true,
      text: "A pipeline is a fixed sequence of steps, where each step's output is the next step's input.",
      pauseAfter: 0.9,
    },
    { id: "tokenized", text: "Tokenizing this sentence gives thirteen tokens, punctuation included.", pauseAfter: 0.6 },
    { id: "lowercased", text: "Lowercasing folds the capitals away.", pauseAfter: 0.6 },
    { id: "cleaned", text: "Cleaning drops the comma and the exclamation mark. Eleven left.", pauseAfter: 0.6 },
    { id: "stopped", text: "Removing stopwords drops five little words. Six left.", pauseAfter: 0.6 },
    { id: "lemmatized", text: "And lemmatizing turns cats into cat, and dogs into dog.", pauseAfter: 0.6 },
    { id: "running", text: "Running and barking stay as they are: nobody told the lemmatizer they're verbs.", pauseAfter: 0.9 },
    {
      id: "list",
      text: "After tokenizing, each step is one Python list comprehension. The code is easy. Choosing the steps is the hard part.",
      pauseAfter: 0.9,
    },
    { id: "cleaning", scene: true, text: "Those are the preprocessing steps, and every project picks from the same toolbox.", pauseAfter: 0.7 },
    {
      id: "analysis",
      text: "Analysis comes after: counting, tagging, building features. It depends on your goal, and so should the preprocessing, because most of its steps are optional.",
      pauseAfter: 0.9,
    },
    { id: "order-in", text: "The order you run them in matters, too." },

    {
      id: "order",
      scene: true,
      text: "Here's a tiny test: the word the, written three ways, followed by end is near.",
      pauseAfter: 0.7,
    },
    { id: "order-a", text: "Lowercase first, then remove stopwords, and every the is gone. End, near.", pauseAfter: 0.9 },
    {
      id: "order-b",
      text: "Remove stopwords first, and all three slip through. The stopword list is all lowercase, and none of the three is.",
      pauseAfter: 0.9,
    },
    { id: "silent", text: "Nothing crashed. You just got a list that looks fine, and is wrong. Order bugs are silent." },
  ],
};
