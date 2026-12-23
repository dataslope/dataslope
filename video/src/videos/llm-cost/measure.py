"""Computes every price, bill, total and saving the Llm-4-Cost video shows.

    python3 -I src/videos/llm-cost/measure.py > src/videos/llm-cost/measurements.json

(run from video/). Nothing here is looked up: the prices are the lessons' own
example prices (labelled as examples there and on screen, no provider's), and
every bill is computed with the lessons' own code.

How. The three lessons (content/courses/how-llms-work/pricing-structure.mdx,
estimating-cost.mdx and controlling-cost.mdx) are read as they are. Every
Python <CodeBlock> is pulled out of its MDX (initCode and starterCode, the JS
template literals unescaped), keyed the way lib/blockOutputKey.ts keys it,
and run; what it prints must equal, line for line, what the site's own
Pyodide printed for that block (lib/generated/block-outputs.json), or this
script stops. The structured numbers below are then computed by calling the
functions those same blocks define (`cost`, `conversation_cost`,
`request_cost`, `monthly`, `month`), with the blocks' own scenarios, so a
number on screen is the lesson's arithmetic and never a re-implementation of
it. The two markdown tables in pricing-structure.mdx (the example rates and
the example length thresholds) are parsed from the MDX text, verbatim.

The lessons price four tiers; the video teaches with three of them, `SIZES`:
small, mid-size and large.

What it computes, part by part:

  1. The price sheet. The three sizes' example rates, checked against both the
     table and estimating-cost's PRICES; the spread from the small one's input
     to the large one's. Each size's cache rate as a fraction of its input
     rate. The lesson's 50,000-token prefix ("Why cached input is so cheap")
     at the mid-size model's input and cached rates, with `cost`. The lesson's
     own concept-check case for a length threshold (a 300,000-token prompt
     against a 200,000-token threshold, input at 2x), on the mid-size model:
     its input at the headline rate and at the rate above the line.
  2. Estimating. One support-bot request (1,200 in, 300 out) on each size,
     and per 100,000 requests. The resend: `conversation_cost` on the mid-size
     model with the block's defaults (2,000-token system prompt, 150-token
     messages, 400-token replies), per turn and in total for 1 to 40 turns,
     plain and cached; and eight separate 5-turn chats against one 40-turn
     chat (the lesson's own comparison). Thinking: `request_cost` on the
     mid-size model, 2,000 in, 400 visible, at the block's five thinking
     budgets. The month: `monthly` on the block's four workloads.
  3. Controlling. The routing block's classification workload (50,000 a day,
     600 in, 15 out) on each size with `month`, and the saving from large to
     small; the cache lever is the same 40-turn chat, cached.

Also: the sizes' names on screen ("Mid-size") are the example table's own row
names, matched to estimating-cost's price keys ("mid") by both prices; and
Fig. 3's two lines (a support question and its answer, the video's own) are
cut into tokens by tiktoken's o200k_base, the course's tokenizer.

Needs tiktoken 0.12.0 with TIKTOKEN_CACHE_DIR pointing at a cached
o200k_base.
"""

import contextlib
import io
import json
import re
import sys
from pathlib import Path

import tiktoken

ROOT = Path(__file__).resolve().parents[4]
LESSONS = ROOT / "content" / "courses" / "how-llms-work"
MANIFEST = ROOT / "lib" / "generated" / "block-outputs.json"


# ── The lessons' code blocks, run as the site runs them ─────────────────────


def fnv1a(s: str) -> str:
    """lib/blockOutputKey.ts's FNV-1a 32-bit, over UTF-16 code units."""
    h = 0x811C9DC5
    data = s.encode("utf-16-le")
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def unescape(literal: str) -> str:
    """A JS template literal's body, as the string it evaluates to."""
    return re.sub(r"\\(.)", lambda m: {"n": "\n", "t": "\t"}.get(m.group(1), m.group(1)), literal, flags=re.S)


def blocks(lesson: str):
    """Every python CodeBlock in a lesson: (initCode or None, starterCode)."""
    text = (LESSONS / f"{lesson}.mdx").read_text()
    out = []
    for m in re.finditer(r"<CodeBlock\s+adapter=\"python\"(.*?)/>\n", text, flags=re.S):
        body = m.group(1)
        init = re.search(r"initCode:\s*`((?:[^`\\]|\\.)*)`", body, flags=re.S)
        start = re.search(r"starterCode:\s*`((?:[^`\\]|\\.)*)`", body, flags=re.S)
        out.append((unescape(init.group(1)) if init else None, unescape(start.group(1))))
    return out


