// Builds the data of the be-case video, runs both versions of its endpoint
// against a database, and writes what came back to results.json, which
// data.ts reads. From the repo root, where the pyodide package is installed:
//
//   node video/src/videos/be-case/check.mjs
//
// The case is the video's own: a delivery company's endpoint that lists a
// customer's parcels. All of its data is made up, from fixed seeds, so every
// run gives the same rows, counts and times.
//
// What really runs, in Pyodide 314 (Python 3.14, with the SQLAlchemy 2.0 and
// SQLite it ships): 400 customers (360 people with one to five parcels, 40
// shops with 216 to 900) and their parcels, one arrival estimate a parcel in a
// second table, indexed by parcel. Three versions of the endpoint, each
// written to a file and imported, so the listing on screen is what ran:
//   before    id and status only.
//   release   one more line, "arrives": p.estimate.arrives. SQLAlchemy loads
//             p.estimate when it is read, which is a query per parcel.
//   fix       the same line, with joinedload(Parcel.estimate) on the select.
// Every customer is listed by each version, and every statement SQLAlchemy
// sends is counted by its before_cursor_execute event. The query counts, the
// statements, their plans, the identical responses and the tests that pass
// and fail are all measured.
//
// What is a model, because milliseconds in WebAssembly are not a server's:
// the times. A request takes a fixed part (a median of 75 ms) plus 5 ms for
// each query it sends, there and back, one after another; both parts are
// jittered (lognormal, seeded). The query counts fed to it are the measured
// ones. The per-minute chart draws 400 requests a minute from those 400
// customers, with the release reaching the servers over four minutes from
// 14:00, and rolled back the same way from 15:06. The trace is one such
// request, by the shop with 400 parcels.
//
// Then it reads script.ts and exits non-zero if the narration no longer says
// what the runs gave.
/* global console, process, URL */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, "../../../../package.json"));
const { loadPyodide } = require("pyodide");
const py = await loadPyodide();
await py.loadPackage("sqlalchemy", { messageCallback: () => {} });

// ── The listings ────────────────────────────────────────────────────────────

const BEFORE = `def list_parcels(db, customer_id):
    parcels = db.scalars(
        select(Parcel)
        .where(Parcel.customer_id == customer_id)
        .order_by(Parcel.id)
    )
    return [
        {
            "id": p.id,
            "status": p.status,
        }
        for p in parcels
    ]
`;

/** The test that shipped with the release: two parcels, and it passes. */
const RELEASE_TEST = `def test_shows_arrival(db):
    body = list_parcels(db, customer_with(2))
    assert [p["arrives"] for p in body] == ["Tue", "Wed"]
`;

/** The test that would have caught it. */
const COUNT_TEST = `def test_query_count_stays_flat(db):
    two = count_queries(list_parcels, db, customer_with(2))
    twenty = count_queries(list_parcels, db, customer_with(20))
    assert twenty == two
`;

py.globals.set("BEFORE", BEFORE);
py.globals.set("RELEASE_TEST", RELEASE_TEST);
py.globals.set("COUNT_TEST", COUNT_TEST);

