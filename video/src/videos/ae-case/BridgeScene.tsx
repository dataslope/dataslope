import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, HAIRLINE, INK, INK_SOFT, note, PAPER, svgText, TABULAR } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BY_SUBSCRIPTION, dollars, EXAMPLES, JUN, JUNE, type Kind, KINDS, MAY, MONTHS, MRR, signed, WORDS } from "./data";
import { Caption, Chip, type Col, DataTable, Drift, FALL, FIRST_READING, Headline, Levels, Mark, READING_Y, Svg, tableGeometry, Waterfall } from "./parts";

/** The recurring revenue on its own, at the left, before the waterfall. */
const LINE = { x0: 210, x1: 860, top: 290, base: 760, lo: 28_000, hi: 35_000, ticks: [28_000, 30_000, 32_000, 34_000] } as const;
const TABLE_X = 950;
const BADGE_X = 1480;
/** What an interviewer calls the four, said after them and set beside them. */
const NAME_X = 1676;
const NAMES: Record<Kind, string> = { started: "new", up: "expansion", down: "contraction", stopped: "churn" };

const COLS: Col[] = [{ name: "subscription_id" }, { name: "May", numeric: true }, { name: "June", numeric: true }];
const TONE: Record<Kind, "blue" | "red"> = { started: "blue", up: "blue", down: "red", stopped: "red" };

/**
 * How to say why it changed. At the right, four real subscriptions, May
 * beside June, and each one's word as it is said: started, went up, went
 * down, stopped. At the left, the recurring revenue climbs all year and dips
 * in June. Then the four words become the four pieces of a waterfall from
 * May's level to June's, and the two tall ones tell a story, set under it as
 * the narrator would say it. The next scene takes that sentence back.
 */
