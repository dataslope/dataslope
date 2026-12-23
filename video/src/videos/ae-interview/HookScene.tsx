import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Badge } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { partOf } from "./data";
import { Box, Drift, Flow, Headline, Kicker, Mark, PartsLabel, Spot } from "./parts";

/** The row: raw tables, the layer of models, the dashboard and the easel
 *  beside it (its image is 705 by 1015), drawn large under the title and then,
 *  over the probes, smaller and higher. x and sizes in px; the row's middle in
 *  layout units (through y()). The three models stack from staging at the
 *  bottom to marts on top. */
const HOOK = { row: 442, rawX: 120, rawW: 340, stackX: 645, stackW: 396, dashX: 1226, dashW: 340, boxH: 104, modelH: 68, modelGap: 14, easelX: 1626, easelW: 176, easelH: 253, big: 32, mid: 30, under: 28 };
const OVER_PROBES: typeof HOOK = { row: 253, rawX: 120, rawW: 260, stackX: 700, stackW: 300, dashX: 1320, dashW: 260, boxH: 80, modelH: 52, modelGap: 12, easelX: 1660, easelW: 140, easelH: 202, big: 26, mid: 24, under: 24 };
/** The row part of the way (`p`) from the first to the second. */
const rowAt = (p: number) =>
  Object.fromEntries(Object.entries(HOOK).map(([k, v]) => [k, v + (OVER_PROBES[k as keyof typeof HOOK] - v) * p])) as typeof HOOK;
/** How strongly the empty places are drawn before they are named. */
const FAINT = 0.4;
/** The platypus (1516 by 1000), under the stack while the hook is up, then
 *  beside the probes. Drawn at 330 by 218, under half its pixels, so it stays
 *  sharp at 4K. */
const PLATY_W = 330;
const PLATY_H = 218;
/** How far under the row's middle it stands, clear of the "built with dbt"
 *  line, the lowest text under the stack. */
const PLATY_DROP = 270;
const PLATY_B_X = 1460;
/** The probes: a ruled list of plain text under the row, its left and right
 *  edges, its first row's top (layout units) and each row's height. */
const LIST_X = 120;
const LIST_R = 1250;
const LIST_TOP = 394;
const LIST_STEP = 119;

type Probe = {
  head: React.ReactNode;
  at: number;
  parts: number[];
  topics: { text: string; at: number }[];
};

