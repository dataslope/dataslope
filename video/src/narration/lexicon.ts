import type { CharacterAlignment } from "./types";

/**
 * How the narrator says an initialism (or a technical word, like RESTful or
 * deque) that people say as a word. A script
 * writes the initialism as everyone writes it (SQL, DAG), and
 * scripts/narrate.mjs sends this spoken form instead, then maps the voice's
 * character timing back onto the written text. So cues, captions and the
 * screen keep "SQL" while the voice says "sequel".
 *
 * Every initialism not listed here is read letter by letter, which is how
 * people say most of them (API, CSV, CTE). Written in plain caps, the
 * voice already does that (acronyms.test.ts); this table is for the ones
 * said as a word, and for LLM, whose letters it drags apart. Where it drags
 * another one, name it in the beat's `quick` (byLetters, below). Measured on
 * the committed narration, before this table: SQL took 0.64 s (letters), and
 * "sequel", written out, 0.40 s.
 *
 * Changing an entry changes what every beat containing it says, so
 * `npm run narrate -- <video>` re-voices exactly those beats and nothing
 * else (alignment.json records each beat's `spoken` text). Plan and
 * measurements: agent-outputs/20261105-1200-narration-acronym-redub-plan.md.
 */
export const SAY: Readonly<Record<string, string>> = {
  SQL: "sequel",
  DAG: "dag",
  DAGs: "dags",
  OLAP: "oh-lap",
  SKU: "skew",
  SKUs: "skews",
  CUPED: "cue-ped",
  SUTVA: "sut-vuh",
  // The Backend / Software Engineer series (2026-11-06). JSON and ACID were
  // already said in llm-tokens and de-warehousing; those beats re-voice only
  // if those videos are narrated again.
  REST: "rest",
  RESTful: "restful",
  JSON: "jay-son",
  OAuth: "oh-auth",
  HATEOAS: "hate-ee-oss",
  NoSQL: "no-sequel",
  ACID: "acid",
  CAP: "cap",
  PACELC: "pass-elk",
  GIL: "gill",
  SOLID: "solid",
  YAGNI: "yag-nee",
  OWASP: "oh-wasp",
  METR: "meter",
  ASCII: "ask-ee",
  XOR: "ex-or",
  deque: "deck",
  // The Analytics Engineer series (2026-11-20). dbt, SCD, OLTP, CTE and KPI
  // are read letter by letter, as people say them.
  YAML: "yammel",
  // The Machine Learning Engineer series (2026-11-20). RAG, ReLU, GELU and
  // tanh are left out: they are already voiced in de-interview,
  // de-pipelines-for-ai and ds-deep-learning, where Drew says the first two
  // as words unaided (RAG 0.24 s and ReLU 0.32 s mid-sentence), and an
  // entry would mark those videos' beats for re-voicing.
  LoRA: "laura",
  GloVe: "glove",
  BERT: "bert",
  BLEU: "blue",
  ROUGE: "rooj",
  ELU: "ee-loo",
  SMOTE: "smote",
  SIMD: "sim-dee",
  argmax: "arg max",
  argpartition: "arg partition",
  // The owner, 2026-12-23: LLM is said quickly, not letter by letter. Timed
  // by speech-to-text: 0.48 to 0.68 s in plain caps, the slowest before a "?"
  // or ":", and about 0.42 s spelled this way, still heard as LLM ("el-el-em"
  // is slower than the caps). Every beat that says it was voiced again.
  LLM: "ell-ell-em",
  LLMs: "ell-ell-ems",
  MLOps: "em-el-ops",
  MLflow: "em-el-flow",
  ONNX: "onyx",
  XGBoost: "ex-gee-boost",
};

/** What each letter's name is spelled as. Joined with hyphens, the names are
 *  read as one word. */
const LETTERS: Readonly<Record<string, string>> = {
  A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "jee", H: "aitch", I: "eye",
  J: "jay", K: "kay", L: "ell", M: "em", N: "en", O: "oh", P: "pee", Q: "cue", R: "ar", S: "ess",
  T: "tee", U: "you", V: "vee", W: "double-you", X: "ex", Y: "why", Z: "zee",
  "2": "two", "3": "three", "5": "five", "25": "twenty-five",
};

