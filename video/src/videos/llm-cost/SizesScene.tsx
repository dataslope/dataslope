import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { int, modelOf, NAME, OVERSIZED, PRICES, SPREAD, TIERS, usd } from "./data";
import {
  Dim,
  FIG_Y,
  Guide,
  Hairline,
  HBar,
  Headline,
  INPUT,
  INPUT_INK,
  Marked,
  OUTPUT,
  OUTPUT_INK,
  pulse,
  RULE,
  Strike,
  X0,
} from "./parts";

// Fig. 5, the three sizes.
const HEAD_Y = 344;
const ROW_Y0 = 402;
const ROW_DY = 82;
const IN_R = 600;
const OUT_R = 780;
const BAR_X = 850;
const PX_PER_DOLLAR = 44;
const BAR_H = 22;
const RIGHT = 1800;
const PICK_Y = 656;
// Fig. 6, one prompt over a length threshold.
const F6_Y = 726;
const F6_BAR_Y = 780;
const F6_W = 1000;
const F6_X1 = X0 + F6_W;

/**
 * The model itself is the other price: three sizes, their input and output
 * drawn to scale before any figure is said, then the example prices, each
 * inking as it is read out. The large one's input is forty times the small
 * one's, so the choice of model is the big lever. Under them, the length
 * threshold: one prompt past the line, every token of it repriced.
 */