def run(lesson: str, index: int):
    """Run one block (initCode, then starterCode, in one namespace), check its
    printed output against the site's manifest, and return the namespace."""
    init, starter = blocks(lesson)[index]
    key = fnv1a(f"python\0{init or ''}\0{starter}")
    want = json.loads(MANIFEST.read_text())[f"content/courses/how-llms-work/{lesson}.mdx"][key]
    want_text = "\n".join(c["content"] for c in want["cells"] if c["type"] in ("stdout", "text"))
    ns: dict = {}
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        if init:
            exec(init, ns)
        exec(starter, ns)
    got = buf.getvalue()
    norm = lambda s: [ln.strip() for ln in s.strip().splitlines()]  # the manifest trims a cell's leading spaces
    if norm(got) != norm(want_text):
        sys.exit(f"{lesson} block {index} prints something other than the site's output:\n{got}\n---\n{want_text}")
    print(f"── {lesson} block {index} ({key}) matches the site's output", file=sys.stderr)
    print(got, file=sys.stderr)
    return ns


def table(lesson: str, header: str):
    """The markdown table whose header row starts with `header`, as rows of cells."""
    lines = (LESSONS / f"{lesson}.mdx").read_text().splitlines()
    start = next(i for i, ln in enumerate(lines) if ln.startswith(f"| {header}"))
    rows = []
    for ln in lines[start + 2 :]:
        if not ln.startswith("|"):
            break
        rows.append([c.strip() for c in ln.strip("|").split("|")])
    return rows


def dollars(cell: str) -> float:
    return float(cell.replace("$", "").replace(",", ""))


def r(x: float, digits: int = 6) -> float:
    return round(x, digits)


# ── 1. The price sheet ──────────────────────────────────────────────────────

SIZES = ["small", "mid", "large"]

sheet_rows = {
    m: {"in": dollars(i), "out": dollars(o), "ratio": r(dollars(o) / dollars(i), 4)}
    for m, i, o, _ratio in table("pricing-structure", "Tier | Input")
}
assert all(abs(row["ratio"] - 5) < 1e-9 for row in sheet_rows.values())

thresholds = [
    {"threshold": int(t.split()[0].replace(",", "")), "inMult": float(i.rstrip("x")), "outMult": float(o.rstrip("x"))}
    for t, i, o in table("pricing-structure", "Example threshold")
]

five = table("pricing-structure", "Number")
sheet = [{"name": n.strip("*"), "what": w, "relation": rel.replace("**", "")} for n, w, rel in five]

ps0 = run("pricing-structure", 0)

# estimating-cost block 0: one request, and the prices.
ec0 = run("estimating-cost", 0)
PRICES, cost = ec0["PRICES"], ec0["cost"]
cache_fraction = {m: r(PRICES[m]["cached"] / PRICES[m]["in"], 6) for m in SIZES}
# What the narration says of the three: twice the mid-size price, and a twentieth.
assert PRICES["large"]["in"] == 2 * PRICES["mid"]["in"] and PRICES["large"]["out"] == 2 * PRICES["mid"]["out"]
assert abs(PRICES["small"]["in"] - PRICES["mid"]["in"] / 20) < 1e-12 and abs(PRICES["small"]["out"] - PRICES["mid"]["out"] / 20) < 1e-12

# The sizes' names, from the example table's rows, matched by both prices.
names = {}
for key in SIZES:
    names[key] = next(m for m, row in sheet_rows.items() if (row["in"], row["out"]) == (PRICES[key]["in"], PRICES[key]["out"])).removesuffix(" model")

PREFIX = 50_000  # "If you send the same 50,000-token prefix on every turn"
prefix = {
    "tokens": PREFIX,
    "full": r(cost("mid", input_tokens=PREFIX)),
    "cached": r(cost("mid", cached_tokens=PREFIX)),
}

# The concept check's oversized prompt: 300,000 tokens to a model with the
# common 200,000-token threshold, priced on the mid-size model.
BIG = 300_000
assert f"a {BIG:,}-token prompt to a model whose price list has a 200,000-token threshold" in (
    LESSONS / "pricing-structure.mdx"
).read_text().replace("\n", " ")
common = next(t for t in thresholds if t["threshold"] == 200_000)
oversized = {
    "model": "mid",
    "tokens": BIG,
    "threshold": common["threshold"],
    "inMult": common["inMult"],
    "headline": r(BIG / 1e6 * PRICES["mid"]["in"]),
    "above": r(BIG / 1e6 * PRICES["mid"]["in"] * common["inMult"]),
}

# ── 2. Estimating ───────────────────────────────────────────────────────────