/**
 * An initialism by its letters' names: CTE is "see-tee-ee", BM25 is
 * "bee-em-twenty-five". Plain capitals get a stress and often a pause on each
 * letter, most of all before a comma or a question mark. Timed by
 * speech-to-text, two takes each (2026-12-23), capitals against names: LRU
 * 0.99 and 0.54 s, IQR 0.95 and 0.81, CTE 0.82 and 0.69, MDE 0.79 and 0.74,
 * PCA 0.70 and 0.63, CI 0.58 and 0.47. Hyphenated capitals ("C-T-E") are
 * slower still, at 1.32.
 *
 * A beat asks for it by name (`quick: ["CTE"]`), so the lines already voiced
 * well in capitals stay as they are.
 */
export function byLetters(initialism: string): string {
  return (initialism.match(/[A-Z]|\d+/g) ?? [])
    .map((part) => {
      const name = LETTERS[part];
      if (!name) throw new Error(`no letter name for "${part}" in ${initialism}`);
      return name;
    })
    .join("-");
}

/** Longest first, so DAGs is matched before DAG. A key matches as a whole
 *  token: no letter or digit on either side, so "MySQL" and "S-Q-L" are left
 *  alone while "Spark SQL" and "SQL's" are said. */
const matcher = (table: Readonly<Record<string, string>>) =>
  new RegExp(`(?<![A-Za-z0-9])(${Object.keys(table).sort((a, b) => b.length - a.length).join("|")})(?![A-Za-z0-9])`, "g");
const TOKEN = matcher(SAY);

/** A stretch of the written text replaced in the spoken one. */
type Swap = { written: [number, number]; spoken: [number, number] };

/** The text the voice is sent for `written`, and where each replacement
 *  sits in both. A text with nothing to replace comes back unchanged. `quick`
 *  names the initialisms this beat says by their letters' names. */
export function say(written: string, quick: readonly string[] = []): { text: string; swaps: Swap[] } {
  const table = { ...SAY, ...Object.fromEntries(quick.flatMap((q) => [[q, byLetters(q)], [`${q}s`, `${byLetters(q)}s`]])) };
  const swaps: Swap[] = [];
  let text = "";
  let at = 0;
  for (const m of written.matchAll(quick.length ? matcher(table) : TOKEN)) {
    const start = m.index ?? 0;
    text += written.slice(at, start);
    // A word that opens a sentence is capitalized, as written prose would
    // have it ("Sequel fluency"), so the voice reads the sentence's start.
    const opens = /(^|[.?!]\s+)$/.test(written.slice(0, start));
    const word = table[m[1]];
    const spoken = opens ? word[0].toUpperCase() + word.slice(1) : word;
    swaps.push({ written: [start, start + m[1].length], spoken: [text.length, text.length + spoken.length] });
    text += spoken;
    at = start + m[1].length;
  }
  text += written.slice(at);
  return { text, swaps };
}

/** What `written` is said as: say(written, quick).text. */
export const spokenText = (written: string, quick?: readonly string[]) => say(written, quick).text;

/**
 * Character timing for the voice's spoken text, laid back onto the written
 * text it was made from. A character outside any replacement keeps its own
 * times; every character of a replaced initialism takes the span of the
 * whole word that replaced it, so a cue on "SQL" starts where "sequel" does
 * and ends where it ends.
 */
export function toWritten(written: string, spoken: CharacterAlignment, quick?: readonly string[]): CharacterAlignment {
  const { text, swaps } = say(written, quick);
  if (spoken.characters.join("") !== text) {
    throw new Error(`alignment spells "${spoken.characters.join("")}", not the spoken form "${text}"`);
  }
  const starts: number[] = [];
  const ends: number[] = [];
  let s = 0; // index in the spoken text
  let w = 0; // index in the written text
  for (const swap of [...swaps, null]) {
    const until = swap ? swap.written[0] : written.length;
    for (; w < until; w++, s++) {
      starts.push(spoken.character_start_times_seconds[s]);
      ends.push(spoken.character_end_times_seconds[s]);
    }
    if (!swap) break;
    const [a, b] = swap.spoken;
    for (; w < swap.written[1]; w++) {
      starts.push(spoken.character_start_times_seconds[a]);
      ends.push(spoken.character_end_times_seconds[b - 1]);
    }
    s = b;
  }
  return { characters: [...written], character_start_times_seconds: starts, character_end_times_seconds: ends };
}
