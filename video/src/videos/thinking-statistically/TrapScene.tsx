import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, fmt, headline, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, label, note, ACCENT_INK } from "../../editorial/style";
import { FigLabel, Ink, Note, outlineBadgeStyle, outlineInk } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { MONO } from "../../theme/fonts";
import { Sfx } from "../../sound/Sfx";
import { ZIPS } from "./data";
import { Mark, Strike } from "./parts";

const COL = [160, 520];
const COL_W = 300;
const HEAD_Y = 346;
const DTYPE_Y = 392;
const ROW_Y0 = 456;
const ROW_STEP = 58;
const MEAN_Y = 712;
const TEST_X = 1080;
/** Until the gap test needs the right of the page, the zip codes and
 *  their mean sit in the middle of it, then slide over to make room. */
const SHIFT = 520;

const mono = (size: number, color: string = INK, weight = 500): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  fontWeight: weight,
  color,
  whiteSpace: "nowrap",
});

const DTYPE_BADGE = outlineBadgeStyle("ink", 24);

/** A dtype as pandas prints it, in an outlined badge whose border and text
 *  darken from gray to ink while the narration points at it. The owner,
 *  2026-11-13: "use black border, transparent background, and black text",
 *  so the cue now moves the outline's color rather than a yellow fill. */
const Dtype: React.FC<{ children: React.ReactNode; lit?: number }> = ({ children, lit = 0 }) => {
  const ink = `color-mix(in srgb, ${outlineInk("ink")} ${Math.round(lit * 100)}%, ${outlineInk("gray")})`;
  return (
    <span style={{ ...mono(24, INK_SOFT), ...DTYPE_BADGE, border: `2px solid ${ink}`, color: ink }}>
      {children}
    </span>
  );
};

/**
 * Part 3: the lesson's zip codes, stored as int64 and averaged without a
 * word, and the gap test that tells a label from a quantity: the gap between
 * two prices is money, and between two zip codes it is nothing.
 */