REQ_IN, REQ_OUT, VOLUME = 1200, 300, 100_000
request = [
    {"model": m, "per": r(cost(m, input_tokens=REQ_IN, output_tokens=REQ_OUT), 8),
     "perVolume": r(cost(m, input_tokens=REQ_IN, output_tokens=REQ_OUT) * VOLUME, 4)}
    for m in SIZES
]

ec1 = run("estimating-cost", 1)
conversation_cost = ec1["conversation_cost"]
SYSTEM, USER, REPLY = 2000, 150, 400  # the function's defaults
TURNS = 40
per_turn = []
history = SYSTEM
for t in range(1, TURNS + 1):
    history += USER
    per_turn.append({"turn": t, "input": history, "resent": history - USER, "new": USER})
    history += REPLY
conversation = {
    "model": "mid",
    "system": SYSTEM,
    "user": USER,
    "reply": REPLY,
    "perTurn": per_turn,
    "totals": [
        {"turns": t, "plain": r(conversation_cost("mid", t)), "cached": r(conversation_cost("mid", t, cached=True))}
        for t in range(1, TURNS + 1)
    ],
}
for row in conversation["totals"]:
    row["saved"] = r(1 - row["cached"] / row["plain"], 4)
forty = conversation["totals"][39]
conversation["eightFives"] = r(8 * conversation_cost("mid", 5))
conversation["twentyOverTen"] = r(conversation["totals"][19]["plain"] / conversation["totals"][9]["plain"], 4)
conversation["fortyOverTwenty"] = r(forty["plain"] / conversation["totals"][19]["plain"], 4)

ec2 = run("estimating-cost", 2)
request_cost = ec2["request_cost"]
IN, VISIBLE = ec2["IN"], ec2["VISIBLE"]
base = request_cost("mid", IN, VISIBLE, 0)
thinking = {
    "model": "mid",
    "in": IN,
    "visible": VISIBLE,
    "rows": [
        {"thinking": k, "cost": r(request_cost("mid", IN, VISIBLE, k), 8), "times": r(request_cost("mid", IN, VISIBLE, k) / base, 4)}
        for k in [0, 500, 2000, 8000, 20000]
    ],
}

ec3 = run("estimating-cost", 3)
rows, total = ec3["monthly"](ec3["workloads"])
month = {
    "workloads": [
        {"name": name, "model": model, "in": ec3["workloads"][name]["in"], "out": ec3["workloads"][name]["out"],
         "perDay": ec3["workloads"][name]["per_day"], "per": r(per, 8), "month": r(m, 4)}
        for name, model, per, m in rows
    ],
    "total": r(total, 4),
}
month["dominant"] = max(month["workloads"], key=lambda w: w["month"])["name"]
month["dearestModel"] = max(month["workloads"], key=lambda w: PRICES[w["model"]]["in"])["name"]

# ── 3. Controlling ──────────────────────────────────────────────────────────

cc0 = run("controlling-cost", 0)
route_month = cc0["month"]
CL_IN, CL_OUT, CL_DAY = 600, 15, 50_000
route = {
    "in": CL_IN,
    "out": CL_OUT,
    "perDay": CL_DAY,
    "tiers": [{"model": m, "month": r(route_month(m, CL_IN, CL_OUT, CL_DAY), 4)} for m in SIZES],
    "saving": r(cc0["everything_on_large"] - cc0["routed"], 4),
}
run("controlling-cost", 1)

# ── Fig. 3's tokens ─────────────────────────────────────────────────────────

enc = tiktoken.get_encoding("o200k_base")
LINES = {"prompt": "Where is my order? It was due on Monday.", "answer": "It shipped today and arrives Thursday."}
tokens = {k: [{"id": i, "piece": enc.decode([i])} for i in enc.encode(v)] for k, v in LINES.items()}
for k, v in LINES.items():
    assert "".join(t["piece"] for t in tokens[k]) == v

cache_lever = {"turns": TURNS, "plain": forty["plain"], "cached": forty["cached"], "saved": forty["saved"]}

out = {
    "spread": r(PRICES["large"]["in"] / PRICES["small"]["in"], 4),
    "sheet": sheet,
    "prices": {m: PRICES[m] for m in SIZES},
    "cacheFraction": cache_fraction,
    "prefix": prefix,
    "oversized": oversized,
    "request": {"in": REQ_IN, "out": REQ_OUT, "volume": VOLUME, "tiers": request},
    "conversation": conversation,
    "thinking": thinking,
    "month": month,
    "route": route,
    "cacheLever": cache_lever,
    "outputWorth": min(r(PRICES[m]["out"] / PRICES[m]["in"], 4) for m in SIZES),
    "names": names,
    "tokens": tokens,
}
json.dump(out, sys.stdout, indent=1)
sys.stdout.write("\n")
