import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { OK, OK_INK, QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, INK, INK_SOFT, PAPER, label, note } from "../../editorial/style";
import { Note, Num, outlineInk } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { FANOUT, thousands } from "./data";
import { Drift, Flow, Listing, Spot, X0 } from "./parts";

const TOP = 336;
const CHIP_W = 100;
const CHIP_H = 48;
const GAP_X = 16;
const GAP_Y = 12;
const COLS = 6;
const SIZE = 24;
const R_X = 966;
/** How far each repeated copy of an order sits behind the one in front. */
const STACK = 7;

/** An amount to one decimal place ("40.0", "95.3", "2,661.5"): two places
 *  overfilled the chips, and the cents are never the point here. */
const money = (v: number) => {
  const [whole, tenth] = v.toFixed(1).split(".");
  return `${thousands(Number(whole))}.${tenth}`;
};

/** One order as a badge: its amount, in mono, in its tint's own ink, with no
 *  border (the owner, 2026-11-13: "Remove the borders around each badge.
 *  Change the text color of the badges to have a matching hues with the
 *  backgrounds"). The chip is border-box, so its size is unchanged. */
const Chip: React.FC<{ x: number; y: number; amount: number; tone: "data" | "bad" | "ok" | "sara"; opacity: number; behind?: boolean }> = ({ x, y, amount, tone, opacity, behind }) => {
  const line = tone === "bad" ? ACCENT : tone === "ok" ? OK : tone === "sara" ? inkOf.yellow : BAR;
  const ink = outlineInk(tone === "bad" ? "red" : tone === "ok" ? "green" : tone === "sara" ? "yellow" : "blue");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: CHIP_W,
        height: CHIP_H,
        boxSizing: "border-box",
        borderRadius: 3,
        // A ring of paper, invisible on the page, keeps the copies in a stack
        // apart now that no border edges them.
        boxShadow: `0 0 0 2px ${PAPER}`,
        background: tone === "sara" ? `color-mix(in srgb, ${inkOf.yellow} 22%, ${PAPER})` : `color-mix(in srgb, ${line} 9%, ${PAPER})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: MONO,
        fontSize: SIZE,
        fontWeight: 500,
        color: ink,
        // A badge's ink on its own tint, which the design audit lets be.
        ["--ed-badge" as string]: 1,
        fontVariantLigatures: "none",
        opacity,
      }}
    >
      {behind ? null : money(amount)}
    </div>
  );
};

/**
 * Question 6. Left: the page's 24 orders as chips, their amounts summing to
 * 2,661.50. An assistant joins them to order_items, and each order repeats once per item: the
 * same 24 positions on the right, each now a stack of its copies, 48 rows,
 * and the sum 5,451.75 in red; Sara's two orders, three items each, are
 * picked out (304.00 becoming 912.00). The fix counts the items per order
 * first (the CTE), the stacks fold back into one chip each with its item
 * count, and the sum is 2,661.50 again, in green. Row counts stand beside
 * each step.
 */
export const FanoutScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("fanout").from;
  const qAt = n.word("fanout", "Question six");
  const textAt = n.word("fanout", "Why can a join inflate a sum");
  const oneManyAt = n.word("fanout", "Joining to a one-to-many table");
  const ordersAt = n.word("fanout-run", "twenty-four orders");
  const itemsAt = n.word("fanout-run", "to their line items");
  const eachAt = n.word("fanout-run", "Each order repeats once per item");
  const rowsAt = n.word("fanout-run", "forty-eight rows");
  const doublesAt = n.word("fanout-run", "the revenue more than doubles");
  const saraAt = n.word("fanout-sara", "Sara's three hundred four dollars");
  const nineAt = n.word("fanout-sara", "nine hundred twelve");
  const bothAt = n.word("fanout-sara", "both her orders have three items");
  const fixAt = n.word("fanout-fix", "Fix it by aggregating the many side");
  const countAt = n.word("fanout-fix", "count the items per order");
  const thenAt = n.word("fanout-fix", "then join");
  const oneRowAt = n.word("fanout-fix", "One row per order");
  const rightAt = n.word("fanout-fix", "the revenue is right again");
  const multAt = n.word("fanout-grow", "The error grows with the items per order");
  const sampleAt = n.word("fanout-grow", "a test on single-item orders can hide it");
  const checkAt = n.word("fanout-check", "Check the row count");
  const end = n.beat("fanout-check").to;

  const top = y(TOP);
  const pos = (i: number) => ({ x: (i % COLS) * (CHIP_W + GAP_X), y: Math.floor(i / COLS) * (CHIP_H + GAP_Y + 6) });
  const gridH = 4 * (CHIP_H + GAP_Y + 6) - GAP_Y;
  const sumY = top + gridH + h(24);
  const saras = FANOUT.list.map((o, i) => (o.name === "Sara" ? i : -1)).filter((i) => i >= 0);
  const fold = ease(frame, oneRowAt - 4, 16);
  const saraLit = ease(frame, saraAt, 10) * (1 - ease(frame, fixAt - 2, 10));
  const fixedLines = FANOUT.fixedQuery.slice(0, FANOUT.fixedQuery.findIndex((l) => l.startsWith(")")) + 1);
  const leftW = COLS * (CHIP_W + GAP_X) - GAP_X;
  const listTop = sumY + h(84);

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={ordersAt} level={-34} />
      <Sfx name="el-pencil" at={itemsAt + 2} level={-35} />
      <Sfx name="el-sprinkle" at={eachAt + 2} level={-33} />
      <Sfx name="el-pop" at={doublesAt} level={-30} />
      <Sfx name="el-tap" at={saraAt + 2} level={-33} />
      <Sfx name="el-scratch" at={nineAt + 2} level={-33} />
      <Sfx name="el-pencil" at={countAt + 2} level={-35} />
      <Sfx name="el-whoosh" at={oneRowAt - 2} level={-36} />
      <Sfx name="el-chime" at={rightAt + 2} level={-33} />
      <Sfx name="el-tap" at={checkAt + 4} level={-33} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={6} at={qAt - 4} textAt={textAt - 4} size={58}>
          Why can a join inflate a SUM, and how do you fix it?
        </QuestionCard>

        {/* ── The orders ── */}
        <Note at={oneManyAt} x={X0} y={top - h(48)}>
          <span style={{ ...label(26, INK), whiteSpace: "nowrap" }}>
            <SmallCode>orders</SmallCode>: <b><Num>{FANOUT.orders}</Num> rows</b>
          </span>
        </Note>
        {FANOUT.list.map((o, i) => {
          const p = pos(i);
          const lit = saras.includes(i) ? saraLit : 0;
          return <Chip key={o.id} x={X0 + p.x} y={top + p.y} amount={o.amount} tone={lit > 0.5 ? "sara" : "data"} opacity={ease(frame, oneManyAt + i * 0.8, 8)} />;
        })}
        <Note at={ordersAt + 4} x={X0} y={sumY}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <SmallCode>SUM(amount)</SmallCode> = <b>{money(Number(FANOUT.total))}</b>
          </span>
        </Note>

        {/* ── Joined to its items ── */}
        <Flow points={[[X0 + leftW + 22, top + gridH / 2], [R_X - 22, top + gridH / 2]]} at={itemsAt} color={INK} width={2.6} />
        <Note at={itemsAt + 4} x={X0 + leftW + 22} y={top + gridH / 2 - h(46)}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>join items</span>
        </Note>
        <Note at={rowsAt - 4} x={R_X} y={top - h(48)}>
          <span style={{ ...label(26, INK), whiteSpace: "nowrap" }}>
            {fold > 0.5 ? "Joined" : "The assistant’s join"}:{" "}
            <span style={{ color: fold > 0.5 ? OK_INK : ACCENT_INK }}>
              <Num>{fold > 0.5 ? FANOUT.orders : FANOUT.joinedRows}</Num> rows
            </span>
            <span style={{ color: INK_SOFT, opacity: ease(frame, oneRowAt, 10) }}>, one per order</span>
          </span>
        </Note>
        {FANOUT.list.map((o, i) => {
          const p = pos(i);
          const lit = saras.includes(i) ? saraLit : 0;
          const tone = lit > 0.5 ? "sara" : fold > 0.5 ? "ok" : "bad";
          return (
            <React.Fragment key={o.id}>
              {Array.from({ length: o.items }, (_, k) => {
                const copy = o.items - 1 - k;
                const show = ease(frame, eachAt + i * 0.9 + copy * 4, 8);
                if (show <= 0) return null;
                const off = copy * STACK * (1 - fold);
                return <Chip key={k} x={R_X + p.x + off} y={top + p.y - off} amount={o.amount} tone={copy > 0 ? "bad" : tone} opacity={copy > 0 ? show * (1 - fold) : show} behind={copy > 0} />;
              })}
            </React.Fragment>
          );
        })}
        <Note at={doublesAt} x={R_X} y={sumY} out={rightAt - 2}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <SmallCode>SUM(amount)</SmallCode> = <b style={{ color: ACCENT_INK }}>{money(Number(FANOUT.inflatedTotal))}</b>
          </span>
        </Note>
        <Note at={rightAt} x={R_X} y={sumY}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <SmallCode>SUM(amount)</SmallCode> = <b style={{ color: OK_INK }}>{money(Number(FANOUT.fixedTotal))}</b>
          </span>
        </Note>
        {/* The item counts survive the fix, counted once per order. */}
        <Note at={rightAt + 8} x={R_X} y={sumY + h(42)}>
          <span style={{ ...note(26, INK_SOFT), whiteSpace: "nowrap" }}>
            <SmallCode>SUM(items)</SmallCode> = <b><Num>{FANOUT.fixedItems}</Num></b>, each order&rsquo;s count kept
          </span>
        </Note>
        <Spot art="coins" at={doublesAt} out={fixAt - 4} left={1688} top={top + h(48)} width={136} />

        {/* ── Sara ── */}
        <Note at={saraAt + 2} x={X0} y={listTop} out={fixAt - 4}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b style={{ background: `color-mix(in srgb, ${inkOf.yellow} 30%, transparent)`, padding: "0 6px", borderRadius: 4, margin: "0 0.1em" }}>Sara</b>, two orders:{" "}
            {saras.map((i) => money(FANOUT.list[i].amount)).join(" + ")} = <b>{money(Number(FANOUT.sara.right))}</b>
          </span>
        </Note>
        <Note at={nineAt} x={R_X} y={listTop} out={fixAt - 4}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <span style={{ opacity: ease(frame, bothAt, 10) }}>Three items each, so three copies each: </span>
            <b style={{ color: ACCENT_INK }}>{money(Number(FANOUT.sara.wrong))}</b>
          </span>
        </Note>

        {/* ── The fix: count the items per order, then join ── */}
        <Listing lines={fixedLines} x={X0} top={listTop - h(4)} width={leftW} size={SIZE} at={fixAt} marks={[{ line: "COUNT", at: countAt + 2 }, { line: "GROUP BY", at: countAt + 8 }]} />
        <Note at={thenAt} x={R_X} y={listTop + h(4)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            then join: <b>one row per order</b>
          </span>
        </Note>

        {/* ── Row counts, step by step ── */}
        <Note at={multAt} x={R_X} y={listTop + h(52)}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            The error grows with items per order<span style={{ opacity: ease(frame, sampleAt, 10) }}>: single-item test data hides it</span>
          </span>
        </Note>
        <Note at={checkAt} x={R_X} y={listTop + h(108)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap", display: "inline-flex", alignItems: "baseline", gap: "0.4em", fontSize: 24 }}>
            <b>Row counts:</b>
            <span style={{ color: BLUE_INK, fontWeight: 500 }}>
              <Num>{FANOUT.orders}</Num>
            </span>
            <span style={{ color: INK_SOFT }}>→</span>
            <span style={{ color: ACCENT_INK, fontWeight: 500 }}>
              <Num>{FANOUT.joinedRows}</Num>
            </span>
            <span style={{ color: INK_SOFT }}>→</span>
            <span style={{ color: OK_INK, fontWeight: 500 }}>
              <Num>{FANOUT.orders}</Num>
            </span>
            <span style={{ color: INK_SOFT, fontWeight: 500 }}>before and after every join</span>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};

/** A table or column name inside a label. */
const SmallCode: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.92em)", fontWeight: 500, fontVariantLigatures: "none" }}>{children}</span>
);