const out = py.runPython(String.raw`
import difflib, importlib, json, os, random, sys, textwrap

import sqlalchemy
from sqlalchemy import ForeignKey, create_engine, event, func, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
from sqlalchemy.pool import StaticPool

sys.dont_write_bytecode = True
WORK = "/case"
os.makedirs(WORK, exist_ok=True)
sys.path.insert(0, WORK)

def write(name, text):
    with open(os.path.join(WORK, name), "w") as f:
        f.write(text)
    sys.modules.pop(name[:-3], None)
    importlib.invalidate_caches()

# ── The tables ──
write("models.py", '''
from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class Customer(Base):
    __tablename__ = "customers"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]

class Parcel(Base):
    __tablename__ = "parcels"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id"), index=True)
    status: Mapped[str]
    estimate: Mapped["Estimate"] = relationship(back_populates="parcel")

class Estimate(Base):
    __tablename__ = "estimates"
    id: Mapped[int] = mapped_column(primary_key=True)
    parcel_id: Mapped[int] = mapped_column(ForeignKey("parcels.id"), unique=True)
    arrives: Mapped[str]
    parcel: Mapped["Parcel"] = relationship(back_populates="estimate")
''')
from models import Base, Customer, Estimate, Parcel

DAYS = ["Tue", "Wed", "Thu", "Fri"]
STATUS = ["packed", "in transit", "out for delivery"]
SHOP = 400          # the traced shop's parcels
PEOPLE, SHOPS = 360, 40

def build():
    """400 customers and their parcels, from one seed."""
    rng = random.Random(7)
    # People: mostly two parcels. Shops: 120 to 900, one of them exactly 400.
    people = rng.choices([1, 2, 3, 4, 5], weights=[28, 38, 18, 10, 6], k=PEOPLE)
    shops = [min(900, max(120, round(rng.lognormvariate(6.05, 0.42)))) for _ in range(SHOPS - 1)] + [SHOP]
    # One in ten is a shop, spread through the ids.
    counts, kinds = [], []
    for i in range(PEOPLE + SHOPS):
        shop = i % 10 == 9
        counts.append(shops.pop() if shop else people.pop())
        kinds.append("shop" if shop else "person")
    engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    Base.metadata.create_all(engine)
    pid = 0
    parcels, estimates = [], []
    for cid, k in enumerate(counts, start=1):
        for _ in range(k):
            pid += 1
            parcels.append({"id": pid, "customer_id": cid, "status": rng.choice(STATUS)})
            estimates.append({"id": pid, "parcel_id": pid, "arrives": rng.choice(DAYS)})
    with engine.begin() as c:
        c.execute(Customer.__table__.insert(), [{"id": i, "kind": k} for i, k in enumerate(kinds, start=1)])
        c.execute(Parcel.__table__.insert(), parcels)
        c.execute(Estimate.__table__.insert(), estimates)
        c.execute(text("ANALYZE"))
    return engine, counts, kinds

engine, COUNTS, KINDS = build()

SENT = []
@event.listens_for(engine, "before_cursor_execute")
def _count(conn, cursor, statement, parameters, context, executemany):
    SENT.append(statement)

# ── The three versions of the endpoint ──
def edit(src, old, new):
    assert src.count(old) == 1, (old, src)
    return src.replace(old, new)

IMPORTS = "from sqlalchemy import select\nfrom sqlalchemy.orm import joinedload\n\nfrom models import Parcel\n\n\n"
RELEASE = edit(BEFORE, '            "status": p.status,\n', '            "status": p.status,\n            "arrives": p.estimate.arrives,\n')
FIX = edit(RELEASE, "        select(Parcel)\n", "        select(Parcel)\n        .options(joinedload(Parcel.estimate))\n")

def load(source):
    write("endpoint.py", IMPORTS + source)
    return importlib.import_module("endpoint").list_parcels

VERSIONS = {"before": load(BEFORE), "release": load(RELEASE), "fix": load(FIX)}

def call(fn, cid):
    """The response for one customer, and the statements it took, in a
    session of its own, as a request gets."""
    SENT.clear()
    with Session(engine) as db:
        body = fn(db, cid)
    return body, list(SENT)

# ── Every customer, by every version ──
queries = {k: [] for k in VERSIONS}
same = True
for cid in range(1, len(COUNTS) + 1):
    bodies = {}
    for name, fn in VERSIONS.items():
        body, sent = call(fn, cid)
        assert len(body) == COUNTS[cid - 1]
        queries[name].append(len(sent))
        bodies[name] = json.dumps(body)
    same = same and bodies["release"] == bodies["fix"]
    stripped = [{k: v for k, v in p.items() if k != "arrives"} for p in json.loads(bodies["release"])]
    assert json.dumps(stripped) == bodies["before"]

shop = COUNTS.index(SHOP) + 1
shop_body, shop_release = call(VERSIONS["release"], shop)
_, shop_fix = call(VERSIONS["fix"], shop)

def plan(statement, params):
    with engine.connect() as c:
        return [r[3] for r in c.exec_driver_sql("EXPLAIN QUERY PLAN " + statement, params)]

plans = {
    "list": plan(shop_release[0], (shop,)),
    "lookup": plan(shop_release[1], (1,)),
    "fix": plan(shop_fix[0], (shop,)),
}

# ── The sizes the narration tries: two, twenty, four hundred, and a page
# limit of fifty ──
def small_engine():
    """The tests' own database: a customer with 2 parcels and one with 20."""
    e = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    Base.metadata.create_all(e)
    sizes, pid = {}, 0
    with Session(e) as db:
        for cid, k in enumerate([2, 20, 50, 400], start=1):
            db.add(Customer(id=cid, kind="person"))
            sizes[k] = cid
            for j in range(k):
                pid += 1
                db.add(Parcel(id=pid, customer_id=cid, status="packed", estimate=Estimate(id=pid, arrives=DAYS[j % 4])))
        db.commit()
    return e, sizes

test_engine, SIZES = small_engine()
TEST_SENT = []
event.listen(test_engine, "before_cursor_execute", lambda conn, cur, st, *a: TEST_SENT.append(st))

def customer_with(k):
    return SIZES[k]

def count_queries(fn, db, cid):
    db.expunge_all()
    TEST_SENT.clear()
    fn(db, cid)
    return len(TEST_SENT)

flat = {}
for name in ("release", "fix"):
    with Session(test_engine) as db:
        flat[name] = [count_queries(VERSIONS[name], db, SIZES[k]) for k in (2, 20, 50, 400)]

def run_test(source, fn):
    """"passed", or the assertion's two values."""
    seen = {}
    def counted(f, db, cid):
        seen[len(seen)] = count_queries(f, db, cid)
        return seen[len(seen) - 1]
    ns = {"list_parcels": fn, "customer_with": customer_with, "count_queries": counted}
    exec(source, ns)
    test = next(v for k, v in ns.items() if k.startswith("test_"))
    with Session(test_engine) as db:
        try:
            test(db)
            ok = True
        except AssertionError:
            ok = False
    return {"passed": ok, "counts": list(seen.values())}

tests = {
    "releaseTest": {"release": run_test(RELEASE_TEST, VERSIONS["release"]), "fix": run_test(RELEASE_TEST, VERSIONS["fix"])},
    "countTest": {"release": run_test(COUNT_TEST, VERSIONS["release"]), "fix": run_test(COUNT_TEST, VERSIONS["fix"])},
}

def diff(a, b):
    """difflib's changed lines, as [sign, text]."""
    return [[l[0], l[2:]] for l in difflib.ndiff(a.splitlines(), b.splitlines()) if l[0] in "+-"]

json.dumps({
    "runtime": f"Python {sys.version.split()[0]}, SQLAlchemy {sqlalchemy.__version__}, SQLite {__import__('sqlite3').sqlite_version}",
    "parcels": COUNTS,
    "kinds": KINDS,
    "queries": queries,
    "same": same,
    "sql": {"list": shop_release[0], "lookup": sorted(set(shop_release[1:])), "fix": shop_fix[0]},
    "shop": {"id": shop, "parcels": SHOP, "release": len(shop_release), "fix": len(shop_fix), "ids": [p["id"] for p in shop_body[:8]] + [shop_body[-1]["id"]], "sample": shop_body[:4]},
    "plans": plans,
    "flat": flat,
    "tests": tests,
    "code": {"release": RELEASE.splitlines(), "fix": FIX.splitlines(), "releaseTest": RELEASE_TEST.splitlines(), "countTest": COUNT_TEST.splitlines()},
    "diff": {"release": diff(BEFORE, RELEASE), "fix": diff(RELEASE, FIX)},
})
`);
const ran = JSON.parse(out);

