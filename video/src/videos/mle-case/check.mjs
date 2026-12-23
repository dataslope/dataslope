// Runs the mle-case training script (code.ts, the very lines on screen) in
// Pyodide with NumPy and scikit-learn's bundled handwritten digits, breaks and
// mends it the way the narration does, and writes what came back to
// results.json, which data.ts reads. From the repo root:
//
//   node video/src/videos/mle-case/check.mjs
//
// The digits are real (1,797 scans of 8 by 8 pixels, ten classes). The file
// they arrive in is made here, seeded: the rows are shuffled, stored as scans
// (paper is 16 and ink is 0, the way a camera sees them, the opposite of the
// bundled set), and 24 of them have one missing pixel. No deep-learning
// framework runs in Pyodide, so load, split, batches, Net and SGD are the
// small NumPy kit below, named and used the way a framework's are.
//
// It fails (exit 1) if the narration stops saying the numbers measured here,
// or if any step of the argument stops being true.
/* global console, process, URL */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, "../../../../package.json"));
const { loadPyodide } = require("pyodide");
const code = await import(new URL("./code.ts", import.meta.url).href);

const py = await loadPyodide({ packages: ["numpy", "scikit-learn"] });
py.globals.set("CODE", py.toPy({ ...code }));
const out = py.runPython(`
import io, json, math, sys
from contextlib import redirect_stdout
import numpy as np
from sklearn.datasets import load_digits

SEED, GAPS = 4, 24
F = np.float32
C = dict(CODE)
r2 = lambda v: round(float(v), 2)
r3 = lambda v: round(float(v), 3)
r4 = lambda v: round(float(v), 4)

# ── The kit ──
class Loss(float):
    """A number that can send its gradient back."""
    def backward(self):
        net, p, y = self.net, self.p.copy(), self.y
        n = len(y); p[np.arange(n), y] -= 1; p /= n
        gh = (p @ net.w[2].T) * (net.a > 0)
        for g, v in zip(net.grads, [net.x.T @ gh, gh.sum(0), net.h.T @ p, p.sum(0)]):
            g += v                                  # adds to what is there, as a framework does

class Net:
    """One hidden layer of ReLU units, He start, a small head."""
    def __init__(self, a, h, c, seed=0):
        r = np.random.default_rng(seed)
        self.w = [r.normal(0, math.sqrt(2 / a), (a, h)).astype(F), np.zeros(h, F), r.normal(0, 0.01, (h, c)).astype(F), np.zeros(c, F)]
        self.grads = [np.zeros_like(w) for w in self.w]
    def __call__(self, x):
        self.x = np.asarray(x, F); self.a = self.x @ self.w[0] + self.w[1]; self.h = np.maximum(0, self.a)
        return self.h @ self.w[2] + self.w[3]
    def loss(self, x, y):
        o = self(x); o = o - o.max(1, keepdims=True); p = np.exp(o); p /= p.sum(1, keepdims=True)
        out = Loss(-np.log(p[np.arange(len(y)), y] + 1e-30).mean()); out.net, out.p, out.y = self, p, y
        return out

class SGD:
    def __init__(self, net, lr): self.net, self.lr = net, F(lr)
    def zero_grad(self):
        for g in self.net.grads: g[...] = 0
    def step(self):
        for w, g in zip(self.net.w, self.net.grads): w -= self.lr * g

digits = load_digits()
def make_file(seed):
    r = np.random.default_rng(seed)
    o = r.permutation(len(digits.target))
    scans, labels = 16.0 - digits.data[o], digits.target[o]
    gaps = np.sort(r.choice(len(o), GAPS, replace=False)); px = r.integers(0, 64, GAPS)
    scans[gaps, px] = np.nan
    return scans, labels, gaps, px

def world(seed):
    """The names the script uses."""
    r_split, r_batch = np.random.default_rng(100 + seed), np.random.default_rng(200 + seed)
    def load(name): s, l, _, _ = make_file(seed); return s, l
    def split(n):
        o = r_split.permutation(n); k = n // 5; return o[k:], o[:k]
    def batches(rows, size):
        o = r_batch.permutation(rows)
        for i in range(0, len(o), size): yield o[i:i + size]
    return {"np": np, "load": load, "split": split, "batches": batches, "Net": Net, "SGD": SGD}

def run(src, g=None, seed=SEED):
    g = world(seed) if g is None else g
    buf = io.StringIO()
    with redirect_stdout(buf): exec(src, g)
    return g, [float(line.split()[1]) for line in buf.getvalue().splitlines()]

def swap(src, *pairs):
    for a, b in pairs:
        assert src.count(a) == 1, a
        src = src.replace(a, b)
    return src

pic = lambda s: [None if np.isnan(v) else int(v) for v in s]     # as scanned: paper 16, ink 0
marks = lambda ok: "".join("1" if v else "0" for v in ok)         # which ones were right, in order

def right(g, rows=None):
    rows = g["test"] if rows is None else rows
    return int((g["net"](g["x"][rows]).argmax(1) == g["labels"][rows]).sum())

LOOP, CLEAN = (C["LOOP_BAD"], C["LOOP_GOOD"]), (C["CLEAN_BAD"], C["CLEAN_GOOD"])
def start_loss(g): return float(Net(64, 32, 10).loss(g["x"][g["train"]], g["labels"][g["train"]]))
def one_batch(src_train, loop_good, seed=SEED):
    """The script up to its loop, then the one-batch test."""
    g, _ = run(src_train.split("for epoch")[0], seed=seed)
    src = C["ONE_BATCH"]
    if loop_good: src = src.replace(C["LOOP_BAD"].replace("        ", "    "), C["LOOP_GOOD"].replace("        ", "    "))
    assert loop_good == (src != C["ONE_BATCH"])
    src = src.replace("    loss.backward()", "    seen.append(float(loss)); loss.backward()")
    g["seen"] = []; run(src, g)
    seen = g["seen"] + [float(g["net"].loss(g["x"][g["i"]], g["labels"][g["i"]]))]
    return g, seen

R = {"runtime": {"python": sys.version.split()[0], "numpy": np.__version__}}

# ── 1. The script, as written ──
g0, h0 = run(C["TRAIN"])
scans, labels, gaps, px = make_file(SEED)
keep = np.ones(len(labels), bool); keep[gaps] = False
true = labels[keep]                                   # the label each cleaned scan should have
R["file"] = {"rows": int(len(labels)), "gaps": int(len(gaps)), "firstGap": int(gaps[0]), "kept": int(keep.sum()),
             "train": int(len(g0["train"])), "test": int(len(g0["test"])), "labelsLeft": int(len(g0["labels"]))}
R["stuck"] = {"start": r4(start_loss(g0)), "loss": [r4(v) for v in h0], "right": right(g0), "logTen": r4(math.log(10))}

# ── 2. The fast answer: lower rates, bigger networks, three times as long ──
sweep = []
for lr in (0.1, 0.01, 0.001):
    for h in (64, 128, 256):
        g, hh = run(swap(C["TRAIN"], ("lr=0.5", f"lr={lr}"), ("Net(64, 32, 10)", f"Net(64, {h}, 10)"), ("range(10)", "range(30)")))
        sweep.append({"lr": lr, "hidden": h, "first": r4(hh[0]), "last": r4(hh[-1]), "moved": float(max(hh) - min(hh))})
R["sweep"] = sweep

# ── 3. One batch: stuck, then mended, with the labels it came with ──
gb, sb = one_batch(C["TRAIN"], False)
gg, sg = one_batch(C["TRAIN"], True)
i = gg["i"]
R["batch"] = {"size": int(len(i)), "steps": len(sb) - 1, "stuck": [r4(sb[0]), r4(sb[-1])], "stuckMoved": float(max(sb) - min(sb)),
              "loss": [r4(v) for v in sg[::5]], "every": 5, "end": r4(sg[-1]),
              "labelsRight": int((gg["labels"][i] == true[i]).sum()), "right": right(gg, i),
              "pictures": [{"scan": pic(gg["scans"][k]), "label": int(gg["labels"][k]), "true": int(true[k])} for k in i]}

# ── 4. The full run, loop mended: it crawls. Then bigger and longer: it memorizes ──
g1, h1 = run(swap(C["TRAIN"], LOOP))
g2, h2 = run(swap(C["TRAIN"], LOOP, ("Net(64, 32, 10)", "Net(64, 512, 10)"), ("range(10)", "range(150)")))
R["full"] = {"start": r4(start_loss(g1)), "loss": [r4(v) for v in h1], "right": right(g1), "test": int(len(g1["test"]))}
R["big"] = {"hidden": 512, "epochs": 150, "start": r4(float(Net(64, 512, 10).loss(g2["x"][g2["train"]], g2["labels"][g2["train"]]))),
            "loss": [r4(v) for v in h2], "right": right(g2), "test": int(len(g2["test"])),
            "trainRight": right(g2, g2["train"]), "train": int(len(g2["train"])),
            "marks": marks(g2["net"](g2["x"][g2["test"]]).argmax(1) == g2["labels"][g2["test"]]),
            "rightTrueLabels": int((g2["net"](g2["x"][g2["test"]]).argmax(1) == true[g2["test"]]).sum())}

# ── 5. The pairs: the top, the middle, and what the cleaning line did ──
MID = 886
R["pairs"] = {
    "allRight": r3((g1["labels"][:len(true)] == true).mean()),
    "top": [{"scan": pic(scans[keep][k]), "label": int(g1["labels"][k]), "true": int(true[k])} for k in range(8)],
    "midFrom": MID,
    "mid": [{"scan": pic(scans[keep][k]), "label": int(g1["labels"][k]), "true": int(true[k])} for k in range(MID, MID + 8)],
    # the file around the first incomplete scan, before the cleaning line
    "gapFrom": int(gaps[0]) - 3,
    "gap": [{"scan": pic(scans[k]), "label": int(labels[k])} for k in range(gaps[0] - 3, gaps[0] + 6)],
}

# ── 6. Both faults mended: the small network, ten passes ──
FIXED = swap(C["TRAIN"], LOOP, CLEAN)
g3, h3 = run(FIXED)
assert (g3["labels"] == true).all()
R["fixed"] = {"start": r4(start_loss(g3)), "loss": [r4(v) for v in h3], "right": right(g3), "test": int(len(g3["test"])), "acc": r3(right(g3) / len(g3["test"])),
              "marks": marks(g3["net"](g3["x"][g3["test"]]).argmax(1) == g3["labels"][g3["test"]])}

# ── 7. Served: the same held-out scans, through predict() ──
def serve(src, g):
    gs = {"np": np, "net": g["net"]}; exec(src, gs)
    return np.array([int(gs["predict"](s[None])) for s in g["scans"][g["test"]]])
bad, good = serve(C["SERVE_BAD"], g3), serve(C["SERVE_GOOD"], g3)
yt = g3["labels"][g3["test"]]
one = int(np.argmax(good == yt)); s1 = g3["scans"][g3["test"]][one]
R["serve"] = {"test": int(len(yt)), "right": int((bad == yt).sum()), "fixedRight": int((good == yt).sum()), "guess": r2(len(yt) / 10),
              "said": np.bincount(bad, minlength=10).tolist(),
              "one": {"scan": pic(s1), "label": int(yt[one]), "bad": int(bad[one]), "good": int(good[one]),
                      "trainRow": [r2(v) for v in (1 - s1 / 16)], "serveRow": [r2(v) for v in (s1 / 16)]}}

# ── 8. How sure: put each fault back, alone, and its failure comes back ──
ga, ha = run(swap(C["TRAIN"], CLEAN)); gd, hd = run(swap(C["TRAIN"], LOOP))
gc, sc = one_batch(swap(C["TRAIN"], CLEAN), False)
R["back"] = {"loop": {"loss": r4(ha[-1]), "moved": float(max(ha) - min(ha)), "right": right(ga), "batchMoved": float(max(sc) - min(sc))},
             "data": {"loss": r4(hd[-1]), "right": right(gd)}, "serve": {"right": int((bad == yt).sum())}}

# ── 9. Not one lucky file: the same story from four more seeds (not drawn) ──
others = []
for sd in (1, 2, 3, 5):
    a, hh = run(swap(C["TRAIN"], LOOP), seed=sd); b, hb = run(FIXED, seed=sd); _, ss = one_batch(C["TRAIN"], True, seed=sd)
    yb = b["labels"][b["test"]]
    others.append({"crawl": r2(hh[-1]), "crawlAcc": r2(right(a) / len(a["test"])), "batch": r3(ss[-1]), "acc": r3(right(b) / len(yb)),
                   "served": int((serve(C["SERVE_BAD"], b) == yb).sum())})
# ... and the slip that would not have mattered: pixels flipped, never divided by 16.
R["others"] = {"seeds": others, "scaleOnlyRight": int((g3["net"](16 - g3["scans"][g3["test"]]).argmax(1) == yt).sum())}

# ── 10. The script as the scenes set it: 17 lines each time, and each version
#        is the run it stands for ──
drawn = {k: v for k, v in C.items() if k.startswith("SCRIPT_")}
assert all(v.count("\\n") == C["TRAIN"].count("\\n") == 16 for v in drawn.values())
_, hf = run(C["SCRIPT_FAST"]); assert [r4(hf[0]), r4(hf[-1])] == [sweep[2]["first"], sweep[2]["last"]] and max(hf) == min(hf)
_, hb = run(C["SCRIPT_BATCH"]); assert len(hb) == 300 and np.allclose(hb, sb[1:])
_, hb = run(C["SCRIPT_BATCH_FIXED"]); assert len(hb) == 300 and np.allclose(hb, sg[1:])
assert run(C["SCRIPT_LOOP_FIXED"])[1] == h1 and run(C["SCRIPT_BIG"])[1] == h2 and run(C["SCRIPT_DATA_FIXED"])[1] == h3
g = world(SEED); exec(C["SERVE_GOOD"], g)
g, hp = run(C["SCRIPT_FIXED"], g); assert hp == h3 and right(g) == right(g3)
R["drawn"] = sorted(drawn)
json.dumps(R)
`);
const R = JSON.parse(out);
const { others, drawn, ...keep } = R;
writeFileSync(join(here, "results.json"), JSON.stringify(keep) + "\n");
const brief = (o) => JSON.stringify(o, (k, v) => ((Array.isArray(v) || typeof v === "string") && v.length > 24 ? `[${v.length} items: ${v.slice(0, 4)} … ${v.slice(-3)}]` : v));
for (const k of Object.keys(R)) console.log(k, brief(R[k]));

