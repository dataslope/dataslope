import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { Badge, Ink } from "../../editorial/ui";
import { SANS } from "../../theme/fonts";
import { ds } from "../../theme/brand";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { gapOf, type Job, money, NIGHTS, SLOWEST, SQL, whole } from "./data";
import { ADDED, colsOf, DataTable, Drift, DRIFT_ORIGIN, geoOf, Headline, lineOf, Listing, listingHeight, MARK_OK, OK_INK, RIGHT, signed, SQL_AT, Svg, X0 } from "./parts";

const FIG_X = 960;
const HOUR = 3600;

/**
 * What to ship. The assistant's statement is back where it stood in the hook,
 * and each fix opens its own lines in it, marked, so the eye finds only what
 * was added: start an hour early, merge on the order id, mark what the app no
 * longer has. Beside it, the hour to scale against the slowest save, then the
 * check that runs before finance reads. Last, all three versions over the
 * same three nights, and the night the check stops the other two.
 */
export const ShipScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ship").from;
  const smallAt = n.word("ship", "one small job");
  const hourAt = n.word("ship-back", "Start an hour before");
  const latestAt = n.word("ship-back", "the latest change");
  const slowAt = n.word("ship-back", "The slowest save");
  const plentyAt = n.word("ship-back", "an hour is plenty");
  const mergeAt = n.word("ship-merge", "Merge on the order id");
  const twiceAt = n.word("ship-merge", "reading an order twice");
  const nothingAt = n.word("ship-merge", "changes nothing");
  const idsAt = n.word("ship-gone", "Fetch just the ids");
  const goneAt = n.word("ship-gone", "mark the orders");
  const beforeAt = n.word("ship-check", "before finance sees");
  const compareAt = n.word("ship-check", "compare the count");
  const sameAt = n.word("ship-check", "as of the same moment");
  const differAt = n.word("ship-check", "If they differ");
  const pageAt = n.word("ship-check", "page someone");
  const nightsAt = n.word("ship-nights", "Over the same three nights");
  const centAt = n.word("ship-nights", "matches to the cent");
  const againAt = n.word("ship-nights", "Run the last night again");
  const nothing2At = n.word("ship-nights", "nothing changes");
  const catchAt = n.word("ship-catch", "stopped the assistant's script");
  const mergeCatchAt = n.word("ship-catch", "stopped the merge alone");
  const oneAt = n.word("ship-catch", "over one missing order");
  const end = n.beat("ship-catch").to;

  const lines = SQL.ship;
  const top = y(SQL_AT.y);
  const interval = lineOf(lines, "interval");
  const on = lineOf(lines, ")) a ON");
  const added = lines.map((_, i) => i).filter((i) => i > on);
  const goneTop = top + listingHeight(lines.length, SQL_AT.size) + 20;

  // The hour, to scale.
  const barY = top + 74;
  const barW = RIGHT - FIG_X;
  const slowW = (SLOWEST / HOUR) * barW;
  const barOut = beforeAt - 8;

  // The check, on the third night's numbers.
  const night = NIGHTS[2];
  const check = {
    cols: ["paid orders", "count", "total"],
    rows: [
      ["app", whole(night.app.count), money(night.app.total)],
      ["warehouse", whole(night.ship.count), money(night.ship.total)],
    ],
  };
  const checkG = geoOf(check, FIG_X, top, h, { bodySize: 26, headSize: 22, headH: 44, rowH: 52 });

  // Every version, every night.
  const gridTop = y(660);
  const VERSIONS: { job: Job; name: string; at: number }[] = [
    { job: "ship", name: "The version to ship", at: nightsAt },
    { job: "append", name: "The assistant’s script", at: catchAt - 14 },
    { job: "merge", name: "The merge alone", at: mergeCatchAt - 14 },
  ];
  const colX = (i: number) => FIG_X + 360 + (i * (RIGHT - FIG_X - 360)) / 2;
  const rowY = (i: number) => gridTop + h(48) + i * h(62);
  const stopAt = (job: Job) => (job === "append" ? catchAt + 14 : mergeCatchAt + 14);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={mergeAt + 6} level={-34} />
      <Sfx name="el-tap" at={hourAt + 6} level={-33} />
      <Sfx name="el-tap" at={goneAt} level={-33} />
      <Sfx name="el-chime" at={centAt + 8} level={-33} />
      <Sfx name="el-tap" at={catchAt + 14} level={-32} />
      <Sfx name="el-tap" at={mergeCatchAt + 14} level={-32} />
      <Drift from={from} to={end + 30} scale={0.012} origin={DRIFT_ORIGIN}>
        <Headline at={from - 4} lead="Ship this instead:" turn="one small job a night" turnAt={smallAt - 6} size={66} />
        <Ink at={from} out={hourAt - 4} style={{ left: X0, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          What the assistant wrote
        </Ink>
        <Ink at={hourAt + 4} style={{ left: X0, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          The same statement, with <span style={{ background: ADDED, borderLeft: `6px solid ${ds("green")}`, padding: "1px 8px 2px" }}>what it needed</span>
        </Ink>
        <Listing
          lines={lines}
          x={SQL_AT.x}
          top={top}
          width={SQL_AT.w}
          size={SQL_AT.size}
          at={from}
          lineAt={lines.map((_, i) => (i === interval ? hourAt + 6 : i > on ? mergeAt + 22 + (i - on) * 8 : from + 2 + i * 3))}
          rowIn={lines.map((_, i) => (i === interval ? hourAt : i > on ? mergeAt + 14 + (i - on) * 8 : undefined))}
          was={[
            { line: 0, until: mergeAt + 2, text: SQL.append[0] },
            { line: on, until: mergeAt + 10, text: SQL.append[SQL.append.length - 1] },
          ]}
          added={[
            { line: interval, at: hourAt + 8 },
            { line: 0, at: mergeAt + 6 },
            { line: on, at: mergeAt + 14 },
            ...added.map((line) => ({ line, at: mergeAt + 24 + (line - on) * 8 })),
          ]}
        />
        <Listing
          lines={SQL.gone}
          x={SQL_AT.x}
          top={goneTop}
          width={SQL_AT.w}
          size={SQL_AT.size}
          at={idsAt - 4}
          lineAt={[goneAt - 4, idsAt + 2, idsAt + 8]}
          added={[
            { line: 1, at: idsAt + 8 },
            { line: 2, at: idsAt + 14 },
            { line: 0, at: goneAt },
          ]}
        />

        {/* An hour back, against the slowest save. */}
        <Ink at={hourAt} out={barOut} style={{ left: FIG_X, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          Read again every night: the hour before the latest change
        </Ink>
        <Svg opacity={1 - ease(frame, barOut, 10)}>
          <rect x={RIGHT - barW * ease(frame, hourAt + 6, 30)} y={barY - 26} width={barW * ease(frame, hourAt + 6, 30)} height={52} rx={6} fill={BAR} opacity={0.2} />
          <line x1={RIGHT} y1={barY - 44} x2={RIGHT} y2={barY + 44} stroke={BAR} strokeWidth={4} opacity={ease(frame, latestAt - 4, 10)} />
          <rect x={RIGHT - slowW * ease(frame, slowAt + 4, 16)} y={barY - 26} width={slowW * ease(frame, slowAt + 4, 16)} height={52} fill={ds("orange", 500)} />
        </Svg>
        <Ink at={hourAt + 24} out={barOut} style={{ left: FIG_X, top: barY + 54, ...note(26, BLUE_INK), whiteSpace: "nowrap" }}>
          One hour<span style={{ color: INK, opacity: ease(frame, plentyAt, 10) }}> is plenty</span>
        </Ink>
        <Ink at={slowAt + 8} out={barOut} style={{ left: RIGHT - 420, width: 420, top: barY + 54, ...note(26, ds("orange", 500)), textAlign: "right", whiteSpace: "nowrap" }}>
          Slowest save: <span style={TABULAR}>{SLOWEST}</span> seconds
        </Ink>
        {/* Read twice, still one row. */}
        <Ink at={twiceAt} out={barOut} style={{ left: FIG_X, top: barY + 150, ...note(28, INK), whiteSpace: "nowrap" }}>
          Read an order twice: <span style={{ color: OK_INK, opacity: ease(frame, nothingAt, 10) }}>still one row</span>
        </Ink>

        {/* The check, before finance reads. */}
        <Ink at={beforeAt} style={{ left: FIG_X, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          The check, before finance sees it<span style={{ opacity: ease(frame, sameAt, 10), color: INK_SOFT }}>, both as of 2:00</span>
        </Ink>
        <DataTable
          g={checkG}
          cols={colsOf(check, { total: { numeric: true } })}
          at={beforeAt + 2}
          rows={check.rows.map((cells, i) => ({ cells, at: compareAt - 8 + i * 8 }))}
          marks={[0, 1].flatMap((row) => [1, 2].map((col) => ({ row, col, at: compareAt + 10 + (col - 1) * 14, color: MARK_OK })))}
        />
        <Ink at={differAt - 14} style={{ left: FIG_X, top: checkG.rowTop(2) + 24, ...note(26, INK), whiteSpace: "nowrap", display: "flex", gap: 12, alignItems: "center" }}>
          <Tick at={differAt - 12} size={23} />
          <span>
            <span style={{ color: OK_INK }}>Same:</span> finance reads it
          </span>
        </Ink>
        <Ink at={differAt} style={{ left: FIG_X + 400, top: checkG.rowTop(2) + 24, ...note(26, INK), whiteSpace: "nowrap" }}>
          <span style={{ color: ACCENT_INK }}>Different:</span> stop<span style={{ opacity: ease(frame, pageAt, 8) }}>, and page someone</span>
        </Ink>

        {/* Three versions over the same nights. */}
        {VERSIONS.map(({ job, name, at }, r) => (
          <React.Fragment key={job}>
            <div style={{ position: "absolute", left: FIG_X, top: rowY(r) - h(12), width: (RIGHT - FIG_X) * ease(frame, at, 18), height: 1, background: HAIRLINE }} />
            <Ink at={at} style={{ left: FIG_X, top: rowY(r), ...note(26, INK), whiteSpace: "nowrap" }}>
              {name}
            </Ink>
            {NIGHTS.map((_, i) => {
              const gap = gapOf(job, i).total;
              const halted = job !== "ship" && i > 0;
              const cellAt = job === "ship" ? centAt + i * 7 : at + 8 + i * 6;
              if (halted && i === 2) return null;
              return (
                <Ink
                  key={i}
                  at={cellAt}
                  style={{ left: colX(i) - 170, width: 170, textAlign: "right", top: rowY(r), ...note(26, gap === 0 ? OK_INK : ACCENT_INK), whiteSpace: "nowrap" }}
                >
                  <span style={TABULAR}>{signed(gap)}</span>
                </Ink>
              );
            })}
            {job === "ship" ? null : (
              // Stopped by the second night's gap, so there is no third.
              <Ink at={stopAt(job)} style={{ left: colX(2) - 200, width: 200, textAlign: "right", top: rowY(r) - 5 }}>
                <Badge tone="red" size={26} style={{ fontFamily: SANS }}>
                  Stopped
                </Badge>
              </Ink>
            )}
          </React.Fragment>
        ))}
        {NIGHTS.map((_, i) => (
          <Ink key={i} at={nightsAt + 4 + i * 8} style={{ left: colX(i) - 200, width: 200, textAlign: "right", top: gridTop, ...label(23, INK_SOFT), whiteSpace: "nowrap" }}>
            Night {i + 1}
          </Ink>
        ))}
        <Ink at={againAt} out={catchAt - 24} style={{ left: FIG_X, top: rowY(1), ...note(26, INK_SOFT), whiteSpace: "nowrap" }}>
          Night 3, run again<span style={{ opacity: ease(frame, nothing2At, 10), color: OK_INK }}>: nothing changes</span>
        </Ink>
        <Ink at={oneAt} style={{ left: FIG_X, top: rowY(3), ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
          One missing order is enough to stop it
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