// ── The times, a model over the measured query counts ───────────────────────

/** mulberry32: a seeded uniform generator. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FIXED_MS = 75;
const FIXED_SIGMA = 0.17;
const TRIP_MS = 5;
const TRIP_SIGMA = 0.11;

function sampler(seed) {
  const u = rng(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const fixed = () => FIXED_MS * Math.exp(FIXED_SIGMA * normal());
  const trip = () => TRIP_MS * Math.exp(TRIP_SIGMA * normal());
  return {
    u,
    fixed,
    trip,
    /** One request that sends `q` queries, one after another, in ms. */
    request: (q) => {
      let ms = fixed();
      for (let i = 0; i < q; i += 1) ms += trip();
      return ms;
    },
  };
}
/** The value `q` of the way through the sorted sample (nearest rank). */
const quantile = (xs, q) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)];
};
const r1 = (x) => Math.round(x * 10) / 10;
const two = (n) => String(n).padStart(2, "0");

const CUSTOMERS = ran.parcels.length;
const PER_MINUTE = 400;
/** Minutes after 13:30. */
const START = 13 * 60 + 30;
const RELEASED = 14 * 60 - START;
const ROLLED_BACK = 15 * 60 + 6 - START;
const ROLLOUT = 4;
const MINUTES = 120;
/** The share of servers on the release during minute `m`. */
const onRelease = (m) =>
  Math.max(0, Math.min(1, (m + 0.5 - RELEASED) / ROLLOUT)) - Math.max(0, Math.min(1, (m + 0.5 - ROLLED_BACK) / ROLLOUT));