/**
 * The opening. The layer an analytics engineer owns, drawn as the place
 * between two others: raw tables on the left, a dashboard on the right (the
 * easel beside it), under the title that says so, and between them an empty place that becomes a stack of
 * three models, staging at the bottom and marts on top, with the platypus,
 * this video's hero (half one animal and half another), settling under it.
 * Raw tables go in and models come out, clean, tested and documented, built
 * with dbt, and the two ends take their names, data engineering and
 * analytics. Then the title leaves, the row shrinks and slides up, the platypus steps aside, and the
 * page's four probes come in as a ruled list of plain text, one per beat:
 * each one's name under the highlighter as it is said, its topics as a line
 * of words, and, small and right-aligned, the parts that answer it. "Layers
 * from staging to marts" lights the stack it points at.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("hook").from;
  const rawAt = n.word("hook", "raw tables");
  const dashAt = n.word("hook", "A dashboard");
  const betweenAt = n.word("hook", "Between the two");
  const layerAt = n.word("hook", "a layer of models");
  const ownsAt = n.word("hook", "owns it");
  const goInAt = n.word("hook-more", "go in");
  const words = [
    { text: "Clean,", at: n.word("hook-more", "clean") },
    { text: "tested,", at: n.word("hook-more", "tested") },
    { text: "documented", at: n.word("hook-more", "documented") },
  ];
  const comeOutAt = n.word("hook-more", "come out");
  const dbtAt = n.word("hook-more", "dbt");
  const deAt = n.word("hook-more", "data engineering");
  const analyticsAt = n.word("hook-more", "analytics");
  const probeFrom = n.beat("probe").from;
  const stagingAt = n.word("probe-practice", "layers from staging to marts");
  const end = n.beat("probe-tradeoffs").to;

  const probes: Probe[] = [
    {
      head: "SQL and modeling",
      at: n.word("probe-model", "SQL and modeling"),
      parts: [partOf("ae-facts-and-grain"), partOf("ae-changing-dimensions"), partOf("ae-advanced-sql")],
      topics: [
        { text: "Facts and dimensions", at: n.word("probe-model", "facts and dimensions") },
        { text: "star schemas", at: n.word("probe-model", "star schemas") },
        { text: "grain", at: n.word("probe-model", "the grain") },
        { text: "slowly changing dimensions", at: n.word("probe-model", "slowly changing dimensions") },
      ],
    },
    {
      head: "dbt",
      at: n.word("probe-dbt", "dbt itself"),
      parts: [partOf("ae-dbt"), partOf("ae-incremental"), partOf("ae-testing")],
      topics: [
        { text: "Models", at: n.word("probe-dbt", "models") },
        { text: "refs", at: n.word("probe-dbt", "refs") },
        { text: "sources", at: n.word("probe-dbt", "sources") },
        { text: "tests", at: n.word("probe-dbt", "tests") },
        { text: "materializations", at: n.word("probe-dbt", "materializations") },
        { text: "documentation", at: n.word("probe-dbt", "documentation") },
      ],
    },
    {
      head: "Software practice",
      at: n.word("probe-practice", "Software practice"),
      parts: [partOf("ae-dbt"), partOf("ae-testing")],
      topics: [
        { text: "Version control", at: n.word("probe-practice", "version control") },
        { text: "continuous integration", at: n.word("probe-practice", "continuous integration") },
        { text: "staging to marts", at: stagingAt },
        { text: "DRY SQL", at: n.word("probe-practice", "SQL that doesn't repeat itself") },
      ],
    },
    {
      head: "Trade-offs",
      at: n.word("probe-tradeoffs", "trade-offs"),
      parts: [partOf("ae-dbt"), partOf("ae-incremental"), partOf("ae-warehousing")],
      topics: [
        { text: "View, table or incremental", at: n.word("probe-tradeoffs", "a view") },
        { text: "cost against freshness", at: n.word("probe-tradeoffs", "cost against freshness") },
      ],
    },
  ];

  // The title and the hook's words step back in the pause before "probe";
  // the row slides up and the platypus steps aside as the beat begins.
  const wordsOut = probeFrom - 14;
  const g = rowAt(ease(frame, probeFrom - 6, 22));
  const rowY = y(g.row);
  const stackH = 3 * g.modelH + 2 * g.modelGap;
  const stackTop = rowY - stackH / 2;
  const modelY = (i: number) => stackTop + (2 - i) * (g.modelH + g.modelGap);
  const stagingY = modelY(0) + g.modelH / 2;
  const martsY = modelY(2) + g.modelH / 2;
  // Raw tables go into staging, the bottom model; the dashboard reads from
  // marts, the top one. Each arrow turns in the middle of its gap.
  const leftMid = (g.rawX + g.rawW + g.stackX) / 2;
  const rightMid = (g.stackX + g.stackW + g.dashX) / 2;
  const listTop = y(LIST_TOP);
  const step = h(LIST_STEP);
  const glide = ease(frame, probeFrom - 6, 26);
  const platyA = { x: HOOK.stackX + (HOOK.stackW - PLATY_W) / 2, y: y(HOOK.row) + PLATY_DROP };
  const platyB = { x: PLATY_B_X, y: listTop + 2 * step - PLATY_H / 2 };

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={rawAt} level={-31} />
      <Sfx name="el-tap" at={dashAt} level={-31} />
      <Sfx name="el-pop" at={dashAt + 6} level={-30} />
      <Sfx name="el-pencil" at={betweenAt} level={-36} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} name="el-tap" at={layerAt + i * 5} level={-35} />
      ))}
      <Sfx name="el-pop" at={ownsAt} level={-30} />
      <Sfx name="el-pencil" at={goInAt} level={-36} />
      {words.map((w) => (
        <Sfx key={w.text} name="el-tap" at={w.at} level={-36} />
      ))}
      <Sfx name="el-pencil" at={comeOutAt} level={-36} />
      <Sfx name="el-tap" at={dbtAt} level={-33} />
      <Sfx name="el-whoosh" at={probeFrom - 6} level={-36} />
      {probes.map((p) => (
        <Sfx key={p.at} name="el-tap" at={p.at} level={-31} />
      ))}
      {probes.flatMap((p) => p.topics.map((t) => <Sfx key={t.text} name="el-tap" at={t.at} level={-37} />))}

      <Drift from={from} to={end + 40} scale={0.02}>
        {/* Inked before frame 0, so the video's first frame (its poster) is
            not a blank page. */}
        <Kicker at={-14}>Analytics engineer interview questions</Kicker>
        <Headline lead="Between raw tables" turn="and the dashboard" at={-24} turnAt={-24} out={wordsOut} size={62} />

        {/* The row, which shrinks and slides up as the probes begin. */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* The three places wait as faint dashed outlines from the first
              frame (the video's poster), and each is drawn as it is named. */}
          <Box x={g.rawX} y={rowY - g.boxH / 2} w={g.rawW} h={g.boxH} at={-14} out={rawAt + 4} dashed strength={FAINT} />
          <Box x={g.dashX} y={rowY - g.boxH / 2} w={g.dashW} h={g.boxH} at={-14} out={dashAt + 4} dashed strength={FAINT} />
          <Box x={g.rawX} y={rowY - g.boxH / 2} w={g.rawW} h={g.boxH} at={rawAt} size={g.big}>
            Raw tables
          </Box>
          <Box x={g.dashX} y={rowY - g.boxH / 2} w={g.dashW} h={g.boxH} at={dashAt} size={g.big}>
            Dashboard
          </Box>
          <Spot id="ae-interview-dashboard" at={dashAt + 6} left={g.easelX} top={rowY - g.easelH / 2} width={g.easelW} height={g.easelH} phase={40} amp={3} />

          {/* Between the two, the empty place darkens, then the models
              fill it. */}
          <Box
            x={g.stackX}
            y={stackTop}
            w={g.stackW}
            h={stackH}
            at={-14}
            out={layerAt + 8}
            dashed
            strength={FAINT + (1 - FAINT) * ease(frame, betweenAt - 2, 12)}
          />
          {["Staging", "Intermediate", "Marts"].map((name, i) => (
            <Box key={name} x={g.stackX} y={modelY(i)} w={g.stackW} h={g.modelH} size={g.mid} at={layerAt + i * 5} markAt={stagingAt + 4 + i * 3} markOut={n.beat("probe-tradeoffs").from - 6}>
              {name}
            </Box>
          ))}
          {/* The page's name for the layer the role owns, over the stack. It
              steps back with the hook's words: after the slide it would sit
              level with the kicker. */}
          <div
            style={{
              position: "absolute",
              left: g.stackX - 100,
              width: g.stackW + 200,
              top: stackTop - 16 - g.under * 1.3,
              textAlign: "center",
              ...note(g.under, INK_SOFT),
              whiteSpace: "nowrap",
              opacity: ease(frame, layerAt + 6, 12) * (1 - ease(frame, wordsOut, 10)),
            }}
          >
            The transformation layer
          </div>
          <Flow
            points={[
              [g.rawX + g.rawW + 14, rowY],
              [leftMid, rowY],
              [leftMid, stagingY],
              [g.stackX - 14, stagingY],
            ]}
            at={goInAt}
            dur={16}
          />
          <Flow
            points={[
              [g.stackX + g.stackW + 14, martsY],
              [rightMid, martsY],
              [rightMid, rowY],
              [g.dashX - 14, rowY],
            ]}
            at={comeOutAt}
            dur={16}
          />

          {/* What comes out, under the stack. */}
          <div
            style={{
              position: "absolute",
              left: g.stackX - 100,
              width: g.stackW + 200,
              top: rowY + stackH / 2 + 24,
              textAlign: "center",
              ...note(30, INK),
              whiteSpace: "nowrap",
              opacity: 1 - ease(frame, wordsOut, 10),
            }}
          >
            {words.map((w, k) => (
              <span key={w.text} style={{ opacity: ease(frame, w.at - 2, 10) }}>
                {k ? " " : ""}
                {w.text}
              </span>
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: g.stackX - 100,
              width: g.stackW + 200,
              top: rowY + stackH / 2 + 78,
              textAlign: "center",
              ...note(g.under, INK_SOFT),
              whiteSpace: "nowrap",
              opacity: ease(frame, dbtAt - 8, 10) * (1 - ease(frame, wordsOut, 10)),
            }}
          >
            Usually built with <Badge tone="gray" size={g.under} style={{ marginLeft: 6, opacity: ease(frame, dbtAt - 2, 10) }}>dbt</Badge>
          </div>

          {/* The two ends take their names, and keep them: they ride up
              with the row and stay over the probes, since "between data
              engineering and analytics" is the role's definition. */}
          {[
            { text: "Data engineering", x: g.rawX, w: g.rawW, at: deAt },
            { text: "Analytics", x: g.dashX, w: g.dashW, at: analyticsAt },
          ].map((c) => (
            <div
              key={c.text}
              style={{
                position: "absolute",
                left: c.x - 40,
                width: c.w + 80,
                top: rowY + g.boxH / 2 + 28,
                textAlign: "center",
                ...note(g.under, INK_SOFT),
                whiteSpace: "nowrap",
                opacity: ease(frame, c.at - 2, 12),
                transform: `translateY(${(1 - ease(frame, c.at - 2, 12)) * 8}px)`,
              }}
            >
              {c.text}
            </div>
          ))}
        </div>

        {/* The platypus settles under the models it owns, then steps aside
            for the probes. */}
        <Spot
          id="ae-interview-platypus"
          at={ownsAt}
          left={platyA.x + (platyB.x - platyA.x) * glide}
          top={platyA.y + (platyB.y - platyA.y) * glide}
          width={PLATY_W}
          height={PLATY_H}
          amp={4}
        />

        {/* The four probes, one per beat. */}
        {probes.map((p, i) => {
          const q = ease(frame, p.at - 4, 14);
          if (q <= 0) return null;
          const top = listTop + i * step;
          const next = probes[i + 1]?.at;
          return (
            <React.Fragment key={p.at}>
              <div
                style={{
                  position: "absolute",
                  left: LIST_X,
                  top: top + 22,
                  width: LIST_R - LIST_X,
                  opacity: q,
                  transform: `translateY(${(1 - q) * -10}px)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 30 }}>
                  <span style={{ ...note(30, INK), whiteSpace: "nowrap", marginLeft: "-0.14em" }}>
                    <Mark at={p.at + 2} out={next === undefined ? undefined : next - 4}>
                      {p.head}
                    </Mark>
                  </span>
                  <span style={{ ...label(22, BLUE_INK), whiteSpace: "nowrap", opacity: ease(frame, p.at + 12, 12) }}>
                    <PartsLabel parts={p.parts} />
                  </span>
                </div>
                <div style={{ ...note(24, INK), marginTop: 14, whiteSpace: "nowrap" }}>
                  {p.topics.map((t, k) => (
                    <span key={t.text} style={{ opacity: ease(frame, t.at - 2, 10) }}>
                      {k ? <span style={{ color: INK_SOFT }}> · </span> : null}
                      {t.text}
                    </span>
                  ))}
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: LIST_X,
                  top: top + step,
                  width: (LIST_R - LIST_X) * ease(frame, p.at - 2, 18),
                  height: 1,
                  background: HAIRLINE,
                }}
              />
            </React.Fragment>
          );
        })}
      </Drift>
    </AbsoluteFill>
  );
};
