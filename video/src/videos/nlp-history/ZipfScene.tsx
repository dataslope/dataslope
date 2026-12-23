import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, INK, INK_SOFT, label, note, PAPER, TABULAR, fmt } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ZIPF } from "./data";
import { DATA, DATA_INK, drift, Headline, Kicker, Mark, Svg, Tag } from "./parts";

/** The log-log frame: rank 1 to 10,000 across, count about 0.6 to 12,000 up. */
const CX0 = 880;
const CX1 = 1760;
const RANK_DECADES = 4;
const LO = -0.22;
const HI = 4.08;
const lx = (rank: number) => CX0 + (Math.log10(rank) / RANK_DECADES) * (CX1 - CX0);
const TICKS = [1, 10, 100, 1000, 10000];

/**
 * Part 1, the 1930s: Zipf counted words. The lesson's own count of Emma
 * builds as a table (Fig. 2), then every one of its 7,079 words on log scales
 * (Fig. 3) beside a line of one over the rank, which on log scales is
 * straight. The law's own predictions sit beside the second and tenth rows,
 * and a line under the table owns up to the gap: the top words are rough.
 */
export const ZipfScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("zipf").from;
  const countedAt = n.word("zipf", "counted words");
  const rankAt = n.word("law", "Rank", { nth: 1 });
  const halfAt = n.word("law", "half as often");
  const tenthAt = n.word("law", "the tenth");
  const logAt = n.word("law", "log scales");
  const lineAt = n.word("law", "straight line");
  const lawAt = n.word("law", "Zipf's law");
  const nextAt = n.word("zipf-out", "Next");
  const predictAt = n.word("zipf-out", "predict");

  const CY0 = y(380);
  const CY1 = y(840);
  const ly = (count: number) => CY1 - ((Math.log10(count) - LO) / (HI - LO)) * (CY1 - CY0);

  // ── The table ──
  const TX0 = 96;
  const TTOP = y(366);
  const ROW = 48;
  const COLS = [
    { title: "Rank", w: 80, align: "right" as const },
    { title: "Word", w: 170, align: "left" as const },
    { title: "Count", w: 140, align: "right" as const },
  ];
  const colX = COLS.map((_, i) => TX0 + COLS.slice(0, i).reduce((s, c) => s + c.w + 24, 0));
  /** The law aside sits past 1.2em from the table, so it reads as a note, not the same line. */
  const LAW_GAP = 36;

  // ── The curve ──
  const path = ZIPF.curve.map(([r, c], i) => `${i ? "L" : "M"}${lx(r).toFixed(1)},${ly(c).toFixed(1)}`).join(" ");
  const drawn = ease(frame, rankAt, 46);
  const lineFrom = ZIPF.lineC / 10 ** HI;
  const guide = ease(frame, lineAt - 2, 30);
  const guideTo = ZIPF.firstHapaxRank;
  const settle = drift(frame, nextAt, 1, 120);

  return (
    <AbsoluteFill>
      {/* ── Sound: the rows, the curve, the line ── */}
      <Sfx name="el-sprinkle" at={from + 10} level={-33} />
      <Sfx name="el-pencil" at={rankAt} level={-34} />
      <Sfx name="el-tap" at={halfAt - 2} level={-30} />
      <Sfx name="el-pencil" at={lineAt - 2} level={-35} />
      <Sfx name="el-tap" at={lawAt} level={-28} />

      <Kicker at={from - 6}>The 1930s: George Zipf</Kicker>
      <Headline at={from + 2} lead="Zipf" turn="counted words." turnAt={from + 12} out={rankAt - 8} />
      <Headline at={rankAt - 2} lead="Rank them, and the counts" turn="fall away." turnAt={rankAt + 10} out={nextAt - 6} />
      <Headline at={nextAt - 2} lead="Next, counts become" turn="predictions." turnAt={predictAt - 6} />

      {/* ── Fig. 2, the lesson's table ── */}
      <FigLabel n="2" title="The most common words in Jane Austen’s Emma" at={from} x={96} y={y(290)} />
      <div style={{ opacity: 1 - settle * 0.25 }}>
        {COLS.map((c, i) => (
          <Ink key={c.title} at={from + 4 + i * 3} dur={12} style={{ left: colX[i], top: TTOP, width: c.w, textAlign: c.align }}>
            <span style={{ ...label(22, INK_SOFT) }}>{c.title === "Count" ? <Mark at={countedAt}>{c.title}</Mark> : c.title}</span>
          </Ink>
        ))}
        <Svg opacity={ease(frame, from + 6, 12)}>
          <line x1={TX0} x2={colX[2] + COLS[2].w} y1={TTOP + 40} y2={TTOP + 40} stroke={INK} strokeWidth={1.4} />
        </Svg>
        {ZIPF.top.map((row, i) => {
          const at = from + 10 + i * 4;
          const top = TTOP + 52 + i * ROW;
          const cell = (k: number, children: React.ReactNode, extra?: React.CSSProperties) => (
            <Ink at={at} dur={12} style={{ left: colX[k], top, width: COLS[k].w, textAlign: COLS[k].align, ...extra }}>
              {children}
            </Ink>
          );
          return (
            <React.Fragment key={row.word}>
              {cell(0, <span style={{ ...note(25, INK_SOFT), ...TABULAR }}>{row.rank}</span>)}
              {cell(1, <span style={{ ...note(26, INK), fontWeight: 500 }}>{row.word}</span>)}
              {cell(
                2,
                <span style={{ ...note(26, DATA_INK), ...TABULAR, fontWeight: 500 }}>
                  {fmt(row.count, 0)}
                </span>,
              )}
            </React.Fragment>
          );
        })}
        {/* The tenth word, two rows on, and what the law expects of it. */}
        {[
          [0, <span key="r" style={{ ...note(25, INK_SOFT), ...TABULAR }}>{ZIPF.tenth.rank}</span>],
          [1, <span key="w" style={{ ...note(26, INK), fontWeight: 500 }}>{ZIPF.tenth.word}</span>],
          [2, <span key="c" style={{ ...note(26, DATA_INK), ...TABULAR, fontWeight: 500 }}>{fmt(ZIPF.tenth.count, 0)}</span>],
        ].map(([k, el]) => (
          <Ink key={k as number} at={tenthAt - 2} dur={12} style={{ left: colX[k as number], top: TTOP + 52 + 8 * ROW, width: COLS[k as number].w, textAlign: COLS[k as number].align }}>
            {el as React.ReactNode}
          </Ink>
        ))}
        <Ink at={tenthAt + 6} dur={14} style={{ left: colX[2] + COLS[2].w + LAW_GAP, top: TTOP + 52 + 8 * ROW + 3, whiteSpace: "nowrap" }}>
          <span style={{ ...note(22, INK_SOFT) }}>
            Law: ≈ <span style={TABULAR}>{fmt(ZIPF.tenthByLaw, 0)}</span>
          </span>
        </Ink>
        <Svg opacity={ease(frame, tenthAt - 2, 12)}>
          <line x1={TX0} x2={colX[2] + COLS[2].w} y1={TTOP + 52 + 8 * ROW - 6} y2={TTOP + 52 + 8 * ROW - 6} stroke={HAIRLINE} strokeWidth={1.2} strokeDasharray="4 5" />
        </Svg>
        {/* What one over the rank expects of the second word, beside what it got. */}
        <Ink at={halfAt - 2} dur={14} style={{ left: colX[2] + COLS[2].w + LAW_GAP, top: TTOP + 52 + ROW + 3, whiteSpace: "nowrap" }}>
          <span style={{ ...note(22, INK_SOFT) }}>
            Law: ≈ <span style={TABULAR}>{fmt(ZIPF.secondByLaw, 0)}</span>
          </span>
        </Ink>
      </div>

      {/* The table's top is far from the law; the whole curve is what it fits. */}
      <Tag x={TX0} y={TTOP + 52 + 9 * ROW + 22} at={lineAt + 8} size={22} color={INK}>
        At the very top, the fit is rough.
        <br />
        Across the whole book, the line holds.
      </Tag>

      {/* ── Fig. 3, every word on log scales ── */}
      <FigLabel n="3" title="Every word in the book, ranked, on log scales" at={rankAt - 4} x={CX0 - 70} y={y(290)} />
      <Svg opacity={ease(frame, rankAt - 4, 14)}>
        <line x1={CX0} x2={CX1} y1={CY1} y2={CY1} stroke={INK} strokeWidth={1.6} />
        <line x1={CX0} x2={CX0} y1={CY0} y2={CY1} stroke={INK} strokeWidth={1.6} />
        {TICKS.map((t) => (
          <g key={t}>
            <line x1={lx(t)} x2={lx(t)} y1={CY1} y2={CY1 + 8} stroke={INK} strokeWidth={1.3} />
            <line x1={CX0 - 8} x2={CX0} y1={ly(t)} y2={ly(t)} stroke={INK} strokeWidth={1.3} />
          </g>
        ))}
        {/* One over the rank, through the middle of ranks 1 to 1,000. */}
        <line
          x1={lx(lineFrom)}
          y1={ly(10 ** HI)}
          x2={lx(lineFrom) + (lx(guideTo) - lx(lineFrom)) * guide}
          y2={ly(10 ** HI) + (ly(ZIPF.lineC / guideTo) - ly(10 ** HI)) * guide}
          stroke={INK_SOFT}
          strokeWidth={2}
          strokeDasharray="8 7"
        />
        <path d={path} fill="none" stroke={DATA} strokeWidth={3.2} strokeLinejoin="round" pathLength={1} strokeDasharray={`${drawn} 1`} />
      </Svg>
      {TICKS.map((t) => (
        <React.Fragment key={t}>
          <div style={{ position: "absolute", left: lx(t), top: CY1 + 14, transform: "translateX(-50%)", opacity: ease(frame, rankAt, 14), ...note(22, INK_SOFT), ...TABULAR }}>
            {fmt(t, 0)}
          </div>
          <div style={{ position: "absolute", left: CX0 - 16, top: ly(t), transform: "translate(-100%, -50%)", opacity: ease(frame, rankAt, 14), ...note(22, INK_SOFT), ...TABULAR }}>
            {fmt(t, 0)}
          </div>
        </React.Fragment>
      ))}
      <Tag x={(CX0 + CX1) / 2} y={CY1 + 46} at={rankAt + 4} align="center" size={22} weight={500}>
        rank, <Mark at={logAt}>log scale</Mark>
      </Tag>
      <Tag x={CX0 - 6} y={CY0 - 50} at={rankAt + 4} size={22} weight={500}>
        times it appears, <Mark at={logAt + 4}>log scale</Mark>
      </Tag>
      <Tag x={lx(1500)} y={ly(ZIPF.lineC / 1500) - 66} at={lineAt + 6} size={22} color={INK_SOFT} weight={500} style={{ background: PAPER }}>
        one over the rank
      </Tag>
      <Tag x={lx(1500)} y={ly(ZIPF.lineC / 1500) - 98} at={lawAt - 2} size={22} color={INK} weight={500} style={{ background: PAPER }}>
        Zipf’s law
      </Tag>
    </AbsoluteFill>
  );
};