const world = sampler(20260114);
const minutes = [];
const hours = { before: [], during: [], after: [] };
for (let m = 0; m < MINUTES; m += 1) {
  const ms = [];
  for (let i = 0; i < PER_MINUTE; i += 1) {
    const c = Math.floor(world.u() * CUSTOMERS);
    const v = world.u() < onRelease(m) ? "release" : "before";
    const t = world.request(ran.queries[v][c]);
    ms.push(t);
    const span = m < RELEASED ? "before" : m >= RELEASED + ROLLOUT && m < ROLLED_BACK ? "during" : m >= ROLLED_BACK + ROLLOUT ? "after" : null;
    if (span) hours[span].push({ t, c });
  }
  minutes.push([Math.round(quantile(ms, 0.5)), Math.round(quantile(ms, 0.95))]);
}
/** The first minute p95 passes half a second, and the first it is back
 *  under. */
const slowFrom = minutes.findIndex(([, p95]) => p95 > 500);
const slowTo = minutes.findIndex(([, p95], m) => m > slowFrom && p95 < 500);
const summary = Object.fromEntries(
  Object.entries(hours).map(([k, rs]) => {
    const ts = rs.map((r) => r.t);
    return [k, { requests: rs.length, median: r1(quantile(ts, 0.5)), p95: r1(quantile(ts, 0.95)), mean: r1(ts.reduce((a, b) => a + b, 0) / ts.length) }];
  }),
);

// Who the slowest one in twenty are, before and during.
const shopShare = (span) => {
  const cut = quantile(hours[span].map((r) => r.t), 0.95);
  const slow = hours[span].filter((r) => r.t >= cut);
  return slow.filter((r) => ran.kinds[r.c] === "shop").length / slow.length;
};
const total = ran.parcels.reduce((a, b) => a + b, 0);
const shopParcels = ran.parcels.reduce((a, k, i) => a + (ran.kinds[i] === "shop" ? k : 0), 0);
const people = ran.parcels.filter((_, i) => ran.kinds[i] === "person");
const shops = ran.parcels.filter((_, i) => ran.kinds[i] === "shop");
const who = {
  customers: CUSTOMERS,
  shops: shops.length,
  parcels: total,
  shopShareOfParcels: Math.round((shopParcels / total) * 1000) / 1000,
  peopleMedian: quantile(people, 0.5),
  peopleMax: Math.max(...people),
  oneOrTwo: Math.round((people.filter((k) => k <= 2).length / people.length) * 1000) / 1000,
  shopsMin: Math.min(...shops),
  shopsMedian: quantile(shops, 0.5),
  shopsMax: Math.max(...shops),
  slowShopsBefore: Math.round(shopShare("before") * 1000) / 1000,
  slowShopsDuring: shopShare("during"),
};


// One request a customer, timed under the release and under the fix: the
// chart of time against parcels.
const dots = sampler(41);
// Its slowest one in twenty are what the chart paints red.
const points = ran.parcels.map((k, i) => [k, Math.round(dots.request(ran.queries.release[i])), Math.round(dots.request(ran.queries.fix[i]))]);

// The trace: the shop with 400 parcels, its fixed part split around the
// queries, each query starting when the one before it returns.
const tr = sampler(5);
const head = r1(tr.fixed() * 0.4);
const spans = Array.from({ length: ran.shop.release }, () => r1(tr.trip()));
const tail = r1(tr.fixed() * 0.6);
const inQueries = spans.reduce((a, b) => a + b, 0);
const trace = { head, tail, spans, inQueries: Math.round(inQueries), total: Math.round(head + inQueries + tail), longest: Math.max(...spans) };

const results = {
  runtime: ran.runtime,
  model: { fixedMs: FIXED_MS, tripMs: TRIP_MS, perMinute: PER_MINUTE },
  code: ran.code,
  diff: ran.diff,
  sql: ran.sql,
  plans: ran.plans,
  shop: ran.shop,
  flat: ran.flat,
  tests: ran.tests,
  who,
  summary,
  timeline: { start: START, released: RELEASED, rolledBack: ROLLED_BACK, rollout: ROLLOUT, slowFrom, slowTo, minutes },
  trace,
  points,
};
const slowDots = ran.parcels.map((_, i) => i).sort((a, b) => points[b][1] - points[a][1]).slice(0, CUSTOMERS / 20);
/** Short arrays of numbers on one line, so the file stays readable. */
const json = JSON.stringify(results, null, 2).replace(/\[\s+((?:-?[\d.]+,?\s*)+)\]/g, (_, xs) => `[${xs.trim().replace(/\s+/g, " ")}]`);
writeFileSync(join(here, "results.json"), `${json}\n`);
console.log(JSON.stringify({ runtime: ran.runtime, who, summary, shop: ran.shop, flat: ran.flat, tests: ran.tests, plans: ran.plans, same: ran.same }, null, 1));
console.log(JSON.stringify({ ...trace, spans: undefined }), minutes.slice(28, 38).join(" | "), "…", minutes.slice(94, 104).join(" | "));

