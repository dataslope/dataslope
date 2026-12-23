import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Entity, Relation } from "../../editorial/erd";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HIGHLIGHT, INK, INK_SOFT, label } from "../../editorial/style";
import { cellInked } from "../../editorial/tint";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { Sfx } from "../../sound/Sfx";
import { WIDE_COLUMNS, WIDE_ROWS } from "./data";
import { Chip, Drift, Head, Kicker, Mark, MARK_BAD, RowWash, Spot, Svg } from "./parts";
import { useStoreLayout } from "./StoreErd";

const HEAD_SIZE = 24;
const CELL_SIZE = 26;
const shown = (v: string | null) => v ?? "null";
/** The store's tables, in the order the wide table lays their columns out,
 *  each with the color its columns are drawn in. */
const TABLES = [...new Set(WIDE_COLUMNS.map((c) => c.table))];
const TABLE_COLORS = [ds("blue", 200), ds("green", 200), ds("gray", 300), ds("purple", 200), ds("teal", 200)];
const tableColor = (table: string) => TABLE_COLORS[TABLES.indexOf(table) % TABLE_COLORS.length];

/** Both pictures of the table keep to the page's margins. */
const LEFT = 120;
const RIGHT = 1824;

// ── The whole table, too wide to read, as its shape: a block for every cell,
//    each column as wide as its longest text ──
const CHARS = WIDE_COLUMNS.map((c, i) => Math.max(c.name.length, ...WIDE_ROWS.map((r) => shown(r[i]).length)) + 3);
const UNIT = (RIGHT - LEFT) / CHARS.reduce((a, c) => a + c, 0);
const SHAPE = WIDE_COLUMNS.map((_, i) => ({
  x: LEFT + CHARS.slice(0, i).reduce((a, c) => a + c, 0) * UNIT,
  w: CHARS[i] * UNIT,
}));
const SHAPE_HEAD = 26;
const SHAPE_ROW = 22;
/** How far above the close-up its columns' "from orders" labels start. */
const LED = 38;

// What the one wide table does to the store, counted from its rows.
const ID_COLUMNS = WIDE_COLUMNS.filter((c) => c.name === "id").length;
const EMAIL = WIDE_COLUMNS.findIndex((c) => c.table === "customers" && c.name === "email");
const emailCounts = new Map<string, number>();
for (const r of WIDE_ROWS) if (r[EMAIL] !== null) emailCounts.set(r[EMAIL]!, (emailCounts.get(r[EMAIL]!) ?? 0) + 1);
/** The email copied onto most rows, and how many. */
const [COPIED_EMAIL, EMAIL_ROWS] = [...emailCounts].sort((a, b) => b[1] - a[1])[0];
const NULLS = WIDE_ROWS.flat().filter((v) => v === null).length;

// ── The columns read closely: every id, and the email ──
const PICKED = WIDE_COLUMNS.flatMap((c, i) => (c.name === "id" || i === EMAIL ? [i] : []));
/** Each picked column's share of the width: the email is the long one. */
const SHARES = PICKED.map((i) => (i === EMAIL ? 1.5 : 1));
const PICKED_W = SHARES.map((v) => (v / SHARES.reduce((a, c) => a + c, 0)) * (RIGHT - LEFT));
const PICKED_X = PICKED_W.map((_, k) => LEFT + PICKED_W.slice(0, k).reduce((a, c) => a + c, 0));

/** The spread chips, then crammed together where the wide table's header goes.
 *  Crammed, they keep a gap (the owner, 2026-11-13: "increase spacing between
 *  the badges"): outlined, two borders touching read as one double rule. */
const CHIP_W = 200;
const CHIP_PITCH = 300;
const CRAMMED_PITCH = 220;

/**
 * The close, after design-and-scale: the store's tables, then the whole store
 * crammed into one wide table (every column of the five tables, and its rows
 * for Ana's order and for Ben, who has none, from one LEFT JOIN). It is drawn
 * twice: whole, as blocks in its source tables' colors, and close up, the four
 * columns called id and the email. One email is copied onto every line, and
 * Ben is a row of nulls. Then the same store kept apart and joined by keys,
 * the diagram Part 2 built.
 */
