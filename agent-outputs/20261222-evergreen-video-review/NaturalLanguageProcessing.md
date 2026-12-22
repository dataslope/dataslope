# Natural Language Processing with Python: will it last?

Seven videos, 38:08. Read end to end, with the on-screen text and `measurements.json`.

**Verdict.** Yes, it still makes sense as an introduction, and the facts about text (ambiguity, tokens, Zipf, n-grams, TF-IDF) will not date. But it never says the words "large language model", and its reasons for learning the classical methods arrive in one line at the end of Nlp-4 and one at the end of Nlp-5, more than half an hour after a viewer has started wondering. About a minute of new narration, mostly in the first minute of Nlp-1 and at the end of Nlp-5, fixes that.

## Does it say why the classical methods still matter?

Barely, and late. These are the only three places:

- Nlp-1-WhyTextIsHard [3:38 readable] "Rules need no training data, and you can read exactly why they did what they did."
- Nlp-4-TextToFeatures [6:53 baseline] "Still, a rule-based baseline is worth building first. It's fast, it needs no training data, and it gives you a score to beat."
- Nlp-5-History [4:50 layers] "Word vectors still start from tokens. Search still leans on IDF. Language models still guess the next word."

All three are good. What is missing is the comparison the viewer has in mind: why do this instead of asking a chatbot? The durable reasons are cost at volume, speed, the same answer every time, being able to see why, and having a baseline. None of those depends on a product.

## The ten most valuable changes, ranked

1. **Answer "why not just ask an LLM?" in the first minute.** A new beat after Nlp-1 [0:25 nlp]: "You could hand most of this to a large language model. So why learn the older tools? They're fast and cheap enough for millions of documents, they give the same answer every time, and you can see why. They're also the score a bigger model has to beat." (~251 characters and one scene).
2. **Fix the last word on learned models**, Nlp-4 [7:02 learn]. It is the one line a practitioner would call wrong, and its replacement gives the course's best advice: start with the baseline, and make the big model earn its place.
3. **Finish the history.** A new beat after Nlp-5 [4:36 great]: "In twenty seventeen, a team mostly at Google published the transformer. It reads each word in light of all the others, so a river bank and a savings bank stop being the same point. Large language models are built on it." (~219 characters and one scene), and the one-word fix at [4:10 sparck-out]. The timeline graphic needs a 2017 mark (`nlp-history/timeline.tsx:16` runs from 1930 to 2030, so there is room).
4. **Update the Turing test line**, Nlp-5 [2:07 name].
5. **Fix the trophy line**, Nlp-1 [1:24 answer]. It contradicts the LLM series.
6. **Leave the two deep dives out of the merged cut** (Nlp-2-1 and Nlp-3-1). A change to `video/src/series.ts`, free. It repairs both broken hand-offs and removes the third telling of the lemmatizer and of Zipf's law. 38:08 becomes 32:53.
7. **Name the learned route properly**, Nlp-1 [3:44 learning], and say "classic" at [3:03 do-in].
8. **Say how to score a classifier.** Nlp-4 tells viewers to measure at [1:30 ablate] and to beat a score at [6:53 baseline], but never says with what. A new beat after [6:53 baseline]: "To compare them, count two things: of the reviews it called negative, how many really were, and of the really negative ones, how many it caught. That's precision and recall." (~173 characters).
9. **Connect these tokens to the ones they've heard of.** After Nlp-2 [1:00 token-kinds]: "Large language models cut words into smaller pieces than this, but the idea is the same." (~88 characters).
10. **Drop "the lesson's"**, in Nlp-1 [2:21 split] and [5:08 order] and on about 13 labels (below).

The replacement lines in the tables come to about 929 characters of re-voicing, and the four new beats to about 731.

