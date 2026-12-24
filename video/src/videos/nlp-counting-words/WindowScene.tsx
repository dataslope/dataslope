import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, body, INK, INK_SOFT, label, SERIF_ITALIC } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { I, MathRun } from "../../editorial/math";
import { WINDOW } from "./data";
import { flow, Headline, Kicker, lerp, numStyle, REPEAT_WASH, Svg, Tile, tileH, tileW } from "./parts";

const X0 = 120;
const SIZE = 32;
const CHIP = 24;
const LIST_X = 330;
const PAIRS = ["New York", "machine learning", "not good"] as const;
const PAIR_SIZE = 28;
/** The line that says what an n-gram is. */
const NGRAM_Y = 322;

/**
 * Part 3 opens: three phrases whose meaning lives in the pair, as chips under
 * the title (lit again as the bigram is named), what an n-gram is,
 * the lesson's window sliding along "the quick brown fox jumps" (four
 * bigrams, then three trigrams), and k - n + 1.
 */
export const WindowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("together").from;
  const pairAts = [n.word("together", "New York"), n.word("together", "machine learning"), n.word("together", "not good")];
  const onlyAt = n.word("together", "only");
  const togetherAt = n.word("together", "together");
  const ngramAt = n.word("ngram", "n-gram");
  const rowAt = n.word("ngram", "in a row");
  const bigramAt = n.word("ngram", "bigram");
  const trigramAt = n.word("ngram", "trigram");
  const windowAt = n.word("slide", "window");
  const stepAt = n.word("slide", "one step");
  const timeAt = n.word("slide", "time");
  const overlapAt = n.word("slide", "overlap");
  const fourAt = n.word("formula", "four bigrams");
  const fiveWordsAt = n.word("formula", "Five words");
  const threeAt = n.word("formula", "three trigrams");
  const numberAt = n.word("rule", "number of words");
  const minusAt = n.word("rule", "minus n");
  const plusAt = n.word("rule", "plus one");
  // Each tile arrives as its word is read, so the window never frames a gap.
  const tileAts = [
    n.word("slide", "the quick"),
    n.word("slide", "quick"),
    n.word("slide", "brown"),
    n.word("slide", "fox"),
    n.word("slide", "jumps"),
  ];

  // ── The tokens and the window ──
  const tokens = WINDOW.tokens;
  const tiles = flow(tokens, X0 + 10, y(470), 1800, SIZE, 18, 0);
  const th = tileH(SIZE);
  const pairTiles = flow(PAIRS, X0, y(246), 1800, PAIR_SIZE, 16, 0);
  const biY = y(600);
  const triY = y(690);
  // Bigram window: in on "window", then a step at a time.
  // The window opens once all five words are down, then takes a step at a time.
  const biSteps = [tileAts[4] + 4, stepAt + 4, lerp(stepAt + 4, timeAt + 14, 0.5), timeAt + 14];
  const triSteps = [threeAt - 6, threeAt + 14, threeAt + 34];
  /** The overlap marks lift as the trigram window takes over. */
  const overlapOut = triSteps[0] - 6;
  const posAt = (steps: readonly number[]) => {
    let pos = 0;
    steps.forEach((s, i) => {
      if (i > 0) pos += ease(frame, s, 8);
    });
    return pos;
  };
  const span = (pos: number, width: number) => {
    const i = Math.floor(pos);
    const f = pos - i;
    const left = (k: number) => tiles[Math.min(k, tiles.length - 1)].x;
    const right = (k: number) => tiles[Math.min(k, tiles.length - 1)].x + tiles[Math.min(k, tiles.length - 1)].w;
    const l = lerp(left(i), left(i + 1), f);
    const r = lerp(right(i + width - 1), right(Math.min(i + width, tiles.length - 1)), f);
    return [l - 9, r + 9] as const;
  };
  const biOn = ease(frame, biSteps[0] - 4, 8) * (1 - ease(frame, triSteps[0] - 6, 6));
  const triOn = ease(frame, triSteps[0] - 2, 8);
  const [bl, br] = span(posAt(biSteps), 2);
  const [tl, tr] = span(posAt(triSteps), 3);

  const chipList = (
    grams: readonly (readonly string[])[],
    ats: readonly number[],
    top: number,
    marks?: (i: number) => number | undefined,
  ) =>
    flow(
      grams.map((g) => g.join(" ")),
      LIST_X,
      top,
      1700,
      CHIP,
      14,
      0,
    ).map((t, i) => {
      const m = marks?.(i);
      return (
        <Tile key={t.text} text={t.text} x={t.x} y={t.y} size={CHIP} at={ats[i] + 4} marks={m === undefined ? [] : [{ at: m, out: overlapOut }]} outline />
      );
    });
  const biRight = LIST_X + WINDOW.bigrams.reduce((s, g) => s + tileW(g.join(" "), CHIP) + 14, 0);
  const triRight = LIST_X + WINDOW.trigrams.reduce((s, g) => s + tileW(g.join(" "), CHIP) + 14, 0);

  return (
    <AbsoluteFill>
      {/* ── Sound: the pairs, each window step, the formula ── */}
      {pairAts.map((t, i) => (
        <Sfx key={i} name="el-tap" at={t - 2} level={-30} />
      ))}
      {biSteps.map((t, i) => (
        <Sfx key={`b${i}`} name="el-tap" at={t + 4} level={-29} />
      ))}
      <Sfx name="el-whoosh" at={triSteps[0]} level={-34} />
      <Sfx name="el-pencil" at={numberAt - 2} level={-35} />

      <Kicker at={from - 10}>Counting word pairs</Kicker>

      <Headline at={from - 4} second={onlyAt - 2} italic="only mean something together.">
        Some words
      </Headline>

      {/* The phrases, each a pair. */}
      {pairTiles.map((t, i) => (
        <Tile
          key={t.text}
          text={t.text}
          x={t.x}
          y={t.y}
          size={PAIR_SIZE}
          at={pairAts[i] - 4}
          outline
          marks={[
            { at: togetherAt - 2 + i * 4, out: ngramAt - 4 },
            { at: bigramAt - 2 + i * 4, out: trigramAt - 4 },
          ]}
        />
      ))}

      {/* What an n-gram is. */}
      <Ink at={ngramAt - 4} dur={16} style={{ left: X0, top: y(NGRAM_Y), whiteSpace: "nowrap" }}>
        <span style={{ ...body(36), color: INK }}>
          An <span style={{ fontStyle: SERIF_ITALIC }}>n-gram</span>:{" "}
          <Slot at={rowAt - 2}>
            <MathRun>
              <I>n</I>
            </MathRun>{" "}
            words in a row.
          </Slot>
        </span>
      </Ink>
      <Note at={bigramAt - 2} x={X0 + 640} y={y(NGRAM_Y) + 4}>
        <div style={{ ...label(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Bigram{" "}
          <span style={{ ...numStyle(24, INK_SOFT) }}>
            <MathRun>
              <I>n</I> = 2
            </MathRun>
          </span>
        </div>
      </Note>
      <Note at={trigramAt - 2} x={X0 + 900} y={y(NGRAM_Y) + 4}>
        <div style={{ ...label(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Trigram{" "}
          <span style={{ ...numStyle(24, INK_SOFT) }}>
            <MathRun>
              <I>n</I> = 3
            </MathRun>
          </span>
        </div>
      </Note>

      <FigLabel n="11" title="A window, sliding one step at a time" at={windowAt - 6} x={X0} y={y(412)} />
      {tiles.map((t, i) => (
        <Tile
          key={i}
          text={t.text}
          x={t.x}
          y={t.y}
          size={SIZE}
          at={tileAts[i] - 4}
          outline
          marks={[
            ...(i === 1 ? [{ at: overlapAt - 2, out: overlapOut }] : []),
            // "Five words": each tile counted in turn.
            { at: fiveWordsAt - 2 + i * 4, out: fiveWordsAt + 10 + i * 4, color: REPEAT_WASH },
          ]}
        />
      ))}
      <Svg>
        {biOn > 0 ? (
          <rect x={bl} y={tiles[0].y - 9} width={br - bl} height={th + 18} rx={8} fill="none" stroke={BAR} strokeWidth={3.5} opacity={biOn} />
        ) : null}
        {triOn > 0 ? (
          <rect x={tl} y={tiles[0].y - 9} width={tr - tl} height={th + 18} rx={8} fill="none" stroke={BAR} strokeWidth={3.5} opacity={triOn} />
        ) : null}
      </Svg>

      {/* What the windows framed. */}
      <Ink at={biSteps[0]} dur={12} style={{ left: X0, top: biY, height: tileH(CHIP), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, INK), fontWeight: 500 }}>Bigrams</span>
      </Ink>
      {chipList(WINDOW.bigrams, biSteps, biY, (i) => (i < 2 ? overlapAt + i * 4 : undefined))}
      {/* "four bigrams": each chip counted in turn. */}
      {flow(WINDOW.bigrams.map((g) => g.join(" ")), LIST_X, biY, 1700, CHIP, 14, 0).map((t, i) => (
        <div
          key={`count${i}`}
          style={{
            position: "absolute",
            left: t.x,
            top: biY + tileH(CHIP) + 6,
            width: t.w * ease(frame, fourAt - 2 + i * 4, 8),
            height: 3,
            background: INK_SOFT,
            opacity: 1 - ease(frame, triSteps[0] - 6, 10),
          }}
        />
      ))}
      <Note at={fourAt - 2} x={biRight + 16} y={biY}>
        <div style={{ height: tileH(CHIP), display: "flex", alignItems: "center", ...numStyle(26, INK) }}>
          {WINDOW.bigrams.length}
          {/* The arithmetic in the math face, at the count's size. */}
          <span style={{ ...label(24, INK_SOFT), marginLeft: 10, fontWeight: 500, opacity: ease(frame, minusAt - 2, 10) }}>
            <MathRun>= {tokens.length} − 2 + 1</MathRun>
          </span>
        </div>
      </Note>
      <Ink at={triSteps[0]} dur={12} style={{ left: X0, top: triY, height: tileH(CHIP), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, INK), fontWeight: 500 }}>Trigrams</span>
      </Ink>
      {chipList(WINDOW.trigrams, triSteps, triY)}
      <Note at={triSteps[2] + 6} x={triRight + 16} y={triY}>
        <div style={{ height: tileH(CHIP), display: "flex", alignItems: "center", ...numStyle(26, INK) }}>
          {WINDOW.trigrams.length}
          <span style={{ ...label(24, INK_SOFT), marginLeft: 10, fontWeight: 500, opacity: ease(frame, minusAt + 4, 10) }}>
            <MathRun>= {tokens.length} − 3 + 1</MathRun>
          </span>
        </div>
      </Note>

      {/* The count, in words. */}
      <Ink at={numberAt - 4} dur={18} style={{ left: X0, top: y(800), whiteSpace: "nowrap" }}>
        <span style={{ ...body(38), color: INK }}>
          n-grams = number of words{" "}
          <Slot at={minusAt - 2}>
            <MathRun>
              − <I>n</I>
            </MathRun>
          </Slot>{" "}
          <Slot at={plusAt - 2}>
            <MathRun>+ 1</MathRun>
          </Slot>
        </span>
      </Ink>
    </AbsoluteFill>
  );
};

/** Words that ink in on their own cue inside a line already showing. */
const Slot: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 12);
  return <span style={{ opacity: p, display: "inline-block", transform: `translateX(${(1 - p) * -8}px)` }}>{children}</span>;
};
