// Makes the data of the ds-case video, runs its models, and writes what came
// back to results.json, which data.ts reads: Pyodide with scikit-learn, NumPy
// and pandas, the runtime the Data Scientist pages' blocks run in the reader's
// browser. Every random draw is seeded, so a rerun writes the same file. It
// stops with an error if a number the script says is not the number measured.
// From the repo root (about half a minute):
//
//   node video/src/videos/ds-case/check.mjs
//   node video/src/videos/ds-case/check.mjs --seeds   # the same story on five other seeds, nothing written
//
// The company is made up, and so is its data: about ten thousand hair salons
// paying by the month for booking software, simulated a day at a time from
// 1 May to the 1 July of the year after.
//   - A salon logs in on most days, each at its own rate, and now and then
//     closes for one to three weeks.
//   - Some start to leave: they log in less and less, and cancel within
//     weeks. Some of those come back. Newer salons, salons on the monthly plan
//     and salons that needed support are likelier to start.
//   - A few cancel out of nowhere, with nothing to see beforehand.
//   - Three cancellations in four are a phone call to support, and support
//     opens a ticket for each call. The rest use a form.
//   - Nobody has ever phoned a salon to keep it (the team is new), so every
//     cancellation here is what happens when no one calls.
// Two things are assumed out loud in the script, not measured: a team that
// can phone 200 salons a month, and a call that keeps one leaver in four.
/* global console, process, URL */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, "../../../../package.json"));
const { loadPyodide } = require("pyodide");
const py = await loadPyodide({ packages: ["numpy", "pandas", "scikit-learn", "scipy"] });