## NOW: wrong or out of date today (6)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| NOW | Nlp-1-WhyTextIsHard [1:24] | answer | "You know it's the trophy. A computer has no idea." | Language models have answered these pronoun puzzles with better than 90% accuracy since 2019 ([Kocijan et al., The Defeat of the Winograd Schema Challenge](https://arxiv.org/abs/2201.02387)). The site's own Llm-2 [3:18 trophy] shows a model resolving this same sentence. | You know it's the trophy. A program that only splits and counts words has no idea. That's referential ambiguity. | re-voice ~112 characters |
| NOW | Nlp-1-WhyTextIsHard [3:03] | do-in | "So what does an NLP system actually do?" | The answer that follows (tokenize, normalize, tag, count) describes a classic system. Most current ones skip everything after tokenizing. One word fixes it. | So what does a classic NLP system actually do? | re-voice ~46 characters |
| NOW | Nlp-1-WhyTextIsHard [3:44] | learning | "Or it can be learned from labeled examples. That's powerful, but opaque." | Leaves out the way most NLP is now done: a model trained on raw text, then given instructions. | Or it can be learned, from labeled examples, or from a huge amount of plain text, the way large language models are. That's powerful, but opaque. | re-voice ~145 characters |
| NOW | Nlp-4-TextToFeatures [7:02] | learn | "But they still tokenize, clean and count, just like this unit did." | True of a bag-of-words classifier. Not true of transformers, which take raw text in subword pieces and don't drop stopwords, stem or count. The course's own next-steps.mdx:74-76 says they only tokenize and normalize, and that the details differ. | When it falls short, train a classifier on labeled examples, or ask a large language model. Then score them all on the same reviews. If the big model barely wins, keep the small one. | re-voice ~182 characters |
| NOW | Nlp-5-History [2:07] | name | "We call it the Turing test, and every chatbot since has been chasing it." | One has been reported as catching it: judges took GPT-4.5, told to play a persona, for the human 73% of the time ([PNAS, May 2026, press release](https://www.eurekalert.org/news-releases/1128875); [preprint](https://arxiv.org/abs/2503.23674)). It makes the video's ending, fluent text isn't understanding, stronger. | He called it the imitation game. We call it the Turing test. In twenty twenty-six, a study reported a chatbot that judges took for the human seventy-three percent of the time. | re-voice ~175 characters |
| NOW | Nlp-5-History [4:10] | sparck-out | "The last story jumps ahead four decades." | The history of the field stops in 2013. It never says transformer or large language model, which is where every viewer thinks the story ends. Goes with the new beat in change 3. | The next story jumps ahead four decades. | re-voice ~40 characters |

## AGES: true today, will date (4)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| AGES | Nlp-1-WhyTextIsHard [0:25] | nlp | "It turns unstructured text into structure a program can compute with." | Half the field: NLP also writes, translates and answers. A viewer whose idea of NLP is a chatbot will think this is the wrong video. | Natural language processing, NLP for short, closes that gap. It turns text into something a program can compute with, and sometimes back into text again. | re-voice ~153 characters |
| AGES | Nlp-2-CleaningText [4:17] | define | "NLTK's English list has a hundred and ninety-eight of them." | Counted in NLTK 3.9.4. The list has been revised before (I recall 179 in older releases; not re-checked). | They're called stopwords. NLTK's English list has about two hundred of them. | re-voice ~76 characters |
| AGES | Nlp-2-1-LemmasAndTags [0:00] | hook | "Ask NLTK's lemmatizer for the dictionary form of running, and you get running back." | The whole 2:50 is about one library's default and lookup rules. The durable idea, a lemma needs the part of speech, is already in Nlp-2 [6:34 noun] to [6:57 know]. Fine as an extra on the lesson page. | none | cut from the merged video |
| AGES | Nlp-4-TextToFeatures [4:53] | sklearn | "Scikit-learn's default smooths it and adds one, so the word the never reaches zero." | A library default, stable for years. Low priority: worth keeping, because anyone who runs the code will hit it. | none | leave, or cut with [5:03 sklearn-why] and [5:08 sklearn-top] |

NLTK runs through the whole course. That is proportionate: it is the course's toolkit, it is old and stable, and the lines teach ideas that any tokenizer or tagger shares. I flagged it only where the library's own default is the lesson.

## FINE: dated but attributed (9)

Zipf in the 1930s, Shannon 1948, Turing 1950, Georgetown and IBM 1954, the committee twelve years later, ELIZA 1966, Spark Jones 1972, Porter 1980, word2vec 2013. The three-ideas line at Nlp-5 [0:10 age] says "over fifty" and "over ninety", so it stays true.

## As one merged video

| Where | What happens | Fix |
| --- | --- | --- |
| Nlp-2-CleaningText [7:30 next] "With the words clean, the next thing to do is count them." | What plays next is Nlp-2-1, on lemmas. Then Nlp-3-CountingWords [0:00 hook] "Once your words are clean, the next thing to do is count them." says it again. | Change 6, and cut Nlp-2's beat, free |
| Nlp-3-CountingWords [6:44 next] "So next, we'll turn text into features." | What plays next is Nlp-3-1, on Zipf's law. | Change 6 |
| Nlp-2 [6:34 noun] to [6:45 pos]; Nlp-2-1 [0:00 hook] to [0:11 noun] and [1:40 tagger] to [2:41 close]; Nlp-3 [4:09 lemma] to [4:37 recipe] | The lemmatizer that treats everything as a noun, three times, the last two with the same sentence, "the runners were running and they had eaten well". | Change 6. If still too much, cut Nlp-3 [4:09 lemma] to [4:37 recipe], free |
| Nlp-3 [1:22 book] to [1:54 grows]; all of Nlp-3-1; Nlp-5 [0:21 zipf] to [0:46 tail] | Zipf's law on Emma, three times. | Change 6, and cut Nlp-5 [0:39 emma] and [0:46 tail], free |
| Nlp-1 [0:35 sixteen] and [2:17 split-in] to [2:57 real]; Nlp-2 [0:08 sentence] to [0:55 token] | Splitting on spaces against NLTK's tokenizer, on three different sentences. | Cut Nlp-1 [2:17 split-in] to [2:57 real], 46 seconds, free. [3:03 do-in] follows cleanly |
| Nlp-1-WhyTextIsHard [5:39 next] "So the first step of the pipeline is deciding where one word ends." | Nlp-2-CleaningText [0:00 hook] "Every text pipeline starts with one small decision: where does one word end, and the next one begin?" | Cut Nlp-1's beat, free |
| Nlp-4-TextToFeatures [7:11 next] "And many of these ideas are much older than they look." | Nlp-5-History [0:00 hook] ends "These ideas are much older than they look." | Cut Nlp-4's beat, free |
| Nlp-1-WhyTextIsHard [2:21 split] "Here's the lesson's sentence." and Nlp-1-WhyTextIsHard [5:08 order] "Here's the lesson's tiny test" | No lesson in a YouTube video. Nlp-5 [0:39 emma] and [1:28 demo] say "the course's", which still works. | "Take this sentence." (19 characters) and "Here's a tiny test" |
| About 13 labels, such as "The lesson's sentence, two ways" (nlp-why-text-is-hard) and "The lesson's lexicon" (nlp-text-to-features) | Same. | Screen only |

## Missing or out of proportion, ranked

1. **Where this sits next to large language models.** Changes 1, 2, 3 and 7.
2. **How to score a classifier.** Change 8.
3. **Vectors that carry meaning, as something you use.** word2vec appears as the last item of history; a viewer never hears that comparing vectors is how search by meaning works. The LLM series covers it (Llm-2 [2:27 search]), so a line pointing there is enough.
4. **Only English.** Every rule here (spaces, capitals, suffixes) is about English. One sentence saying so, near Nlp-2 [2:09 task], would be honest and costs little.
