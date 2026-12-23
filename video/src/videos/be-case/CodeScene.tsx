import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { clock, RELEASE_CODE, SAMPLE, SHOP, TIMELINE } from "./data";
import { Arrow, DiffListing, diffHeight, diffWidth, Drift, FileTab, Headline, Line, Mark, MiniStair, MonoLine } from "./parts";

const X = 96;
const SIZE = 22;
const ADDED_LINE = RELEASE_CODE.findIndex((l) => l.startsWith("+"));
const LOOP_LINE = RELEASE_CODE.findIndex((l) => l.includes("for p in parcels"));

/** The two tables, side by side, right of the listing. */
const T1 = 900;
const T2 = 1420;
const T1_W = 330;
const T2_W = 380;
const HEAD_H = 46;
const ROW_H = 50;

/**
 * The release, read beside the trace. The listing comes in plain, then as the
 * diff it is: one added line. That line reads like a field, but the arrival
 * times are in a second table, so each pass of the loop goes and asks for its
 * own: the loop's line and the added one light together, once per parcel, and
 * a query crosses from that parcel's row to its estimate. Then the count: one
 * for the list, and one per row.
 */
export const CodeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("code").from;
  const traceAt = n.word("code", "With a trace");
  const andAt = n.word("code", "a release to read");
  const oneAt = n.word("code", "The release is one line");
  const fieldAt = n.word("code-line", "it reads like a field");
  const tableAt = n.word("code-line", "live in another table");
  const everyAt = n.word("code-line", "every parcel sends a query");
  const listAt = n.word("code-line", "One for the list");
  const perAt = n.word("code-line", "then one per row");
  const nAt = n.word("code-line", "N plus one query");
  const end = n.beat("code-line").to;

  const top = y(282);
  const w = diffWidth(RELEASE_CODE, SIZE);
  const tTop = y(300);
  const rowMid = (k: number) => tTop + HEAD_H + k * ROW_H + ROW_H / 2;

  // Each pass of the loop: one parcel, one query across and back.
  const PASS = 15;
  const passes = SAMPLE.map((_, k) => everyAt - 4 + k * PASS);

  const cell = (text: React.ReactNode, w_: number, mono = false) => (
    <span style={{ width: w_, flex: "none", ...(mono ? { fontFamily: MONO, fontSize: 22, fontWeight: 500, color: INK } : note(22, INK)) }}>{text}</span>
  );
  const table = (x: number, width: number, name: string, cols: readonly [string, number][], rows: readonly (readonly string[])[], at: number) => (
    <>
      <Line x={x} y={tTop - 44} at={at} size={22}>
        <MonoLine size={22}>{name}</MonoLine>
      </Line>
      <Ink at={at + 2} dur={14} style={{ left: x, top: tTop, width, height: HEAD_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
        {cols.map(([c, cw]) => (
          <span key={c} style={{ ...label(20, INK_SOFT), width: cw, flex: "none" }}>
            {c}
          </span>
        ))}
      </Ink>
      {rows.map((r, k) => {
        const lit = Math.max(ease(frame, passes[k], 6) * (1 - ease(frame, passes[k] + PASS + 2, 8)), 0);
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: x, top: tTop + HEAD_H + k * ROW_H, width: width * ease(frame, at + k * 2, 14), height: 1, background: HAIRLINE, opacity: 0.4 }} />
            <div
              style={{ position: "absolute", left: x - 10, top: tTop + HEAD_H + k * ROW_H + 5, width: width + 10, height: ROW_H - 9, background: HIGHLIGHT, borderRadius: 4, opacity: lit }}
            />
            <Ink at={at + 4 + k * 3} dur={12} style={{ left: x, top: tTop + HEAD_H + k * ROW_H, width, height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
              {r.map((v, j) => (
                <React.Fragment key={j}>{cell(v, cols[j][1])}</React.Fragment>
              ))}
            </Ink>
          </React.Fragment>
        );
      })}
    </>
  );

  const stmtY = y(660);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={traceAt + 4} level={-32} />
      <Sfx name="el-pencil" at={andAt} level={-36} />
      <Sfx name="el-tap" at={oneAt + 4} level={-33} />
      <Sfx name="el-pencil" at={tableAt} level={-36} />
      {passes.map((at, k) => (
        <Sfx key={k} name="el-tap" at={at + 4} level={-36} />
      ))}

      <Drift from={from} to={end + 30} scale={0.02}>
        <Headline lead="One added line," turn="one more query per parcel." at={oneAt - 2} turnAt={everyAt} size={68} />
        <Headline lead="A trace," turn="and a release." at={traceAt} turnAt={andAt} out={oneAt - 8} size={68} />

        {/* ── The release ── */}
        <FileTab x={X} top={top - 40} at={andAt - 6} name="parcels.py">
          the {clock(TIMELINE.released)} release
        </FileTab>
        <DiffListing
          lines={RELEASE_CODE}
          x={X}
          top={top}
          width={w}
          size={SIZE}
          at={andAt - 6}
          signsAt={oneAt + 2}
          marks={[
            { line: ADDED_LINE, at: fieldAt, text: "p.estimate.arrives" },
            ...passes.map((at) => ({ line: LOOP_LINE, at: at - 3, out: at + PASS - 6, text: "for p in parcels" })),
          ]}
        />

        {/* ── The trace it is read beside, until the tables need the room ── */}
        <Line x={T1} y={top - 38} at={traceAt + 2} out={fieldAt - 16} size={22} color={INK_SOFT}>
          The trace: <Num>{SHOP.release}</Num> queries, one after another
        </Line>
        <MiniStair x={T1} y={top + 4} w={880} h={diffHeight(RELEASE_CODE.length, SIZE) - 8} at={traceAt + 4} dur={46} out={fieldAt - 16} />

        {/* ── Two tables, and a query per row ── */}
        {table(
          T1,
          T1_W,
          "parcels",
          [
            ["id", 80],
            ["status", 250],
          ],
          SAMPLE.map((p) => [String(p.id), p.status]),
          fieldAt - 4,
        )}
        {table(
          T2,
          T2_W,
          "estimates",
          [
            ["parcel_id", 160],
            ["arrives", 220],
          ],
          SAMPLE.map((p) => [String(p.id), p.arrives]),
          tableAt - 2,
        )}
        {passes.map((at, k) => (
          <Arrow key={k} from={[T1 + T1_W + 16, rowMid(k)]} to={[T2 - 26, rowMid(k)]} at={at} dur={12} color={ACCENT} />
        ))}
        <Line x={T1} y={tTop + HEAD_H + SAMPLE.length * ROW_H + 12} at={everyAt + PASS * SAMPLE.length} size={22} color={INK_SOFT}>
          And so on, for all <Num>{SHOP.parcels}</Num>
        </Line>

        {/* ── One, then N ── */}
        {[
          { at: listAt, count: "1", what: "for the list", sql: `SELECT … FROM parcels WHERE customer_id = ${SHOP.id}` },
          { at: perAt, count: "N", what: "one per row", sql: `SELECT … FROM estimates WHERE parcel_id = ${SHOP.ids[0]}, then ${SHOP.ids[1]}, …` },
        ].map((r, i) => (
          <React.Fragment key={r.count}>
            <Ink at={r.at} dur={14} style={{ left: T1, top: stmtY + i * 118, display: "flex", whiteSpace: "nowrap", ...headline(46) }}>
              <span style={{ width: 62, color: i ? ACCENT_INK : INK }}>{r.count}</span>
              <span>{r.what}</span>
            </Ink>
            <Ink at={r.at + 4} dur={14} style={{ left: T1 + 62, top: stmtY + i * 118 + 56, whiteSpace: "nowrap" }}>
              <MonoLine size={20} color={INK_SOFT}>
                {r.sql}
              </MonoLine>
            </Ink>
          </React.Fragment>
        ))}
        <Ink at={nAt - 2} dur={16} style={{ left: T1, top: stmtY + 244, whiteSpace: "nowrap", ...headline(46) }}>
          <Mark at={nAt + 4}>An N+1 query</Mark>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