export const BridgeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("bridge").from;
  const whyAt = n.word("bridge", "For why");
  const rowAt = n.word("bridge", "compare each row");
  const earlierAt = n.word("bridge", "a month earlier");
  const kindAt: Record<Kind, number> = {
    started: n.word("bridge", "it started"),
    up: n.word("bridge", "it went up"),
    down: n.word("bridge", "it went down"),
    stopped: n.word("bridge", "it stopped"),
  };
  const nameAt: Record<Kind, number> = {
    started: n.word("bridge", "new, expansion"),
    up: n.word("bridge", "expansion"),
    down: n.word("bridge", "contraction"),
    stopped: n.word("bridge", "churn"),
  };
  const addAt = n.word("bridge-sum", "Add the four together");
  const changeAt = n.word("bridge-sum", "you get the change");
  const juneAt = n.word("bridge-june", "Take June");
  const firstAt = n.word("bridge-june", "the first month");
  const downAt = n.word("bridge-june", "down four hundred");
  const partsFrom = n.beat("bridge-parts").from;
  const stoppedAt = n.word("bridge-parts", "sixty-nine hundred");
  const fifthAt = n.word("bridge-parts", "a fifth of the total");
  const startedAt = n.word("bridge-parts", "sixty-three hundred");
  const leavingAt = n.word("bridge-parts", "customers are leaving fast");
  const barelyAt = n.word("bridge-parts", "sales is barely");
  const end = n.beat("bridge-parts").to;

  // ── The line ──
  const lineOut = partsFrom - 10;
  const px = (i: number) => LINE.x0 + 24 + ((LINE.x1 - LINE.x0 - 48) * i) / (MONTHS.length - 1);
  const py = (v: number) => y(LINE.base) - ((y(LINE.base) - y(LINE.top)) * (v - LINE.lo)) / (LINE.hi - LINE.lo);
  const path = MRR.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const last = `M${px(MAY).toFixed(1)},${py(MRR[MAY]).toFixed(1)} L${px(JUN).toFixed(1)},${py(MRR[JUN]).toFixed(1)}`;
  const drawn = ease(frame, from + 4, 50);
  const lineGone = ease(frame, lineOut, 10);
  const fell = ease(frame, firstAt, 14);
  const dip = ease(frame, juneAt, 12);

  // ── The table ──
  const rows = EXAMPLES.map((e) => [String(e.id), e.may.toFixed(2), e.june.toFixed(2)]);
  const g = tableGeometry({ x: TABLE_X, top: y(300), cols: COLS, rows, headH: h(46), rowH: h(58), bodySize: 26, headSize: 22, pad: 18 });

  return (
    <AbsoluteFill>
      {KINDS.map((k) => (
        <Sfx key={k} name="el-tap" at={kindAt[k]} level={-32} />
      ))}
      <Sfx name="el-pencil" at={addAt} level={-35} />
      <Sfx name="el-whoosh" at={stoppedAt - 2} level={-32} />
      <Sfx name="el-whoosh" at={startedAt - 2} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Headline lead="Why did it change?" at={whyAt - 2} size={64} top={126} />

        {/* ── How much: the year's recurring revenue ── */}
        <Caption at={from + 2} x={96} y={y(228)} out={lineOut} size={28} color={INK}>
          Recurring revenue
        </Caption>
        <Svg opacity={1 - lineGone}>
          {LINE.ticks.map((t) => (
            <g key={t} opacity={ease(frame, from, 14)}>
              <line x1={LINE.x0} x2={LINE.x1} y1={py(t)} y2={py(t)} stroke={t === LINE.lo ? INK : HAIRLINE} strokeWidth={t === LINE.lo ? 2 : 1} opacity={t === LINE.lo ? 1 : 0.5} />
              <text x={LINE.x0 - 16} y={py(t) + 7} textAnchor="end" style={{ ...svgText(note(22, INK_SOFT)), ...TABULAR }}>
                {dollars(t)}
              </text>
            </g>
          ))}
          <path d={path} fill="none" stroke={BAR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${drawn} 1`} />
          <path d={last} fill="none" stroke={ACCENT} strokeWidth={6} strokeLinecap="round" opacity={fell} />
          {[MAY, JUN].map((i) => (
            <circle key={i} cx={px(i)} cy={py(MRR[i])} r={9 * dip} fill={i === JUN ? ACCENT : BAR} stroke={PAPER} strokeWidth={3} />
          ))}
          {MONTHS.map((m, i) => (
            <text key={m} x={px(i)} y={y(LINE.base) + 34} textAnchor="middle" opacity={ease(frame, from + 2 + i * 2, 10)} style={svgText(note(22, i === JUN && dip > 0.5 ? INK : INK_SOFT))}>
              {m}
            </text>
          ))}
          <text x={px(JUN) + 8} y={py(MRR[JUN]) + 46} textAnchor="end" opacity={ease(frame, downAt, 10)} style={{ ...svgText(note(28, ACCENT_INK)), ...TABULAR }}>
            {signed(JUNE.change)}
          </text>
        </Svg>

        {/* ── Why: each row against the same subscription a month earlier ── */}
        <DataTable
          g={g}
          cols={COLS}
          at={rowAt}
          rows={rows.map((cells, i) => ({ cells, at: rowAt + 6 + i * 5 }))}
          bands={KINDS.map((k, row) => ({ row, at: kindAt[k], out: kindAt[k] + 40 }))}
          marks={rows.map((_, row) => ({ row, col: 1, at: earlierAt + row * 2, out: kindAt.started - 6 }))}
          dim={partsFrom}
        />
        {KINDS.map((k, i) => (
          <Ink key={k} at={kindAt[k]} dur={12} style={{ left: BADGE_X, top: g.rowMid(i) - 19 }}>
            <Chip tone={TONE[k]}>{WORDS[k]}</Chip>
          </Ink>
        ))}
        {KINDS.map((k, i) => (
          <Ink key={k} at={nameAt[k]} dur={12} style={{ left: NAME_X, top: g.rowMid(i) - 18, whiteSpace: "nowrap" }}>
            <span style={note(26, INK)}>{NAMES[k]}</span>
          </Ink>
        ))}
        {/* The four words as a sum. */}
        <div style={{ position: "absolute", left: TABLE_X, top: g.rowTop(4) + h(50), display: "flex", gap: 14, alignItems: "baseline", whiteSpace: "nowrap", ...note(28, INK) }}>
          {KINDS.map((k, i) => (
            <React.Fragment key={k}>
              {i ? <span style={{ color: INK_SOFT, opacity: ease(frame, addAt + 4 + i * 6, 10) }}>+</span> : null}
              <span style={{ opacity: ease(frame, addAt + i * 6, 10) }}>{WORDS[k]}</span>
            </React.Fragment>
          ))}
        </div>
        <Ink at={changeAt} dur={16} style={{ left: TABLE_X, top: g.rowTop(4) + h(98), whiteSpace: "nowrap" }}>
          <span style={note(28, INK)}>
            = <Mark at={changeAt + 8}>the change</Mark>
            <span style={{ ...TABULAR, marginLeft: 16, opacity: ease(frame, downAt + 8, 12) }}>{signed(JUNE.change)}</span>
          </span>
        </Ink>

        {/* ── June, in its four pieces ── */}
        <Levels at={partsFrom - 2} juneAt={partsFrom + 4} />
        <Waterfall
          id="bridge"
          pieces={BY_SUBSCRIPTION}
          x={FALL.left}
          title="By subscription"
          titleAt={partsFrom}
          at={{ stopped: stoppedAt - 4, started: startedAt - 4, up: startedAt + 14, down: startedAt + 20 }}
          wordsAt={partsFrom + 4}
          counts={{ stopped: { at: fifthAt, text: "a fifth of the total" } }}
        />
        <Ink at={leavingAt - 2} dur={30} style={{ left: 96, top: y(READING_Y), whiteSpace: "nowrap" }}>
          <span style={note(28, INK)}>
            {FIRST_READING.slice(0, FIRST_READING.indexOf(","))}
            <span style={{ opacity: ease(frame, barelyAt - 6, 12) }}>{FIRST_READING.slice(FIRST_READING.indexOf(","))}</span>
          </span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
