# NaturalLanguageProcessing: what changed

Videos changed: Nlp-1, Nlp-2, Nlp-3, Nlp-4, Nlp-5. The deep dives (Nlp-2-1, Nlp-3-1) needed nothing. "Free" means the sentence was cut from a take already recorded.

## Spoken

| Video | Beat | Was | Now | Why |
| --- | --- | --- | --- | --- |
| Nlp-1 | nlp, nlp-turns | "Natural language processing, NLP for short, closes that gap. It turns unstructured text into structure a program can compute with." | "Natural language processing, NLP for short, closes that gap." (free) "It turns text into structure a program can compute with, and sometimes back into text again." | AGES: NLP also writes and translates |
| Nlp-1 | why (new scene) | nothing | "You could hand most of this to a large language model. So why learn the older tools? They're fast, and cheap enough for millions of documents. They give the same answer every time, and you can see how they got it. And they set the score a bigger model has to beat." | The report's first change |
| Nlp-1 | ambig-in | "Part of what makes that hard is ambiguity." | "Whichever you use, text is hard. And part of what makes it hard is ambiguity." | "That" pointed at a beat that no longer comes just before it |
| Nlp-1 | answer, answer-count, answer-name | "You know it's the trophy. A computer has no idea. That's referential ambiguity." | "You know it's the trophy." (free) "A program that only counts words has no idea." "That's referential ambiguity." (free) | NOW: language models do resolve this one |
| Nlp-1 | reasons | "Contractions and punctuation are why we tokenize, and casing is why we lowercase." | "Contractions and punctuation are why we tokenize: we cut the text into words and marks, called tokens. Casing is why we lowercase." | The cut below took away the only place "token" was explained |
| Nlp-1 | split-in, split, pieces, glued, tokens, fixed, real | Splitting a second sentence on spaces, against NLTK (46 seconds) | cut | Nlp-1's opening and Nlp-2 both show it |
| Nlp-1 | do-in | "So what does an NLP system actually do?" | "So what does a classic NLP system actually do?" | NOW |
| Nlp-1 | learning, opaque | "Or it can be learned from labeled examples. That's powerful, but opaque." | "Or it can be learned, from labeled examples, or from a huge amount of plain text, the way large language models are." "That's powerful, but opaque." (free) | NOW |
| Nlp-1 | order | "Here's the lesson's tiny test: ..." | "Here's a tiny test: ..." | "The lesson" |
| Nlp-1 | next | "Every one of these steps works on tokens. So the first step of the pipeline is deciding where one word ends." | cut | Nlp-2 opens on it |
| Nlp-2 | llm-tokens (new) | nothing | "Large language models use tokens too. Theirs are often smaller, just pieces of a word, but the idea is the same." | The report's ninth change |
| Nlp-2 | define, count | "They're called stopwords. NLTK's English list has a hundred and ninety-eight of them." | "They're called stopwords." (free) "NLTK's English list has about two hundred of them." | AGES: the list is revised |
| Nlp-2 | next | "With the words clean, the next thing to do is count them." | cut | What follows is Nlp-2-1, and Nlp-3 opens on the same words |
| Nlp-3 | lemma, untouched, tagfirst, even, recipe | The lemmatizer that takes every word for a noun, and tagging first | cut | Third telling; Nlp-2 teaches it and Nlp-2-1 goes deep |
| Nlp-3 | next | "But a model wants numbers, not lists of words. So next, we'll turn text into features." | cut | What follows is Nlp-3-1, and Nlp-4 opens on the same words |
| Nlp-4 | measure (new scene) | nothing | "To score a classifier, count two things. Of the reviews it called negative, how many really were? And of the ones that really were negative, how many did it catch? That's precision, and recall." | The report's eighth change |
| Nlp-4 | learn | "When it falls short, models learn from labeled examples. But they still tokenize, clean and count, just like this unit did." | "If the rules fall short, train a classifier on labeled examples, or ask a large language model. Then score them all on the same reviews. If the big model barely wins, keep the small one." | NOW: wrong of transformers |
| Nlp-4 | next | "And many of these ideas are much older than they look. IDF dates from ..." | cut | Nlp-5 opens on it |
| Nlp-5 | name, passed | "He called it the imitation game. We call it the Turing test, and every chatbot since has been chasing it." | "He called it the imitation game." (free) "We call it the Turing test. In a study published in twenty twenty-six, judges picked one chatbot over the real person seventy-three percent of the time." | NOW. Source: Jones and Bergen, PNAS, May 2026, doi 10.1073/pnas.2524472123 |
| Nlp-5 | turing-out | "Four years later, a demo made that goal look close." | "But just four years after Turing's paper, a demo already made that goal look close." | It now follows a sentence about 2026 |
| Nlp-5 | emma, tail | The Emma counts, told again | cut | Third telling; Nlp-3 and Nlp-3-1 have it |
| Nlp-5 | sparck-out | "The last story jumps ahead four decades." | "The next story jumps ahead four decades." | NOW |
| Nlp-5 | transformer (new scene) | nothing | "But every word still got only one point, whatever the sentence around it. In twenty seventeen, a team at Google published the transformer. It reads each word in light of the words around it, so a river bank and a savings bank stop being the same point. Large language models are built on it." | The report's third change. Source: arXiv 1706.03762 |

