import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, INK, INK_SOFT, TABULAR, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { VECTOR } from "./data";
import {
  colsOf,
  DataTable,
  Drift,
  geoOf,
  Listing,
  listingHeight,
  Mark,
  MARK_BAD,
  MARK_OK,
  OK,
  OK_INK,
  TableName,
  X0,
} from "./parts";

const TOP = 340;
const SIZE = 24;
const TABLE_X = 1080;
const BARS_Y = 750;
/** The loop's bar, and the room for a bar's name before it. */
const TIME_W = 900;
const TIME_NAME = 160;

/**
 * Question 1, on the page's five prices and quantities: the loop (four
 * lines, a multiplication per row in Python) against the vectorized line (one
 * call into NumPy), the same revenues either way. Then the same product on a
 * million rows: the loop's time as a full bar, and the vectorized line's as
 * the range it falls in, a hundredth to a tenth of that (no measured times: a
 * time belongs to one machine). Then the follow-up: why the loop is slow (marked on its lines), and .apply with a lambda, which takes
 * the df table's place, as the same loop.
 */
export const VectorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("vector").from;
  const qAt = n.word("vector", "Question");
  const textAt = n.word("vector", "Why is vectorization");
  const asked = n.beat("vector").to;
  const fiveAt = n.word("vector-loop", "five prices and quantities");
  const loopAt = n.word("vector-loop", "The loop walks the rows");
  const pyAt = n.word("vector-loop", "multiplying in Python");
  const vecAt = n.word("vector-loop", "The vectorized line");
  const numpyAt = n.word("vector-loop", "which multiplies them in compiled code");
  const oneAt = n.word("vector-loop", "in one call");
  const sameAt = n.word("vector-loop", "The revenues are the same");
  const millionAt = n.word("vector-time", "On a million rows");
  const expectAt = n.word("vector-time", "expect the vectorized line");
  const fasterAt = n.word("vector-time", "ten to a hundred times faster");
  const objectAt = n.word("vector-why", "each number becomes a Python object");
  const typeAt = n.word("vector-why", "its type is checked");
  const applyAt = n.word("vector-why", "Apply with a lambda");
  const stillAt = n.word("vector-why", "still a loop");
  const onlyAt = n.word("vector-only", "Write a loop only");
  const patternAt = n.word("split-in", "the pattern under every groupby");
  const end = n.beat("split-in").to;

  const L = VECTOR.loop;
  const V = VECTOR.vectorized;
  const { faster } = VECTOR;
  const loopH = listingHeight(L.lines.length, SIZE);
  const vecTop = y(TOP) + loopH + h(74);
  const g = geoOf(L, TABLE_X, y(TOP), h, { rowH: 52 });
  const rev = L.cols.indexOf("revenue");
  const A = VECTOR.apply;
  const applyH = listingHeight(A.lines.length, SIZE);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={pyAt + 4} level={-34} />
      <Sfx name="el-pencil" at={oneAt} level={-34} />
      <Sfx name="el-pop" at={sameAt + 4} level={-32} />
      <Sfx name="el-whoosh" at={millionAt} level={-36} />
      <Sfx name="el-pop" at={fasterAt} level={-32} />
      <Sfx name="el-tap" at={applyAt} level={-35} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={1} at={qAt - 4} textAt={textAt - 4} size={62}>
          Why is vectorization preferred over Python loops?
        </QuestionCard>

        {/* ── The loop, and the one line ── */}
        <Note at={loopAt - 4} x={X0} y={y(TOP) - h(40)} dim={onlyAt + 4}>
          <span style={{ ...note(22, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>A Python loop</span>
        </Note>
        <Listing
          lines={L.lines}
          x={X0}
          top={y(TOP)}
          width={680}
          size={SIZE}
          at={asked - 6}
          lineAt={L.lines.map((_, i) => loopAt - 4 + i * 5)}
          marks={[
            { line: 1, at: loopAt + 6, out: vecAt - 2 },
            { line: 2, at: pyAt, out: vecAt - 2 },
            { line: 1, at: objectAt, out: onlyAt },
            { line: 2, at: typeAt, out: onlyAt },
          ]}
          dim={onlyAt + 4}
        />
        <Note at={vecAt - 4} x={X0} y={vecTop - h(40)}>
          <span style={{ ...note(22, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>Vectorized</span>
        </Note>
        <Listing
          lines={V.lines}
          x={X0}
          top={vecTop}
          width={680}
          size={SIZE}
          at={vecAt - 2}
          marks={[{ line: 0, at: oneAt, color: MARK_OK }]}
        />
        <Note at={numpyAt + 4} x={X0 + 700} y={vecTop + listingHeight(1, SIZE) / 2 - 15}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>One call into NumPy</span>
        </Note>

        {/* ── The page's frame, and the revenues both ways ── */}
        <TableName g={g} at={fiveAt - 4} out={applyAt - 8}>
          df
        </TableName>
        <DataTable
          g={g}
          cols={colsOf(L, { revenue: { at: pyAt, ink: BLUE_INK } })}
          at={fiveAt - 4}
          out={applyAt - 8}
          rows={L.rows.map((cells, i) => ({ cells, at: fiveAt + i * 2 }))}
          marks={L.rows.map((_, row) => ({ row, col: rev, at: sameAt + row * 3, color: MARK_OK }))}
        />

        {/* ── apply with a lambda, in the table's place: the same loop ── */}
        <Note at={applyAt - 2} x={TABLE_X} y={y(TOP) - h(40)} dim={onlyAt + 4}>
          <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>apply with a lambda</span>
        </Note>
        <Listing
          lines={A.lines}
          x={TABLE_X}
          top={y(TOP)}
          width={680}
          size={SIZE}
          at={applyAt}
          marks={[{ line: 1, at: stillAt - 2, color: MARK_BAD }]}
          dim={onlyAt + 4}
        />
        <Note at={stillAt} x={TABLE_X} y={y(TOP) + applyH + h(20)} dim={onlyAt + 4}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            A Python call per row: still a loop
          </span>
        </Note>

        {/* ── A million rows: the loop's time, and the range a vectorized line
            falls in, from a hundredth of it to a tenth ── */}
        <Note at={millionAt} x={X0} y={y(BARS_Y) - h(46)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap", ...TABULAR }}>
            <b style={{ fontWeight: 500 }}>1,000,000 rows</b>, time taken
          </span>
        </Note>
        {[
          { name: "the loop", at: millionAt + 6, solid: TIME_W, to: TIME_W, color: ACCENT },
          { name: "vectorized", at: expectAt, solid: TIME_W / faster.high, to: TIME_W / faster.low, color: OK },
        ].map((b, i) => {
          const p = ease(frame, b.at, 22);
          if (p <= 0) return null;
          const top = y(BARS_Y) + i * h(66);
          const bar: React.CSSProperties = { position: "absolute", left: X0 + TIME_NAME, top, height: h(30), borderRadius: 3 };
          return (
            <React.Fragment key={b.name}>
              <div style={{ position: "absolute", left: X0, top: top + h(15) - 15, ...label(24, INK), whiteSpace: "nowrap", opacity: p }}>{b.name}</div>
              <div style={{ ...bar, width: b.to * p, background: `color-mix(in srgb, ${b.color} 35%, transparent)` }} />
              <div style={{ ...bar, width: b.solid * p, background: b.color }} />
            </React.Fragment>
          );
        })}
        <Note at={fasterAt - 2} x={X0 + TIME_NAME + TIME_W / faster.low + 26} y={y(BARS_Y) + h(66) + h(15) - 20}>
          <span style={{ ...note(30, INK), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>
            <Mark at={fasterAt + 4} out={patternAt + 4}>
              {faster.low} to {faster.high}× faster
            </Mark>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
