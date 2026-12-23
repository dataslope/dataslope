import results from "./results.json" with { type: "json" };

// Everything the case shows, read from results.json: what Postgres (PGlite)
// returned for check.mjs, which made the orders and ran every version of the
// job over them. Pure (no Remotion, no DOM).

export const VIDEO = "de-case";

/** public/images/de-case/ holds the kangaroo from illustrations.json. */
export const ILLUSTRATIONS = true;
/** The hero, drawn to fit inside a box whatever its proportions. */
export const HERO = "de-case-kangaroo";

type Paid = { count: number; total: string };
export type Job = "append" | "merge" | "ship";
type Night = { app: Paid } & Record<Job, Paid>;
type Row = [number, string, string, string];
const R = results as unknown as {
  sql: { append: string; ship: string; gone: string };
  nights: Night[];
  twice: { paid: number; refunded: number };
  missing: { id: number; amount: string }[];
  refund: { warehouse: Row[]; app: Row[] };
  edit: { warehouse: Row[]; app: Row[] };
  ghost: { warehouse: Row[]; app: Row[] };
  cut: { mark: number; saves: { id: number; began: number; committed: number; lost: boolean }[] };
  example: { id: number; amount: string; began: number; committed: number };
  log: { id: number; kind: "new" | "change" | "delete"; status: string; committed: string }[];
  slowest: number;
};

/** The statements as they ran, a line at a time. */
export const SQL = { append: R.sql.append.split("\n"), ship: R.sql.ship.split("\n"), gone: R.sql.gone.split("\n") };

/** What customers paid, in the app and in each version's warehouse, after
 *  each of the three nights. */
export const NIGHTS = R.nights;

/** "$12,641,920.85", from Postgres's own digits or from a number. */
export const money = (n: string | number) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const whole = (n: number) => n.toLocaleString("en-US");

/** The warehouse less the app after a night (0 to 2): orders, and dollars
 *  exact to the cent. */
export const gapOf = (job: Job, night: number) => {
  const { app, [job]: wh } = NIGHTS[night];
  return { count: wh.count - app.count, total: (Math.round(100 * Number(wh.total)) - Math.round(100 * Number(app.total))) / 100 };
};

const COLS = ["order_id", "status", "amount", "updated_at"];
const cells = (r: Row) => r.map(String);

/** The refunded order: the app's row before and after, and the warehouse's two. */
export const REFUND = { cols: COLS, warehouse: R.refund.warehouse.map(cells), app: R.refund.app.map(cells)[0] };
/** The edited order: its amount before and after. */
export const EDIT = R.edit.warehouse.map(cells);
/** The order the app deleted, still in the warehouse. */
export const GHOST = R.ghost.warehouse.map(cells)[0];
export const DOUBLED = R.twice.paid + R.twice.refunded;
export const MISSING = R.missing;

/** The first night's last seconds, in seconds from the load at 2:00: the
 *  saves that finished in time, the stamp that became the latest change, the
 *  save that was lost, and any other still open at 2:00. Those were stamped
 *  after the latest change, so the next night read them. */
export const CUT = {
  loaded: R.cut.saves.filter((s) => s.committed <= 0),
  ahead: R.cut.saves.filter((s) => s.committed > 0 && !s.lost && s.began > R.cut.mark),
  mark: R.cut.mark,
  lost: R.example,
};

/** The same three orders in the change log, in the order they were saved. */
export const LOG = R.log;
export const SLOWEST = Math.round(R.slowest);

/** A clock time from seconds after 2:00:00, to the second. */
export const clock = (s: number) => {
  const t = 2 * 3600 + Math.round(s);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(t / 3600)}:${two(Math.floor((t % 3600) / 60))}:${two(t % 60)}`;
};