py.runPython(`
import json, math, sqlite3, sys, warnings
import numpy as np
import pandas as pd
import sklearn
warnings.filterwarnings("ignore")
from scipy.stats import norm
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

r1 = lambda v: round(float(v), 1)
r3 = lambda v: round(float(v), 3)

MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"]
DAYS = [31, 30, 31, 31, 30, 31, 30, 31, 31, 28, 31, 30, 31, 30]
FIRST = np.r_[0, np.cumsum(DAYS)]            # the first morning of each month, as a day number
T = int(FIRST[-1])                           # 1 July, when the table is exported
JUNE = int(FIRST[13])                        # 1 June, the morning of the prediction
CALLS = 200
KEEP = 0.25                                  # assumed: a call keeps one leaver in four
COLUMNS = ["days_since_login", "logins_7d", "logins_30d", "logins_90d", "tickets_30d", "tickets_90d", "tenure_days", "yearly_plan"]


class World:
    """Every login, ticket and cancellation, day by day."""

    def __init__(self, seed):
        g = np.random.default_rng(seed)
        start = np.r_[-g.exponential(400, 9500).astype(int) - 1, np.repeat(np.arange(T), 12)]
        n = len(start)
        yearly = g.random(n) < 0.35
        rate = g.beta(6, 4, n)                                   # chance of a login on an ordinary day
        prone = g.gamma(2.0, 0.5, n) * np.where(yearly, 0.6, 1.2)  # how easily it starts to leave
        leaving, since_start = np.zeros(n, bool), np.zeros(n)
        closed_until = np.full(n, -1)
        cancel = np.full(n, 10**6)
        faded = np.zeros(n, bool)
        login, ticket = np.zeros((T, n), bool), np.zeros((T, n), np.int8)
        for t in range(T):
            here = (start <= t) & (cancel == 10**6)
            shut = here & (closed_until < t) & (g.random(n) < 0.0015)
            closed_until[shut] = t + g.integers(7, 22, shut.sum())
            p = rate * np.where(leaving, np.exp(-since_start / 9), 1.0)
            login[t] = here & (((closed_until < t) & (g.random(n) < p)) | (start == t))
            help_ = here & (g.random(n) < 0.004)
            risk = np.where(leaving, 0.022 * np.minimum(1, (1 + since_start) / 16), 0.0003)
            goes = here & (g.random(n) < risk)
            cancel[goes] = t
            faded[goes] = leaving[goes]
            ticket[t] = help_.astype(np.int8) + (goes & (g.random(n) < 0.75))
            starts = here & ~leaving & (g.random(n) < 0.0014 * prone * np.where(t - start < 90, 1.8, 1.0) + 0.06 * help_)
            stops = leaving & (g.random(n) < 0.012)
            since_start = np.where(leaving, since_start + 1, 0)
            since_start[starts] = 0
            leaving = (leaving | starts) & ~stops
        self.start, self.yearly, self.cancel, self.faded, self.login, self.ticket = start, yearly, cancel, faded, login, ticket
        clock = g.random((T, n))                                 # the time of day of each day's last login
        zero = np.zeros(n, int)
        self.logins = np.vstack([zero, np.cumsum(login, 0)])
        self.tickets = np.vstack([zero, np.cumsum(ticket, 0, dtype=int)])
        self.last = np.zeros((T + 1, n))
        self.last[0] = -g.random(n)
        for t in range(T):
            self.last[t + 1] = np.where(login[t], t + clock[t], self.last[t])

    def salons(self, day):
        """Who is a customer on that morning, and whether each cancels in the 30 days after."""
        who = np.where((self.start < day) & (self.cancel >= day))[0]
        return who, (self.cancel[who] < day + 30).astype(int)

    def table(self, day, who):
        """The columns, counted from everything that happened before that morning."""
        back = lambda c, d: (c[day] - c[max(0, day - d)])[who]
        return pd.DataFrame({
            "days_since_login": day - np.floor(self.last[day][who]).astype(int),
            "logins_7d": back(self.logins, 7), "logins_30d": back(self.logins, 30), "logins_90d": back(self.logins, 90),
            "tickets_30d": back(self.tickets, 30), "tickets_90d": back(self.tickets, 90),
            "tenure_days": day - self.start[who], "yearly_plan": self.yearly[who].astype(int),
        }, index=pd.Index(who, name="customer_id"))[COLUMNS]


def tree():
    return HistGradientBoostingClassifier(max_iter=150, learning_rate=0.05, max_leaf_nodes=8, min_samples_leaf=100, early_stopping=False, random_state=0)


# The assistant's notebook, line for line as the video shows it.
NOTEBOOK = '''X, y = customers.drop(columns="cancelled"), customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
model = HistGradientBoostingClassifier().fit(X_train, y_train)
score = roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])'''
# The rule, as one line of SQL.
RULE = "SELECT customer_id FROM customers ORDER BY last_login LIMIT 200"


def quietest(w, day, who, k):
    """The rule's list: the SQL, run in SQLite over that morning's table."""
    db = sqlite3.connect(":memory:")
    pd.DataFrame({"customer_id": who, "last_login": w.last[day][who]}).to_sql("customers", db, index=False)
    ids = [i for (i,) in db.execute(RULE.replace("LIMIT 200", f"LIMIT {k}"))]
    db.close()
    return np.array(ids)


def story(seed, full=True):
    w = World(seed)
    R = {}

    # ── The fast answer: June's customers, counted on 1 July ──
    who, y = w.salons(JUNE)
    customers = w.table(T, who).assign(cancelled=y)
    ns = {"customers": customers, "train_test_split": train_test_split, "roc_auc_score": roc_auc_score,
          "HistGradientBoostingClassifier": HistGradientBoostingClassifier}
    exec(NOTEBOOK, ns)
    model, Xte, yte = ns["model"], ns["X_test"], ns["y_test"]
    leaky = pd.Series(model.predict_proba(customers[COLUMNS])[:, 1], who)
    R["fast"] = {"rows": len(who), "cancelled": int(y.sum()), "test": len(yte), "auc": r3(ns["score"])}

    # ── What it leans on: how far the score falls when one column is shuffled ──
    imp = permutation_importance(model, Xte, yte, scoring="roc_auc", n_repeats=10, random_state=0).importances_mean
    order = np.argsort(-imp)
    two = ["days_since_login", "tickets_30d"]
    pair = HistGradientBoostingClassifier().fit(ns["X_train"][two], ns["y_train"])
    R["leans"] = [[COLUMNS[i], r3(imp[i])] for i in order]
    R["twoColumns"] = r3(roc_auc_score(yte, pair.predict_proba(Xte[two])[:, 1]))

    # ── As of the first of each month, January to June ──
    months, scores = [], {}
    rivals = {"logistic regression": lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),
              "default tree": lambda: HistGradientBoostingClassifier(random_state=0)} if full else {}
    other = {k: [] for k in rivals}
    for m in range(8, 14):
        day = int(FIRST[m])
        # Train on the five latest mornings whose thirty days were over by then.
        past = [int(d) for d in FIRST[3:m] if d + 30 <= day][-5:]
        X = pd.concat([w.table(d, w.salons(d)[0]) for d in past])
        labels = np.concatenate([w.salons(d)[1] for d in past])
        ids, gone = w.salons(day)
        now = w.table(day, ids)
        s = tree().fit(X, labels).predict_proba(now)[:, 1]
        gone_by = dict(zip(ids, gone))
        hits = lambda chosen: int(sum(gone_by[i] for i in chosen))
        top = ids[np.argsort(-s, kind="stable")]
        rule = quietest(w, day, ids, 2 * CALLS)
        months.append({"month": MONTHS[m], "salons": len(ids), "cancel": int(gone.sum()), "auc": r3(roc_auc_score(gone, s)),
                       "random": r1(CALLS * gone.mean()), "rule": hits(rule[:CALLS]), "tree": hits(top[:CALLS]),
                       "both": len(set(rule[:CALLS]) & set(top[:CALLS])), "ruleTop400": hits(rule), "trainRows": len(X)})
        for k, make in rivals.items():
            o = ids[np.argsort(-make().fit(X, labels).predict_proba(now)[:, 1], kind="stable")]
            other[k].append(hits(o[:CALLS]))
        scores = pd.Series(s, ids)
    mean = lambda k: r1(np.mean([m[k] for m in months]))
    R["months"] = months
    R["asof"] = {"auc": months[-1]["auc"], "test": months[-1]["salons"], "train": months[-1]["trainRows"]}
    R["use"] = {"calls": CALLS, "random": mean("random"), "rule": mean("rule"), "tree": mean("tree"), "ruleTop400": mean("ruleTop400"),
                "extra": r1(mean("tree") - mean("rule")), "extraKept": r1(KEEP * (mean("tree") - mean("rule"))),
                "stay": round(CALLS - np.mean([m["rule"] for m in months])), "both": mean("both"),
                "others": {k: r1(np.mean(v)) for k, v in other.items()}}
    # June's own list for the drawing: the rule's 200, longest silence first.
    gone = dict(zip(who, y))
    R["list"] = [int(gone[i]) for i in quietest(w, JUNE, who, CALLS)]

    # ── One salon: healthy on 1 June, phones to cancel in June ──
    june = w.table(JUNE, who)
    pick = [i for i in who if JUNE + 16 <= w.cancel[i] <= JUNE + 20 and not w.faded[i]
            and w.ticket[w.cancel[i], i] and w.tickets[T, i] - w.tickets[JUNE - 60, i] == 1
            and w.last[T, i] >= w.cancel[i] - 1 and june.loc[i, "logins_30d"] >= 23 and june.loc[i, "days_since_login"] == 1]
    if pick:
        i = pick[0]
        R["salon"] = {"id": int(i), "cancelDay": int(w.cancel[i] - JUNE + 1), "found": len(pick),
                      "logins": "".join("1" if v else "0" for v in w.login[JUNE - 31:T, i]),
                      "july": {c: int(customers.loc[i, c]) for c in COLUMNS}, "june": {c: int(june.loc[i, c]) for c in COLUMNS},
                      "leaky": r3(leaky[i]), "leakyRank": int((leaky > leaky[i]).sum()) + 1,
                      "honest": r3(scores[i]), "honestRank": int((scores > scores[i]).sum()) + 1}

        # Six rows of the assistant's table, this salon among them.
        rows = customers.loc[sorted([i, *customers.drop(i).sample(5, random_state=4).index])]
        R["table"] = [{"id": int(k), **{c: int(v[c]) for c in ("tenure_days", "logins_30d", "days_since_login", "tickets_30d", "cancelled")}} for k, v in rows.iterrows()]
        # The other five on the morning of 1 June, to set this salon beside: May's logins and the same two columns.
        R["others"] = [{"id": int(k), "logins": "".join("1" if v else "0" for v in w.login[JUNE - 31:JUNE, k]),
                        "days_since_login": int(june.loc[k, "days_since_login"]), "tickets_30d": int(june.loc[k, "tickets_30d"])} for k in rows.index if k != i]

    # ── The coin toss: 200 called and 200 not, from the rule's top 400 ──
    p0 = R["use"]["ruleTop400"] / (2 * CALLS)
    p1 = p0 * (1 - KEEP)
    var = p0 * (1 - p0) + p1 * (1 - p1)
    z = norm.ppf(0.975) + norm.ppf(0.8)
    need = z**2 * var / (p0 - p1) ** 2
    half = lambda k: norm.ppf(0.975) * math.sqrt(var / (CALLS * k))
    power = lambda k: float(norm.cdf((p0 - p1) / math.sqrt(var / (CALLS * k)) - norm.ppf(0.975)))
    # The same toss when a call does nothing: how far apart two halves of one list land.
    g = np.random.default_rng(0)
    leavers = round(R["use"]["ruleTop400"])
    a = g.hypergeometric(leavers, 2 * CALLS - leavers, CALLS, 100_000)
    R["toss"] = {"p0": r3(p0), "p1": r3(p1), "gap": r3(p0 - p1), "perSide": math.ceil(need), "months": r1(need / CALLS),
                 "leaversPerHalf": round(R["use"]["ruleTop400"] / 2),
                 "byMonth": [{"months": k, "half": r3(half(k)), "power": r3(power(k))} for k in range(1, 7)],
                 "chanceGap": r3(np.mean(np.abs(2 * a - leavers) >= round((p0 - p1) * CALLS)))}
    return R

runtime = f"Pyodide / Python {sys.version.split()[0]} / scikit-learn {sklearn.__version__} / NumPy {np.__version__}"
`);

