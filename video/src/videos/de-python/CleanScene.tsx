import React from "react";
import { AbsoluteFill } from "remotion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CLEAN } from "./data";
import {
  colsOf,
  Console,
  consoleHeight,
  DataTable,
  Drift,
  FadeIn,
  geoOf,
  lineOf,
  Listing,
  listingHeight,
  Mark,
  MARK,
  MARK_BAD,
  MARK_OK,
  OK_INK,
  TableName,
  Title,
  X0,
} from "./parts";
import { Mono } from "./mono";

const TOP = 316;
const SIZE = 24;
const RIGHT_X = 1110;

/**
 * Questions 13 and 14. The page's clean(): its four raw rows (whitespace kept
 * visible), the three records it returns, Bob's age None and "bad row"
 * dropped. A quoted name split by hand into four fields and by csv into
 * three; then the rejects kept with their reason. Question 14: to_numeric
 * with errors="coerce" on the video's own four amounts (two become NaN, and
 * are counted), and dates parsed with an explicit format, where a day-first
 * date and February 30 each raise ValueError.
 */
export const CleanScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("clean").from;
  const qAt = n.word("clean", "Question thirteen");
  const textAt = n.word("clean", "How do you clean messy");
  const asked = n.beat("clean").to;
  const stripAt = n.word("clean-page", "Strip whitespace");
  const countAt = n.word("clean-page", "check the field count");
  const convertAt = n.word("clean-page", "convert types");
  const bobAt = n.word("clean-bob", "Bob's missing age becomes none");
  const droppedAt = n.word("clean-bob", "bad row is dropped");
  const splitAt = n.word("clean-csv", "Split on commas yourself");
  const smithAt = n.word("clean-csv", "Smith comma Jo");
  const fourAt = n.word("clean-csv", "becomes four fields");
  const moduleAt = n.word("clean-csv", "The CSV module reads three");
  const silenceAt = n.word("clean-reject", "don't drop bad rows in silence");
  const rejectAt = n.word("clean-reject", "Send them to a reject list");
  const reasonAt = n.word("clean-reject", "with the reason");
  const countThemAt = n.word("clean-reject", "count them");
  const q14At = n.word("parse", "Question fourteen");
  const q14TextAt = n.word("parse", "How do you parse numbers");
  const coerceAt = n.word("parse-num", "to numeric with errors equals coerce");
  const nanAt = n.word("parse-num", "into not a number");
  const naAt = n.word("parse-num", "n slash a");
  const commaAt = n.word("parse-num", "twelve hundred with a comma");
  const stripCommaAt = n.word("parse-fix", "Strip the thousands comma first");
  const survivesAt = n.word("parse-fix", "twelve hundred survives");
  const leftAt = n.word("parse-fix", "count what's left");
  const rejectListAt = n.word("parse-fix", "send it to a reject list");
  const formatAt = n.word("parse-date", "parse with an explicit format");
  const catchAt = n.word("parse-date", "catch the value error");
  const dayAt = n.word("parse-date", "A day-first date fails");
  const febAt = n.word("parse-date", "February thirtieth");
  const end = n.beat("parse-date").to;
  // Question 13's card leaves on "Question fourteen"; its figures stay until
  // question 14's text writes in, so the page is never empty between them.
  const card13Out = q14At - 4;
  const out13 = q14TextAt - 4;

  // ── 13 ──
  const FN = CLEAN.fn;
  const fnTop = y(TOP);
  const rawLines = CLEAN.raw.map((r) => JSON.stringify(r));
  const rawTop = y(TOP);
  const outTop = rawTop + consoleHeight(rawLines.length, SIZE) + h(64);
  const PO = CLEAN.page.out;
  const Q = CLEAN.quoted.lines;
  // The quoted comma takes clean(raw)'s place, once Bob and "bad row" are said.
  const outPage = splitAt - 6;
  const qTop = outTop;
  const QR = CLEAN.quarantine.lines;
  const qrH = listingHeight(QR.length, SIZE);

  // ── 14 ──
  const NU = CLEAN.numeric;
  const NN = CLEAN.normalized;
  // The listing: the page-style coerce, then the same with the thousands
  // comma stripped first.
  const numLines = [...NU.lines, ...NN.lines];
  const table = {
    cols: ["", "amounts", "to_numeric", "comma stripped"],
    rows: NU.rows.map((r, i) => [r[0], JSON.stringify(NU.inputs[i]), r[1], NN.rows[i][1]]),
  };
  const tg = geoOf(table, RIGHT_X + 20, y(TOP), h, { rowH: 50, bodySize: 24 });
  const bad = table.rows.flatMap((r, i) => (r[2] === "NaN" ? [i] : []));
  const saved = table.rows.findIndex((r) => r[2] === "NaN" && r[3] !== "NaN");
  const left = table.rows.findIndex((r) => r[3] === "NaN");
  const numH = listingHeight(numLines.length, SIZE);
  const DT = CLEAN.dates.lines;
  // The numbers leave as the dates start, which take their place.
  const outNums = formatAt - 14;
  const dtTop = y(TOP);
  const DO = CLEAN.dates.out;

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={countAt} level={-36} />
      <Sfx name="el-pop" at={bobAt + 4} level={-34} />
      <Sfx name="el-scratch" at={droppedAt + 4} level={-33} />
      <Sfx name="el-scratch" at={fourAt + 4} level={-34} />
      <Sfx name="el-pop" at={moduleAt + 4} level={-34} />
      <Sfx name="el-pencil" at={rejectAt + 4} level={-36} />
      <Sfx name="el-tap" at={naAt} level={-35} />
      <Sfx name="el-tap" at={commaAt} level={-35} />
      <Sfx name="el-scratch" at={dayAt + 6} level={-34} />
      <Sfx name="el-scratch" at={febAt + 6} level={-34} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={13} at={qAt - 4} textAt={textAt - 4} out={card13Out} size={60}>
          How do you clean messy delimited records defensively?
        </QuestionCard>
        <QuestionCard n={14} at={q14At} textAt={q14TextAt - 2} size={60}>
          How do you parse numbers or dates that might be malformed?
        </QuestionCard>

        {/* ── 13. The page's clean() ── */}
        <Listing
          lines={FN}
          x={X0}
          top={fnTop}
          width={840}
          size={SIZE}
          at={stripAt - 4}
          out={silenceAt - 4}
          marks={[
            { line: lineOf(FN, "p.strip()"), at: stripAt + 2, out: countAt },
            { line: lineOf(FN, "len(parts) != 3"), at: countAt, out: convertAt },
            { line: lineOf(FN, '"id": int(rid)'), at: convertAt, out: bobAt },
            { line: lineOf(FN, "if age else None"), at: bobAt, color: MARK_OK },
          ]}
        />
        <Note at={asked - 6} x={RIGHT_X} y={rawTop - h(40)} out={out13}>
          <Title>raw</Title>
        </Note>
        <Console
          lines={rawLines}
          x={RIGHT_X}
          top={rawTop}
          width={460}
          size={SIZE}
          at={asked - 4}
          out={out13}
          marks={[
            { line: lineOf(rawLines, "Bob"), at: bobAt, color: MARK },
            { line: lineOf(rawLines, "bad row"), at: droppedAt, color: MARK_BAD },
          ]}
        />
        <Note at={convertAt} x={RIGHT_X} y={outTop - h(40)} out={outPage}>
          <Title>clean(raw)</Title>
        </Note>
        <Console
          lines={PO}
          x={RIGHT_X}
          top={outTop}
          width={600}
          size={SIZE}
          at={convertAt + 4}
          out={outPage}
          marks={[{ line: lineOf(PO, "Bob"), at: bobAt + 6, color: MARK_OK }]}
        />
        <Note at={droppedAt + 4} x={RIGHT_X} y={outTop + consoleHeight(PO.length, SIZE) + h(16)} out={outPage}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <Mono>bad row</Mono>: <span style={{ color: ACCENT_INK }}>gone</span>
          </span>
        </Note>

        {/* A quoted comma, by hand and by csv. */}
        <Listing
          lines={Q}
          x={RIGHT_X}
          top={qTop}
          width={600}
          size={SIZE}
          at={splitAt - 2}
          out={out13}
          marks={[
            { line: lineOf(Q, 'line.split(",")'), at: fourAt - 2, out: moduleAt, color: MARK_BAD },
            { line: lineOf(Q, "csv.reader"), at: moduleAt, color: MARK_OK },
          ]}
        />
        <Console
          lines={CLEAN.quoted.out}
          x={RIGHT_X}
          top={qTop + listingHeight(Q.length, SIZE) + h(14)}
          width={600}
          size={SIZE}
          at={smithAt}
          out={out13}
          lineAt={[fourAt - 2, moduleAt + 2]}
          marks={[
            { line: 0, at: fourAt + 4, color: MARK_BAD },
            { line: 1, at: moduleAt + 8, color: MARK_OK },
          ]}
        />

        {/* Rejects, kept with their reason. */}
        <Listing
          lines={QR}
          x={X0}
          top={fnTop}
          width={966}
          size={SIZE}
          at={silenceAt}
          out={out13}
          marks={[
            { line: lineOf(QR, "except ValueError"), at: rejectAt, out: reasonAt },
            { line: lineOf(QR, "rejects.append"), at: reasonAt, color: MARK_OK },
          ]}
        />
        <Console
          lines={CLEAN.quarantine.out}
          x={X0}
          top={fnTop + qrH + h(16)}
          width={900}
          size={SIZE}
          at={reasonAt + 4}
          out={out13}
          marks={[{ line: 0, at: countThemAt, color: MARK_OK }]}
        />
        {/* The page's clean() above had no try: a non-number id would have
            stopped it. Here the error is caught per row. */}
        <Note at={rejectAt + 8} x={X0} y={fnTop + qrH + h(16) + consoleHeight(CLEAN.quarantine.out.length, SIZE) + h(22)} out={out13}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Caught per row, so one bad row <span style={{ color: OK_INK }}>can’t crash the job</span>
          </span>
        </Note>

        {/* ── 14. Numbers ── */}
        <Listing
          lines={numLines}
          x={X0}
          top={y(TOP)}
          width={840}
          size={SIZE}
          at={coerceAt - 4}
          out={outNums}
          lineAt={numLines.map((_, i) => (i < NU.lines.length ? coerceAt - 4 : stripCommaAt - 2))}
          marks={[
            { line: lineOf(numLines, 'pd.to_numeric(amounts, errors="coerce")'), at: coerceAt + 4, out: stripCommaAt },
            { line: lineOf(numLines, ".str.replace("), at: stripCommaAt + 4, color: MARK_OK },
          ]}
        />
        <TableName g={tg} at={coerceAt} out={outNums}>
          <Mono>amounts</Mono>, coerced
        </TableName>
        <DataTable
          g={tg}
          cols={colsOf(table, {
            to_numeric: { ink: BLUE_INK, numeric: true },
            "comma stripped": { ink: BLUE_INK, numeric: true, at: stripCommaAt + 2 },
          })}
          at={coerceAt}
          out={outNums}
          rows={table.rows.map((cells, i) => ({ cells, at: coerceAt + 4 + i * 2 }))}
          marks={[
            { row: bad[0], col: 2, at: naAt, color: MARK_BAD },
            { row: bad[1], col: 2, at: commaAt, color: MARK_BAD },
            { row: saved, col: 3, at: survivesAt, color: MARK_OK },
            { row: left, col: 3, at: leftAt, color: MARK_BAD },
          ]}
        />
        <Note at={nanAt} x={X0} y={y(TOP) + numH + h(24)} out={outNums}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>What won’t parse becomes NaN, not an error</span>
        </Note>
        <Note at={leftAt} x={X0} y={y(TOP) + numH + h(70)} out={outNums}>
          <span style={{ ...note(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Mark at={leftAt + 4} color={MARK_OK}>
              <Mono>nums.isna().sum()</Mono>: <Num>{CLEAN.leftCount}</Num> left
            </Mark>
            <FadeIn at={rejectListAt - 2}>
              , and <Mono>{CLEAN.rejected.map((v) => `'${v}'`).join(", ")}</Mono> goes to the rejects
            </FadeIn>
          </span>
        </Note>

        {/* ── 14. Dates ── */}
        <Listing
          lines={DT}
          x={X0}
          top={dtTop}
          width={840}
          size={SIZE}
          at={formatAt - 4}
          marks={[
            { line: lineOf(DT, "strptime"), at: formatAt + 4, out: catchAt },
            { line: lineOf(DT, "except ValueError"), at: catchAt, color: MARK_OK },
          ]}
        />
        <Console
          lines={DO}
          x={X0}
          top={dtTop + listingHeight(DT.length, SIZE) + h(14)}
          width={1030}
          size={SIZE}
          at={formatAt + 6}
          lineAt={[formatAt + 10, dayAt, febAt]}
          marks={[
            { line: lineOf(DO, "30/10/2026"), at: dayAt + 4, color: MARK_BAD },
            { line: lineOf(DO, "day 30"), at: febAt + 4, color: MARK_BAD },
          ]}
        />
        <Note at={formatAt} x={X0 + 880} y={dtTop + h(14)}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            One explicit format: <Mono>%Y-%m-%d</Mono>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