export const SizesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const sizesFrom = n.beat("sizes").from;
  const modelAt = n.word("sizes", "model");
  const severalAt = n.word("sizes", "several sizes");
  const smallOneAt = n.word("sizes", "small one");
  const bigOneAt = n.word("sizes", "big one");
  const exampleAt = n.word("example", "example prices");
  const priceAt: Record<(typeof TIERS)[number], { name: number; in: number; out: number }> = {
    small: { name: n.word("example", "small model"), in: n.word("example", "ten cents"), out: n.word("example", "fifty cents") },
    mid: { name: n.word("example", "mid-size one"), in: n.word("example", "two dollars"), out: n.word("example", "ten out") },
    large: { name: n.word("example", "large one"), in: n.word("example", "four in"), out: n.word("example", "twenty out") },
  };
  const pickAt = n.word("choice", "pick");
  const billAt = n.word("choice", "bill");
  const trickAt = n.word("choice", "prompt trick");
  const lengthAt = n.word("length", "length");
  const pastAt = n.word("length", "Past");
  const moreAt = n.word("length", "charge more");
  const wholeAt = n.word("length", "whole request");
  const sheetAt = n.word("estimate-in", "price sheet");
  const nowAt = n.word("estimate-in", "Now");
  const workloadAt = n.word("estimate-in", "workload");

  const rowY = (i: number) => y(ROW_Y0 + i * ROW_DY);
  const px = (dollars: number) => Math.max(3, dollars * PX_PER_DOLLAR);
  const smallRow = TIERS.indexOf("small");
  const largeRow = TIERS.indexOf("large");
  const lineX = X0 + (OVERSIZED.threshold / OVERSIZED.tokens) * F6_W;

  return (
    <AbsoluteFill>
      {/* ── Sound: the bars, each price, the multiple, the prompt, the bill ── */}
      <Sfx name="el-whoosh" at={severalAt - 4} level={-34} />
      {TIERS.map((t) => (
        <Sfx key={t} name="el-tap" at={priceAt[t].in - 2} level={-28} />
      ))}
      <Sfx name="el-pop" at={billAt - 4} level={-31} />
      <Sfx name="el-pencil" at={lengthAt - 4} level={-35} />
      <Sfx name="el-scratch" at={wholeAt - 4} level={-34} />

      <Headline at={sizesFrom - 6} second={exampleAt - 4} italic="three example prices.">
        Three sizes,
      </Headline>

      {/* The turn, in two steps to 0.4: the prices set back on "that's the price
          sheet", and slowly further while the next question is asked. */}
      <Dim at={sheetAt - 4} to={0.7} dur={24}>
      <Dim at={nowAt - 4} to={0.57} dur={Math.max(16, workloadAt - nowAt + 46)}>
        {/* ── Fig. 5: the three sizes ── */}
        <FigLabel n="5" title="Example prices, USD per million tokens" at={modelAt - 6} x={X0} y={y(FIG_Y)} />
        {[
          { t: "Model", x: X0, a: "left" as const, c: INK_SOFT },
          { t: "Input", x: IN_R, a: "right" as const, c: INPUT_INK },
          { t: "Output", x: OUT_R, a: "right" as const, c: OUTPUT_INK },
          { t: "Input and output, to scale", x: BAR_X, a: "left" as const, c: INK_SOFT },
        ].map((c, k) => (
          <Note key={c.t} at={modelAt - 2 + k * 2} x={c.x} y={y(HEAD_Y)} align={c.a} from="up">
            <span style={{ ...label(22, c.c), whiteSpace: "nowrap" }}>{c.t}</span>
          </Note>
        ))}
        <Hairline x={X0} y={y(HEAD_Y) + 36} w={RIGHT - X0} at={modelAt} color={INK_SOFT} />

        {TIERS.map((t, i) => {
          const ry = rowY(i);
          const p = PRICES[t];
          const at = severalAt - 4 + i * 7;
          const swell = i === smallRow ? pulse(frame, smallOneAt - 2, 24) : i === largeRow ? pulse(frame, bigOneAt - 2, 24) : 0;
          const named = pulse(frame, priceAt[t].name - 4, 24);
          return (
            <React.Fragment key={t}>
              <Note at={at} x={X0} y={ry + 4}>
                <span
                  style={{
                    ...note(30, INK),
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    display: "inline-block",
                    transformOrigin: "0 60%",
                    transform: `scale(${1 + Math.max(swell, named) * 0.07})`,
                  }}
                >
                  {NAME[t]}
                </span>
              </Note>
              <Note at={priceAt[t].in - 4} x={IN_R} y={ry + 4} align="right">
                <span style={{ ...note(30, INK), ...TABULAR, whiteSpace: "nowrap" }}>{usd(p.in)}</span>
              </Note>
              <Note at={priceAt[t].out - 4} x={OUT_R} y={ry + 4} align="right">
                <span style={{ ...note(30, INK), ...TABULAR, whiteSpace: "nowrap" }}>{usd(p.out)}</span>
              </Note>
              {[
                { v: p.in, c: INPUT, said: priceAt[t].in },
                { v: p.out, c: OUTPUT, said: priceAt[t].out },
              ].map((b, k) => (
                <HBar
                  key={k}
                  x={BAR_X}
                  y={ry + k * (h(BAR_H) + 4)}
                  w={px(b.v)}
                  h={h(BAR_H)}
                  at={at + 4 + k * 3}
                  dur={18}
                  fill={b.c}
                  radius={2}
                  style={{ transform: `scaleY(${1 + Math.max(swell, pulse(frame, b.said - 2, 20)) * 0.25})` }}
                />
              ))}
              <Hairline x={X0} y={ry + h(ROW_DY) - 16} w={RIGHT - X0} at={at + 4} color={RULE} />
            </React.Fragment>
          );
        })}

        {/* The multiple, on the small model's row, where its bars leave the room. */}
        <Ink at={billAt - 6} dur={16} style={{ left: BAR_X + 60, top: rowY(smallRow) + 6, whiteSpace: "nowrap" }}>
          <span style={{ ...note(28, INK), fontWeight: 500 }}>
            <span style={{ fontWeight: 600 }}>{SPREAD}x</span> from the small model to the large one
          </span>
        </Ink>
        <Ink at={pickAt - 4} dur={18} style={{ left: X0, top: y(PICK_Y), whiteSpace: "nowrap" }}>
          <span style={{ ...body(32, true), color: INK }}>
            The model you pick moves the bill more than any <Marked at={trickAt}>prompt trick.</Marked>
          </span>
        </Ink>

        {/* ── Fig. 6: a length threshold ── */}
        <FigLabel
          n="6"
          title={`An example length threshold: a ${int(OVERSIZED.tokens)}-token prompt, ${modelOf(OVERSIZED.model)}`}
          at={lengthAt - 4}
          x={X0}
          y={y(F6_Y)}
        />
        <HBar x={X0} y={y(F6_BAR_Y)} w={F6_W} h={h(34)} at={lengthAt + 4} dur={22} fill={INPUT} />
        {/* Past the line, the whole request reprices: the hatch floods every
            token from the first, not only the ones beyond the line. */}
        <HBar
          x={X0}
          y={y(F6_BAR_Y)}
          w={F6_W}
          h={h(34)}
          at={wholeAt - 6}
          dur={20}
          fill={`repeating-linear-gradient(135deg, ${ds("blue", 800)} 0 4px, transparent 4px 9px)`}
        />
        <Guide x={lineX} y0={y(F6_BAR_Y) - 10} y1={y(F6_BAR_Y) + h(34) + 12} at={pastAt - 2} color={INK} />
        <Note at={pastAt + 2} x={lineX + 16} y={y(F6_BAR_Y) + h(34) + 12} align="right">
          <span style={{ ...note(22, INK_SOFT), ...TABULAR, whiteSpace: "nowrap" }}>The line, at {int(OVERSIZED.threshold)} tokens</span>
        </Note>
        <Note at={moreAt - 4} x={F6_X1 + 40} y={y(F6_BAR_Y) - 8}>
          <span style={{ ...note(29, INPUT_INK), fontWeight: 500, ...TABULAR, whiteSpace: "nowrap" }}>
            <Marked at={wholeAt - 4}>{usd(OVERSIZED.above)}</Marked>
            <span style={{ color: INK, opacity: ease(frame, wholeAt - 4, 12) }}> to send, all of it at {OVERSIZED.inMult}x</span>
          </span>
        </Note>
        <Note at={moreAt} x={F6_X1 + 42} y={y(F6_BAR_Y) + 36}>
          <span style={{ ...note(25, INK_SOFT), ...TABULAR, whiteSpace: "nowrap" }}>
            not <Strike at={wholeAt + 8}>{usd(OVERSIZED.headline)}</Strike>
          </span>
        </Note>
      </Dim>
      </Dim>
    </AbsoluteFill>
  );
};