const run = (seed, full = true) => JSON.parse(py.runPython(`json.dumps(story(${seed}, ${full ? "True" : "False"}))`));

if (process.argv.includes("--seeds")) {
  for (const s of [1, 2, 3, 4, 5]) {
    const { fast, leans, months, use, toss } = run(s, false);
    console.log(`seed ${s}: score ${fast.auc} on ${leans[0][0]} and ${leans[1][0]}, honest ${months.map((m) => m.auc).join(" ")}; of 200, random ${use.random}, SQL ${use.rule}, tree ${use.tree} (${use.extra} more); ${toss.months} months to see the calls work`);
  }
  process.exit(0);
}

const results = { runtime: py.runPython("runtime"), notebook: py.runPython("NOTEBOOK").split("\n"), rule: py.runPython("RULE"), ...run(6) };
const { fast, leans, salon, months, asof, use, toss } = results;

// ── Every number the script says, against the one measured ──
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = " ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
/** A whole number under a thousand, as the narration says it. */
const words = (n) =>
  n < 20 ? ONES[n]
  : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "")
  : `${n < 200 ? "a" : ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ""}`;
const ORDINAL = { 1: "first", 19: "nineteenth" };
const { script } = await import(new URL("script.ts", import.meta.url));
const text = Object.fromEntries(script.beats.map((b) => [b.id, b.text]));
const hundred = (v) => words(Math.round(v * 100));
const failures = [];
const check = (ok, what) => ok || failures.push(what);
const says = (beat, phrase) => check(text[beat]?.includes(phrase), `${beat} doesn't say "${phrase}"`);