export const ScaleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  const L = useStoreLayout();

  const scaleFrom = n.beat("scale").from;
  const growAt = n.word("scale", "grow");
  const crammAt = n.word("scale", "Cram");
  const wideAt = n.word("scale", "one wide table");
  const everyAt = n.word("scale", "every rule");
  const tangledAt = n.word("scale", "tangled");
  const apartFrom = n.beat("apart").from;
  const keysAt = n.word("apart", "joined by keys");
  const ownRulesAt = n.word("apart", "own rules");
  const rescueFrom = n.beat("rescue").from;
  const easyAt = n.word("rescue", "EASY");
  const clearAt = n.word("rescue", "clear one");

  // ── The one wide table: its shape, then five of its columns close up ──
  const wideOut = ease(frame, apartFrom - 4, 14);
  const closeAt = wideAt + 12;
  const shapeTop = y(330);
  const shapeRow = (r: number) => shapeTop + SHAPE_HEAD + 4 + r * SHAPE_ROW;
  const shapeBottom = shapeRow(WIDE_ROWS.length);
  const closeTop = shapeBottom + 104;
  const headH = 54;
  const rowH = 48;
  const rowTop = (r: number) => closeTop + headH + r * rowH;
  const closeBottom = rowTop(WIDE_ROWS.length);
  /** "Every rule": the one email, on every line of the order. */
  const copiedIn = (i: number, j: number) =>
    i === EMAIL && WIDE_ROWS[j][i] === COPIED_EMAIL ? ease(frame, everyAt - 2 + j * 3, 10) : 0;
  /** "Tangled": the nulls a customer with no order is made of. */
  const emptyIn = (i: number, j: number) => (WIDE_ROWS[j][i] === null ? ease(frame, tangledAt + 2 + i, 10) : 0);
  /** ...and the four columns called id. */
  const idIn = (i: number) => (WIDE_COLUMNS[i].name === "id" ? ease(frame, tangledAt - 4 + (i % 5) * 2, 10) : 0);
  const over = (from: string, to: string, p: number) => `color-mix(in srgb, ${to} ${Math.round(p * 100)}%, ${from})`;

  // ── The store, kept apart ──
  const box = (k: number) => apartFrom + 4 + k * 4;
  const rel = (k: number) => keysAt - 4 + k * 4;
  const own = [L.customers, L.orders, L.orderItems, L.categories, L.productCategories, L.products];

  return (
    <AbsoluteFill>
      {TABLES.map((t, k) => (
        <Sfx key={t} name="el-tap" at={scaleFrom + 10 + k * 5} level={-31 - (k % 2)} />
      ))}
      <Sfx name="el-whoosh" at={crammAt - 2} level={-33} />
      <Sfx name="el-sprinkle" at={wideAt - 6} level={-34} />
      <Sfx name="el-scratch" at={tangledAt} level={-31} />
      <Sfx name="el-sprinkle" at={apartFrom + 4} level={-34} />
      <Sfx name="el-pencil" at={keysAt - 4} level={-34} />
      <Sfx name="el-pop" at={clearAt - 4} level={-31} />
      <Sfx name="el-chime" at={n.beat("rescue").to + 8} level={-32} />

      <Kicker at={scaleFrom - 10}>Design and growth</Kicker>
      <Head at={scaleFrom - 6} second={growAt - 4} out={crammAt - 8} italic="as you grow.">
        Clear design keeps paying off
      </Head>
      <Head at={crammAt - 2} second={tangledAt - 4} out={apartFrom - 6} italic="every rule tangles.">
        One wide table,
      </Head>
      <Head at={apartFrom - 2} second={keysAt - 2} out={rescueFrom - 6} italic="joined by keys.">
        Kept apart,
      </Head>
      <Head at={rescueFrom - 2} second={easyAt - 4} italic="easy to improve.">
        A clear model is
      </Head>
      <FigLabel n="6" title="The whole store as one wide table" at={wideAt - 6} x={LEFT} y={y(262)} out={apartFrom - 6} />
      <FigLabel n="7" title="The same store, kept apart" at={apartFrom + 2} x={L.customers.left} y={y(262)} />

      {/* "As you grow": the store's tables, spread out; "Cram": pushed together into one row. */}
      {TABLES.map((t, k) => {
        const inP = ease(frame, scaleFrom + 10 + k * 5, 12);
        const cram = ease(frame, crammAt - 2, 18);
        const gone = ease(frame, wideAt - 16, 10);
        if (inP <= 0 || gone >= 1) return null;
        const x = LEFT + k * (CHIP_PITCH + (CRAMMED_PITCH - CHIP_PITCH) * cram);
        return (
          <div key={t} style={{ position: "absolute", left: x, top: shapeTop + 5, opacity: inP * (1 - gone), transform: `translateY(${(1 - inP) * 12}px)` }}>
            <Chip width={CHIP_W} outline="clear">
              {t}
            </Chip>
          </div>
        );
      })}

      {frame >= wideAt - 6 && wideOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - wideOut }}>
          {/* Whole: a block for every cell, in its table's color. */}
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - ease(frame, wideAt - 6, 18)) * 100}% 0 0)` }}>
            {WIDE_COLUMNS.map((c, i) => {
              const { x, w } = SHAPE[i];
              const hue = tableColor(c.table);
              const block = (top: number, height: number, background: string): React.CSSProperties => ({
                position: "absolute",
                left: x + 1.5,
                top,
                width: w - 3,
                height,
                borderRadius: 2,
                background,
              });
              return (
                <React.Fragment key={i}>
                  {i === 0 || WIDE_COLUMNS[i - 1].table !== c.table ? (
                    <div style={{ position: "absolute", left: x + 2, top: shapeTop - 34, ...label(22, INK), whiteSpace: "nowrap" }}>{c.table}</div>
                  ) : null}
                  <div style={block(shapeTop, SHAPE_HEAD, over(`color-mix(in srgb, ${hue} 76%, ${INK})`, ds("red", 400), idIn(i)))} />
                  {WIDE_ROWS.map((r, j) => (
                    <div
                      key={j}
                      style={block(
                        shapeRow(j),
                        SHAPE_ROW - 3,
                        r[i] === null ? over(ds("gray", 100), ds("red", 300), emptyIn(i, j)) : over(hue, ds("yellow", 500), copiedIn(i, j)),
                      )}
                    />
                  ))}
                </React.Fragment>
              );
            })}
          </div>

          {/* Close up: the email and every id, each led down from its place in the whole. */}
          <Svg>
            {PICKED.map((i, k) => {
              const p = ease(frame, closeAt - 6 + k * 2, 14);
              if (p <= 0) return null;
              const x0 = SHAPE[i].x + SHAPE[i].w / 2;
              const x1 = PICKED_X[k] + PICKED_W[k] / 2;
              return (
                <path
                  key={i}
                  d={`M${x0},${shapeBottom + 6} L${x0},${shapeBottom + 16} L${x1},${closeTop - LED - 14} L${x1},${closeTop - LED - 4}`}
                  fill="none"
                  stroke={INK_SOFT}
                  strokeWidth={1.6}
                  pathLength={1}
                  strokeDasharray={`${p} 1`}
                />
              );
            })}
          </Svg>
          {PICKED.map((i, k) => {
            const c = WIDE_COLUMNS[i];
            const cell: React.CSSProperties = {
              position: "absolute",
              left: 0,
              width: PICKED_W[k],
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              whiteSpace: "nowrap",
            };
            return (
              <Ink key={i} at={closeAt + k * 2} dur={12} style={{ left: PICKED_X[k], top: closeTop - LED, width: PICKED_W[k], height: closeBottom - closeTop + LED }}>
                <div style={{ position: "relative" }}>
                  <div style={{ ...cell, top: 0, height: 30, ...label(22, INK_SOFT) }}>from {c.table}</div>
                  <div style={{ ...cell, top: LED, height: headH, fontSize: HEAD_SIZE, fontWeight: 500, color: INK, background: over("transparent", MARK_BAD, idIn(i)) }}>{c.name}</div>
                  {WIDE_ROWS.map((r, j) => {
                    const v = r[i];
                    const copied = copiedIn(i, j);
                    const empty = emptyIn(i, j);
                    return (
                      <div
                        key={j}
                        style={{
                          ...cell,
                          top: rowTop(j) - closeTop + LED,
                          height: rowH,
                          borderTop: `1px solid color-mix(in srgb, ${INK} ${j ? 12 : 60}%, transparent)`,
                          boxSizing: "border-box",
                          background: copied > 0 ? over("transparent", HIGHLIGHT, copied) : empty > 0 ? over("transparent", MARK_BAD, empty) : undefined,
                          fontSize: CELL_SIZE,
                          fontStyle: v === null ? "italic" : undefined,
                          // Red on its red band, as in every table (editorial/tint).
                          color: v === null ? (empty > 0 ? ACCENT_INK : INK_SOFT) : INK,
                          ...(v === null ? cellInked([{ at: 0, color: MARK_BAD }]) : {}),
                        }}
                      >
                        {shown(v)}
                      </div>
                    );
                  })}
                </div>
              </Ink>
            );
          })}
          <Rule y={closeTop} at={closeAt} />
          <Rule y={closeBottom} at={closeAt + 6} />
          {/* What it costs, as it is marked. */}
          <div style={{ position: "absolute", left: LEFT, top: closeBottom + 24, display: "flex", gap: "0.4em", ...label(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <span style={{ opacity: ease(frame, everyAt, 12) }}>
              One email on <Mark at={everyAt + 4}>{EMAIL_ROWS} rows</Mark>,
            </span>
            <span style={{ opacity: ease(frame, tangledAt, 12) }}>
              <Mark at={tangledAt + 2} color={MARK_BAD}>
                {ID_COLUMNS} columns
              </Mark>{" "}
              called id,
            </span>
            <span style={{ opacity: ease(frame, tangledAt + 8, 12) }}>
              and <Mark at={tangledAt + 12} color={MARK_BAD}>{NULLS} nulls</Mark> for a customer with no order
            </span>
          </div>
        </div>
      ) : null}

      {/* ── The store, kept apart and joined by keys ── */}
      <Drift from={rescueFrom - 10} to={n.durationInFrames} amount={0.02} origin={`${L.customers.left}px ${L.customers.top}px`}>
        <Entity layout={L.customers} at={box(0)} rowGap={2} />
        <Entity layout={L.orders} at={box(1)} rowGap={2} />
        <Entity layout={L.orderItems} at={box(2)} rowGap={2} />
        <Entity layout={L.products} at={box(3)} rowGap={2} />
        <Entity layout={L.productCategories} at={box(4)} rowGap={2} />
        <Entity layout={L.categories} at={box(5)} rowGap={2} />
        <Relation name="customers places orders, again" points={L.lines.places} from="exactly-one" to="zero-or-many" at={rel(0)} dur={14} />
        <Relation name="orders contain order_items, again" points={L.lines.contains} from="exactly-one" to="zero-or-many" at={rel(1)} dur={14} />
        <Relation name="products sold, again" points={L.lines.sold} from="exactly-one" to="zero-or-many" at={rel(2)} dur={14} />
        <Relation name="products classified, again" points={L.lines.classified} from="exactly-one" to="zero-or-many" at={rel(3)} dur={14} />
        <Relation name="categories group, again" points={L.lines.groups} from="exactly-one" to="zero-or-many" at={rel(4)} dur={14} />
        {own.map((e, k) => (
          <RowWash key={k} e={e} rows={e.columns.map((_, i) => i)} at={ownRulesAt - 6 + k * 5} out={ownRulesAt + 12 + k * 5} />
        ))}
        {/* "A clear one": the whole store, framed as one model. */}
        <div
          style={{
            position: "absolute",
            left: L.customers.left - 24,
            top: L.customers.top - 24,
            width: L.lines.sold[1][0] + 24 - (L.customers.left - 24),
            height: L.products.bottom + 24 - (L.customers.top - 24),
            boxSizing: "border-box",
            border: `2px dashed ${INK_SOFT}`,
            borderRadius: 10,
            clipPath: `inset(0 ${(1 - ease(frame, clearAt - 4, 18)) * 100}% 0 0)`,
            opacity: ease(frame, clearAt - 4, 6),
          }}
        />
      </Drift>

      <Spot id="db-designing-schemas-blueprint" at={clearAt - 4} left={1480} top={y(330)} width={330} height={330} />
    </AbsoluteFill>
  );
};

/** A rule across the close-up, drawn from the left. */
const Rule: React.FC<{ y: number; at: number }> = ({ y, at }) => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: LEFT, top: y, width: (RIGHT - LEFT) * ease(frame, at, 16), height: 2, background: INK }} />;
};