export const TrapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const columnsAt = n.word("trap", "columns");
  const numericalAt = n.word("trap", "numerical");
  const arentAt = n.word("trap", "aren't");
  const zipAt = n.word("trap", "zip codes");
  const integersAt = n.word("pandas", "integers");
  const averagesAt = n.word("pandas", "averages");
  const fortyAt = n.word("pandas", "Forty-eight");
  const sevenAt = n.word("pandas", "seven hundred");
  const fiftyFiveAt = n.word("pandas", "fifty-five");
  const placeAt = n.word("place", "place");
  const labelsAt = n.word("place", "labels");
  const slideAt = n.beat("catch").from - 12;
  const testAt = n.word("catch", "test");
  const gapAt = n.word("gap", "the gap");
  const priceAt = n.word("gap", "prices");
  const moneyAt = n.word("gap", "money");
  const zipCodeAt = n.word("gap", "zip codes");
  const nonsenseAt = n.word("gap", "nonsense");
  const typeAt = n.word("dtype", "data type");
  const saysAt = n.word("dtype", "says");
  const storedAt = n.word("dtype", "stored");
  const meansAt = n.word("dtype", "What it means");
  const callAt = n.word("dtype", "call");

  const rowY = (i: number) => y(ROW_Y0 + i * ROW_STEP);
  const lit = ease(frame, typeAt - 4, 12);
  const storedLit = ease(frame, storedAt - 2, 12);
  const shift = SHIFT * (1 - ease(frame, slideAt, 20));
  const priceIn = ease(frame, priceAt - 8, 14);
  const columns = [
    { name: "zip_code", dtype: ZIPS.dtypes.zip_code, values: ZIPS.zips.map(String), at: zipAt - 6, step: 4 },
    { name: "price_usd", dtype: ZIPS.dtypes.price_usd, values: ZIPS.prices.map((v) => fmt(v)), at: priceAt - 8, step: 2 },
  ];

  return (
    <AbsoluteFill>
      {/* ── Sound: the table, the zip codes' average, struck out, the two gaps ── */}
      <Sfx name="el-whoosh" at={zipAt - 8} level={-34} />
      <Sfx name="el-tap" at={fortyAt - 4} level={-27} />
      <Sfx name="el-scratch" at={placeAt - 2} level={-30} />
      <Sfx name="el-whoosh" at={slideAt} level={-37} />
      <Sfx name="el-pop" at={priceAt - 2} level={-30} />
      <Sfx name="el-pop" at={zipCodeAt - 6} level={-30} />

      <div style={{ position: "absolute", left: 92, top: y(150), display: "flex", gap: "0.26em", ...headline(80) }}>
        {/* "Numbers" inks on "numerical", so it never waits alone. */}
        <Ink at={numericalAt - 6} dur={20} style={{ position: "relative", whiteSpace: "nowrap" }}>
          Numbers
        </Ink>
        <Ink at={arentAt - 6} dur={18} style={{ position: "relative", ...headline(80, true), color: INK, whiteSpace: "nowrap" }}>
          that aren’t quantities.
        </Ink>
      </div>

      <FigLabel n="7" title="Four zip codes and prices, as pandas stores them" at={columnsAt - 4} x={160 + shift} y={y(276)} />

      {/* ── The table ── */}
      {columns.map((c, ci) => {
        const a = ease(frame, c.at, 14);
        if (a <= 0) return null;
        return (
          <div key={c.name} style={{ position: "absolute", left: COL[ci] + (ci === 0 ? shift : 0), top: 0, width: COL_W, opacity: a }}>
            <div style={{ position: "absolute", top: y(HEAD_Y), ...mono(26, INK, 700) }}>{c.name}</div>
            <div style={{ position: "absolute", top: y(DTYPE_Y), opacity: ci === 0 ? ease(frame, integersAt - 4, 12) : 1 }}>
              <Dtype lit={ci === 0 ? lit : storedLit}>{c.dtype}</Dtype>
            </div>
            <div style={{ position: "absolute", top: y(DTYPE_Y + 46), width: COL_W - 40, height: 2, background: INK }} />
            {c.values.map((v, i) => {
              // The two values of each column the test takes the gap of.
              const hot = ZIPS.gapRows.includes(i) ? ease(frame, ci === 0 ? zipCodeAt - 6 : priceAt - 2, 10) : 0;
              return (
                <React.Fragment key={i}>
                  <div
                    style={{
                      position: "absolute",
                      top: rowY(i),
                      left: -8,
                      padding: "0 8px",
                      borderRadius: 4,
                      background: `color-mix(in srgb, ${HIGHLIGHT} ${Math.round(hot * 100)}%, transparent)`,
                      opacity: ease(frame, c.at + 2 + i * c.step, 10),
                      ...mono(30),
                    }}
                  >
                    {/* "averages them": each zip code read into the mean, in turn. */}
                    {ci === 0 ? (
                      <Mark at={averagesAt - 2 + i * 4} out={fortyAt - 4}>
                        {v}
                      </Mark>
                    ) : (
                      v
                    )}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      top: rowY(i) + 46,
                      width: COL_W - 40,
                      height: 1,
                      background: HAIRLINE,
                      opacity: 0.45,
                    }}
                  />
                </React.Fragment>
              );
            })}
          </div>
        );
      })}

      {/* The zip codes' mean. */}
      <Ink at={averagesAt - 4} dur={14} style={{ left: COL[0] + shift, top: y(MEAN_Y), whiteSpace: "nowrap" }}>
        <span style={mono(24, INK_SOFT)}>.mean()</span>
      </Ink>
      <Ink at={fortyAt - 4} dur={16} style={{ left: COL[0] + shift, top: y(MEAN_Y + 40), whiteSpace: "nowrap" }}>
        <span style={mono(40, ACCENT_INK, 700)}>
          <Strike at={placeAt - 2} top="0.62em">
            {/* The mean as pandas prints it, whole on "Forty-eight" (no count-up
                through values pandas never printed), then underlined as the
                rest of it is read out. */}
            <Mark at={sevenAt - 2} dur={fiftyFiveAt - sevenAt + 12} out={placeAt - 6}>
              {ZIPS.zipMean.toFixed(2)}
            </Mark>
          </Strike>
        </span>
      </Ink>
      <Note at={placeAt} x={COL[0] + shift} y={y(MEAN_Y + 108)}>
        <span style={{ ...body(30, true), color: INK, whiteSpace: "nowrap" }}>
          Not a place
          <span style={{ opacity: ease(frame, labelsAt - 2, 10) }}>: the average of four labels.</span>
        </span>
      </Note>

      {/* ── The gap test ── */}
      <Ink at={testAt - 4} dur={14} style={{ left: TEST_X, top: y(HEAD_Y - 68), whiteSpace: "nowrap" }}>
        <span style={label(22, INK_SOFT)}>The gap test</span>
      </Ink>
      <Ink at={gapAt - 6} dur={16} style={{ left: TEST_X, top: y(HEAD_Y - 8), whiteSpace: "nowrap" }}>
        <span style={{ ...body(36, true), color: INK }}>Does the gap between two values mean anything?</span>
      </Ink>
      <div style={{ position: "absolute", left: TEST_X, top: y(DTYPE_Y + 60), opacity: priceIn }}>
        <div style={mono(32)}>
          ${fmt(ZIPS.prices[ZIPS.gapRows[0]])} − ${fmt(ZIPS.prices[ZIPS.gapRows[1]])}
          <span style={{ opacity: ease(frame, priceAt + 8, 10) }}> = ${fmt(ZIPS.priceGap)}</span>
        </div>
        <div style={{ ...note(25, INK), marginTop: 12, opacity: ease(frame, moneyAt - 4, 10) }}>
          <b>Yes.</b> It’s money.
        </div>
      </div>
      <div style={{ position: "absolute", left: TEST_X, top: y(DTYPE_Y + 220), opacity: ease(frame, zipCodeAt - 6, 14) }}>
        <div style={mono(32)}>
          {ZIPS.zips[ZIPS.gapRows[0]]} − {ZIPS.zips[ZIPS.gapRows[1]]}
          <span style={{ opacity: ease(frame, zipCodeAt + 8, 10) }}> = {ZIPS.zipGap}</span>
        </div>
        <div style={{ ...note(25, INK), marginTop: 12, opacity: ease(frame, nonsenseAt - 4, 10) }}>
          <b style={{ color: ACCENT_INK }}>No.</b> That’s nonsense, so it’s a label.
        </div>
      </div>

      {/* Storage, not meaning. */}
      <Note at={typeAt - 2} x={TEST_X} y={y(MEAN_Y + 40)} width={680}>
        <div style={{ ...label(22, INK_SOFT) }}>
          <Dtype lit={lit}>{ZIPS.dtypes.zip_code}</Dtype>
        </div>
        <div style={{ ...body(32, true), color: INK, marginTop: 14, lineHeight: 1.3 }}>
          <span style={{ opacity: ease(frame, saysAt - 4, 10) }}>says how it’s stored.</span>
          <span style={{ opacity: ease(frame, meansAt - 4, 10) }}> What it means</span>
          <span style={{ opacity: ease(frame, callAt - 6, 10) }}> is your call.</span>
        </div>
      </Note>
    </AbsoluteFill>
  );
};