check(Math.abs(fast.rows - 10_000) < 100, "about ten thousand salons");
check(Math.abs(fast.test / fast.rows - 0.2) < 0.001, "a fifth aside for testing");
says("fast-score", `${hundred(fast.auc)} times in a hundred`);
says("leak", `the ${hundred(fast.auc)}`);
says("asof-score", `${hundred(fast.auc)} becomes ${hundred(asof.auc)}`);
check(leans[0][0] === "days_since_login" && leans[1][0] === "tickets_30d" && leans[1][1] > 5 * leans[2][1], "the two columns the tree leans on");
says("leak-one", `the ${ORDINAL[salon.cancelDay]} of June`);
says("leak-one", `The ${words(salon.july.days_since_login)} quiet days`);
check(salon.july.tickets_30d === 1 && salon.june.tickets_30d === 0, "the salon's one ticket is its cancellation");
check(salon.june.logins_30d > 15, "it logs in most days");
says("asof", `${words(salon.july.days_since_login).replace(/^./, (c) => c.toUpperCase())} quiet days become ${words(salon.june.days_since_login)}`);
check(salon.honestRank > use.calls, "this salon looks like any other, to the honest tree too");
says("ask", `${words(use.calls)} salons a month`);
says("use", `include ${words(Math.round(use.random))} that are about to cancel`);
says("use", `The tree's list has ${words(Math.round(use.tree))}`);
says("use", `The one line of SQL has ${words(Math.round(use.rule))}`);
check(months.length === 6, "over six months");
says("use-gap", `${words(Math.round(use.extra))} more names a month`);
check(use.extraKept < 2 && use.extraKept > 1, "fewer than two customers");
says("stay", `${words(Math.round(use.rule)).replace(/^./, (c) => c.toUpperCase())} cancel`);
says("stay", `The other ${words(use.stay).replace(/^a /, "")} stay`);
says("stay-report", `${words(use.stay)} customers saved`);
says("hold", `the top ${words(2 * use.calls)}`);
says("hold", `${words(toss.leaversPerHalf)} salons a month that were about to leave, instead of ${words(Math.round(use.rule))}`);
check(toss.months > 3 && toss.months < 4, "three or four months");

console.log(results.runtime);
console.log("fast", fast, "two columns alone", results.twoColumns, "leans", JSON.stringify(leans));
console.log("salon", salon);
console.table(months);
console.log("as of", asof, "use", use);
console.log("toss", JSON.stringify(toss));
if (failures.length) {
  console.error(`The script and the run disagree:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
writeFileSync(join(here, "results.json"), `${JSON.stringify(results, null, 1)}\n`);
console.log("every number the script says matches; results.json written");