// ── The narration, against what ran ─────────────────────────────────────────

const { script } = await import(new URL("./script.ts", import.meta.url).href);
const said = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`script.ts has no beat "${id}"`);
  return b.text.toLowerCase();
};
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 0 < n < 1000, as the narration says it: "four hundred and one". */
const words = (n) => {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ""}`;
};
const { before, during, after } = summary;
const near = (x, to, by) => Math.abs(x - to) <= by;
const clock = (m) => `${Math.floor((START + m) / 60)}:${two((START + m) % 60)}`;
const [r2, r20, r50, r400] = ran.flat.release;

/** Each: the beat, what it must say, and what the runs must show for it. */
const claims = [
  ["fast", "ten causes", true],
  ["ask-mid", `${words(Math.round(before.median))} milliseconds before, ${words(Math.round(during.median))} since`, true],
  ["ask-tail", "one request in twenty takes two seconds or more", near(during.p95, 2000, 100)],
  ["ask-tail", "a tenth of a second", near(before.p95, 100, 10)],
  ["ask-tail", "p ninety-five: ninety-five requests in a hundred finish faster", true],
  ["when", "two minutes past two", clock(slowFrom) === "14:02"],
  ["when", "a release went out at two", clock(RELEASED) === "14:00"],
  ["safe", "added one field", ran.diff.release.length === 1 && ran.diff.release[0][0] === "+"],
  ["roll-done", "within minutes", slowTo > ROLLED_BACK && slowTo - ROLLED_BACK <= 5],
  ["roll-done", "back at a tenth of a second", near(after.p95, 100, 10)],
  ["trace-none", "two seconds", near(trace.total, 2000, 100)],
  ["trace-none", `the longest took ${words(Math.round(trace.longest))} milliseconds`, true],
  ["trace-count", `${words(ran.shop.release)} of them, about ${words(TRIP_MS)} milliseconds each`, near(trace.inQueries / trace.spans.length, TRIP_MS, 0.1)],
  ["trace-rule", "already uses an index", Object.values(ran.plans).flat().every((l) => / USING INDEX /.test(l))],
  ["code", "the release is one line", ran.diff.release.length === 1],
  ["code-line", "one for the list, then one per row", ran.shop.release === ran.shop.parcels + 1 && ran.sql.lookup.length === 1],
  ["who", "most people have a parcel or two", who.oneOrTwo > 0.6],
  ["who", `a couple of extra queries, about ${words(2 * TRIP_MS)} milliseconds`, r2 - ran.queries.before[0] === 2],
  ["who", "shops have hundreds", who.shopsMin >= 200],
  ["who-turn", "every one of them was a shop", who.slowShopsDuring === 1],
  ["who-turn", "slowest one in twenty", slowDots.length === 20 && slowDots.every((i) => ran.kinds[i] === "shop")],
  ["who-turn", "one customer in ten", who.shops / who.customers === 0.1],
  ["who-turn", "nineteen parcels in twenty", near(who.shopShareOfParcels, 0.95, 0.01)],
  ["fix-same", `${words(ran.shop.release)} queries become ${words(ran.shop.fix)}, and the response is identical`, ran.same],
  ["fix-flat", "at two parcels, twenty, and four hundred", ran.shop.parcels === 400],
  ["fix-flat", `${words(r2)} queries, ${words(r20)}, and ${words(r400)}`, true],
  ["fix-flat", "the fix sends one each time", ran.flat.fix.every((q) => q === 1)],
  ["limit", `fifty parcels, ${words(r50)} queries`, r50 === 51],
  ["guard", "it used two parcels, so it passed", ran.tests.releaseTest.release.passed && ran.tests.releaseTest.fix.passed],
  ["guard", "fails if twenty parcels take more queries than two parcels do", !ran.tests.countTest.release.passed && ran.tests.countTest.fix.passed],
  ["guard", "the middle barely moved", during.median - before.median < 15],
  ["say", "a query for every parcel", ran.queries.release.every((q, i) => q === ran.parcels[i] + 1)],
  ["say", "one query, however long the list", ran.queries.fix.every((q) => q === 1)],
  ["say-sure", `${words(ran.shop.release)} queries at ${words(TRIP_MS)} milliseconds each accounts for the two seconds`, near(ran.shop.release * TRIP_MS, 2000, 50)],
];
const problems = [];
for (const [id, phrase, holds] of claims) {
  if (!said(id).includes(phrase)) problems.push(`script.ts "${id}" no longer says "${phrase}"`);
  if (!holds) problems.push(`the runs no longer support "${id}": ${phrase}`);
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.error(`ok: ${claims.length} claims hold`);
