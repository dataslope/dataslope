import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Entity, Relation, useEntityLayout } from "../../editorial/erd";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, headline, INK, INK_SOFT, label, TABULAR } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BAD, BAD_SQL, ORDERS_AFTER_BAD } from "./data";
import { ErrorBox, Headline, Listing, listingHeight, Mark, pulse, Svg, Tag } from "./parts";

/**
 * Part 2 closes the course on why this database is strict: who raised it (a
 * lab, then volunteers), and, in a beat of its own, an order refused for a
 * customer who does not exist, under the same two tables the video opened on.
 */
export const RulesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("upbringing").from;
  const upbringingAt = n.word("upbringing", "upbringing");
  const labAt = n.word("upbringing", "lab");
  const volunteersAt = n.word("upbringing", "volunteers");
  const salesAt = n.word("upbringing", "sales team");
  const rowsAt = n.word("upbringing", "rows");
  const rulesAt = n.word("upbringing", "rules");
  const storeAt = n.word("refuse", "store an order");
  const twentyFiveAt = n.word("refuse", "twenty-five");
  const existAt = n.word("refuse", "doesn't exist");
  const refusesAt = n.word("refuse", "refuses");
  const designAt = n.word("close", "design carefully");
  const takesAt = n.word("close", "takes your rules");
  const seriouslyAt = n.word("close", "seriously");
  const knowAt = n.word("close", "now you know");
  const doesAt = n.word("close", "does", { edge: "end" });

  // ── Who raised it ──
  const FX = 96;
  const FW = 900;
  const RAISED = [
    { when: "1986", who: "A Berkeley lab", at: labAt },
    { when: "1996", who: "Volunteers", at: volunteersAt },
    { when: "Never", who: "A sales team", at: salesAt },
  ] as const;
  const ROW_Y = [372, 458, 544];
  const raisedDim = 1 - ease(frame, storeAt - 6, 16) * 0.5;

  // ── The two tables, as the video opened on them ──
  const customers = useEntityLayout({
    x: 1070,
    y: y(470),
    width: 290,
    text: 24,
    name: "customers",
    columns: [
      { name: "id", type: "integer", key: "PK" },
      { name: "name", type: "text" },
    ],
  });
  const orders = useEntityLayout({
    x: 1456,
    y: y(430),
    width: 366,
    text: 24,
    name: "orders",
    columns: [
      { name: "id", type: "integer", key: "PK" },
      { name: "customer_id", type: "integer", key: "FK" },
      { name: "total", type: "numeric" },
    ],
  });
  const c = customers.anchor("right", "id");
  const o = orders.anchor("left", "customer_id");
  const midX = (c[0] + o[0]) / 2;
  const refuse = pulse(frame, rulesAt - 2, 26);

  // The bad row and Postgres's refusal, under the list.
  const ITOP = y(655);
  const ETOP = ITOP + listingHeight(1, 24) + 12;
  const settle = ease(frame, doesAt + 4, 40);

  return (
    <AbsoluteFill>
      {/* ── Sound: the two tables, the list, the refusal, a last bell ── */}
      <Sfx name="el-pop" at={upbringingAt - 4} level={-30} />
      <Sfx name="el-tap" at={labAt - 2} level={-29} />
      <Sfx name="el-tap" at={volunteersAt - 2} level={-29} />
      <Sfx name="el-pencil" at={salesAt + 6} level={-34} />
      <Sfx name="el-pop" at={storeAt - 6} level={-31} />
      <Sfx name="el-scratch" at={refusesAt - 2} level={-30} />
      <Sfx name="el-chime" at={doesAt + 8} level={-32} />

      <Headline at={from - 6} lead="Postgres kept" turn="its upbringing." turnAt={upbringingAt - 6} out={takesAt - 6} />
      <Headline at={takesAt - 2} lead="It takes your rules" turn="seriously." turnAt={seriouslyAt - 4} out={knowAt - 6} />
      <Headline at={knowAt - 2} lead="Now you know" turn="why this one does." turnAt={knowAt + 8} />

      {/* ── Who raised it: a lab, then volunteers, never a sales team ── */}
      <div style={{ position: "absolute", inset: 0, opacity: raisedDim }}>
        <FigLabel n="7" title="Who raised PostgreSQL" at={from + 4} x={FX} y={y(300)} />
        {RAISED.map((r, k) => {
          const last = k === RAISED.length - 1;
          const strike = last ? ease(frame, r.at + 8, 14) : 0;
          return (
            <React.Fragment key={r.who}>
              <Ink at={r.at - 4} dur={14} style={{ left: FX, top: y(ROW_Y[k]) + 16, whiteSpace: "nowrap" }}>
                <span style={{ ...label(24, INK_SOFT), ...TABULAR }}>{r.when}</span>
              </Ink>
              <Ink at={r.at - 2} dur={16} style={{ left: FX + 130, top: y(ROW_Y[k]), whiteSpace: "nowrap" }}>
                <span style={{ ...headline(48), color: last ? INK_SOFT : INK, position: "relative", display: "inline-block" }}>
                  {r.who}
                  {strike > 0 ? (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        top: "56%",
                        height: 3,
                        width: `${strike * 100}%`,
                        background: INK,
                      }}
                    />
                  ) : null}
                </span>
              </Ink>
            </React.Fragment>
          );
        })}
      </div>

      {/* ── The two tables, and the rule they hold ── */}
      <Entity
        layout={customers}
        at={upbringingAt - 4}
        marks={{ id: { at: existAt - 2, tone: "note", out: knowAt } }}
      />
      <Entity
        layout={orders}
        at={upbringingAt + 2}
        marks={{ customer_id: { at: rowsAt - 2, tone: "key", out: knowAt } }}
      />
      <Relation
        name="customers place orders"
        points={[c, [midX, c[1]], [midX, o[1]], o]}
        from="exactly-one"
        to="zero-or-many"
        at={upbringingAt + 6}
        color={BLUE_INK}
        width={2.4 + refuse * 2}
      />
      <Tag x={1070} y={y(700)} at={rowsAt - 2} out={refusesAt + 4} size={23} color={INK}>
        Every order must name a <Mark at={rulesAt}>real customer</Mark>
      </Tag>

      {/* ── Its own beat: an order for customer 25, who does not exist ── */}
      <Listing
        lines={[BAD_SQL]}
        x={FX}
        top={ITOP}
        width={FW}
        at={storeAt - 6}
        lineAt={[storeAt - 2]}
        marks={[{ line: 0, at: twentyFiveAt - 2, out: refusesAt }]}
        dim={doesAt}
      />
      <ErrorBox
        x={FX}
        top={ETOP}
        width={FW}
        at={refusesAt - 2}
        detailAt={refusesAt + 10}
        message={BAD.message}
        detail={BAD.detail ?? ""}
        dim={doesAt}
      />
      <Tag x={1070} y={y(700)} at={refusesAt + 14} size={23} color={INK}>
        <Mark at={designAt}>Nothing stored</Mark>: orders still holds {ORDERS_AFTER_BAD} rows.
      </Tag>

      {/* A last stroke under the final words, after the voice ends. */}
      <Svg opacity={1}>
        <line x1={96} x2={96 + 1100 * settle} y1={y(262)} y2={y(262)} stroke={BAR} strokeWidth={3} strokeLinecap="round" opacity={settle > 0 ? 0.8 : 0} />
      </Svg>
    </AbsoluteFill>
  );
};