About 1,955 characters voiced by Hope.

## On screen only

- Nlp-1: Fig. 1 "One sentence, three questions"; the rules table adds "or a huge amount of plain text" and "about 200 words"; "One sentence, through five steps"; "A tiny test, in two orders". Figures renumbered.
- Nlp-2: under the tokens, "In a large language model, strawberry is three tokens", with st, raw and berry below it, read from the Llm series' own measurements. The big 198 is "About 200". The closing "Next" line is gone.
- Nlp-3: a highlighter steps along the tagged words where the lemmatizer scene was. Figures renumbered.
- Nlp-4: eleven labels lose "the lesson's" ("A lexicon: two word lists", "The naive counter, on three reviews", "The textbook formula", ...). New Fig. 19 (twelve reviews, precision and recall) and Fig. 20 (three classifiers' scores, drawn as an illustration with no numbers and labelled so).
- Nlp-5: Zipf's table keeps its first rows, with "At the very top, the fit is rough. Across the whole book, the line holds." since the voice no longer says it. The timeline carries 2017. "All eight stories". The Turing scene closes on the 2026 result with its credit.

## Not applied, and why

- Taking the deep dives out of the merged video: the task says they stay.
- Nlp-4 `sklearn` and the smoothing lines: the report says leave.
- "Only English" and "vectors that carry meaning": listed as gaps, out of scope.
- The report's "a team mostly at Google" is "a team at Google": plainer, and true of the paper's authors as credited.
- The timeline in Nlp-5 still marks "today" at 2026. The report did not name it, so it is left. It will read as old in a few years.
- The Turing study is not called GPT-4.5 in the voice: no model names.

## Pages that now disagree (content/ was not edited)

- `content/courses/natural-language-processing-python/interesting-discussions.mdx:248` "The last story points beyond this course. In 2013, ..." The video has one more story. Suggested, at the end of that section: "In 2017 a team at Google published the **transformer**, which reads each word in light of the words around it, so a river bank and a savings bank stop sharing one point. Large language models are built on it."
- The same page, lines 25-26: "Every chatbot, assistant, and sentiment model since has been chasing some slice of that goal." Suggested, after it: "In a study published in 2026, judges picked one chatbot over the real person 73% of the time (Jones and Bergen, *PNAS*)."
- `content/courses/natural-language-processing-python/next-steps.mdx:73-75` says transformers "still tokenize and normalize text as a first step". The video no longer says learned models clean text. Suggested: "Every modern approach, TF-IDF models, spaCy pipelines, even giant transformers, still **tokenizes text** as a first step."