// ── The numbers the narration says, and the argument they carry ──
const { script } = await import(new URL("./script.ts", import.meta.url).href);
const beat = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`no beat "${id}"`);
  return b.text;
};
const last = (a) => a[a.length - 1];
const near = (v, said, digits) => v.toFixed(digits) === said;
const { stuck, sweep, batch, full, big, pairs, fixed, serve, back, file } = R;
const says = [
  ["hook-loss", "starts at two point three", near(stuck.start, "2.3", 1)],
  ["hook-loss", "Ten passes over the data later, it's still two point three", stuck.loss.length === 10 && stuck.loss.every((v) => v === stuck.start)],
  ["fast-run", "three lower rates, three bigger networks, three times as long", new Set(sweep.map((s) => s.lr)).size === 3 && new Set(sweep.map((s) => s.hidden)).size === 3 && sweep.every((s) => s.lr < 0.5 && s.hidden > 32) && code.TRAIN.includes("range(10)")],
  ["fast-run", "Nine runs, nine flat lines", sweep.length === 9 && sweep.every((s) => s.moved === 0 && near(s.last, "2.3", 1))],
  ["ask", "the log of ten: two point three", near(Math.log(10), "2.303", 3) && Math.abs(stuck.start - Math.log(10)) < 0.001],
  ["batch", "thirty-two pictures", batch.size === 32],
  ["batch-stuck", "Three hundred steps later, it hasn't moved", batch.steps === 300 && batch.stuckMoved === 0],
  // The test's logic: with the loop mended, a batch of mostly wrong labels is still learned.
  ["batch", "even wrong ones", batch.labelsRight < 4 && batch.right === 32 && batch.end < 0.05],
  ["batch-fix", "falls to point oh one", near(batch.end, "0.01", 2)],
  ["full", "from two point three to two point two five", near(full.start, "2.3", 1) && near(last(full.loss), "2.25", 2)],
  ["full-tempt", "point oh two", near(last(big.loss), "0.02", 2) && big.hidden > 128 && big.epochs > 30],
  ["full-held", "one in ten", Math.round((10 * big.right) / big.test) === 1 && Math.abs(big.right / big.test - 0.1) < 0.02],
  ["full-turn", "It memorized every answer", big.trainRight === big.train],
  ["pairs", "The first eight match", pairs.top.length === 8 && pairs.top.every((p) => p.label === p.true)],
  ["pairs", "Take eight from the middle, and none do", pairs.mid.length === 8 && pairs.mid.every((p) => p.label !== p.true) && pairs.midFrom === Math.floor(file.kept / 2)],
  ["pairs", "this nine is labeled four", pairs.mid.some((p) => p.true === 9 && p.label === 4)],
  ["pairs-why", "Twenty-four scans had missing pixels", file.gaps === 24 && file.rows - file.kept === 24 && file.labelsLeft === file.rows],
  ["pairs-batch", "thirty of the thirty-two labels were wrong", batch.size - batch.labelsRight === 30 && batch.right === 32],
  ["pairs-fix", "ninety-six percent", Math.round((100 * fixed.right) / fixed.test) === 96],
  ["serve", "three hundred and fifty-four of them, and it gets none right", serve.test === 354 && serve.right === 0],
  ["serve-read", "about thirty-five", Math.round(serve.test / 10) === 35],
  ["serve-fix", "the answers match again", serve.fixedRight === fixed.right],
  ["say", "putting any of them back brings its failure back", back.loop.moved === 0 && back.loop.batchMoved === 0 && back.data.loss > 2.2 && back.data.right / file.test < 0.15 && back.serve.right === 0],
];
const problems = [];
for (const [id, words, ok] of says) {
  if (!beat(id).includes(words)) problems.push(`beat "${id}" no longer says "${words}"`);
  else if (!ok) problems.push(`beat "${id}" says "${words}", which the run does not back`);
}
// What script.ts's header says of a forgotten scale.
if (others.scaleOnlyRight !== 340) problems.push(`the header says a forgotten scale leaves 340 right; it left ${others.scaleOnlyRight}`);
// Every version of the script on screen was run (section 10 asserts what it does).
if (drawn.length !== 7) problems.push(`check.mjs runs 7 versions of the script; code.ts has ${drawn.length}`);
// The other seeds tell the same story.
for (const o of others.seeds) if (o.crawl < 2.2 || o.crawlAcc > 0.15 || o.batch > 0.05 || o.acc < 0.9 || o.served !== 0) problems.push(`another seed breaks the story: ${JSON.stringify(o)}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("\nok: every number said is what ran");
