/**
 * A Python run's output reaches the page while the program is still running,
 * and adds up to the same cells it would have made at the end.
 */
import { loadPyodide, type PyodideInterface } from "pyodide";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { appendOutputCell } from "../app/_components/outputCells";
import { toOutputCells } from "../app/_components/runtime/pythonDisplayOutputs";
import {
  createStreamSink,
  MAX_OUTPUT_CHARS,
  pollOnInterruptCheck,
  PYTHON_OUTPUT_SETUP,
  PythonOutputStream,
  type StreamedCell,
} from "../app/_components/runtime/pythonOutputStream";
import type { OutputCell } from "../app/_components/types";

/** What a lesson block ends up showing for these posts. */
function shown(posts: StreamedCell[]): Array<{ type: string; content: string }> {
  let cells: OutputCell[] = [];
  let id = 0;
  for (const { cell, seq, append } of posts) {
    cells = appendOutputCell(cells, cell, {
      seq,
      append,
      elapsed: "",
      nextId: () => ++id,
    });
  }
  return cells.map(({ type, content }) => ({ type, content }));
}

const text = (posts: StreamedCell[]) =>
  posts.map((p) => p.cell.content).join("");

describe("PythonOutputStream", () => {
  let posts: StreamedCell[];
  let out: PythonOutputStream;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    posts = [];
    out = new PythonOutputStream((post) => posts.push(post));
    return () => vi.useRealTimers();
  });

  /** `print(...)`: one write per argument and separator, then the newline. */
  const print = (...parts: string[]) => {
    parts.forEach((part, i) => {
      if (i > 0) out.text("stdout", " ");
      out.text("stdout", part);
    });
    out.text("stdout", "\n");
  };

  it("sends a line as soon as it is complete, in one piece", () => {
    print("tick", "0");
    expect(posts).toEqual([
      { cell: { type: "stdout", content: "tick 0" }, seq: 0, append: false },
    ]);
    vi.advanceTimersByTime(1000);
    print("tick", "1");
    expect(posts.at(-1)).toEqual({
      cell: { type: "stdout", content: "\ntick 1" },
      seq: 0,
      append: true,
    });
  });

  it("sends the first few lines at once, with nothing left to wait for", () => {
    // "Loading" and "Computing" before one long call into C: no later write,
    // no event loop and no interrupt check to send them on.
    print("Loading");
    print("Computing");
    expect(text(posts)).toBe("Loading\nComputing");
  });

  it("batches a tight print loop, however long it runs", () => {
    for (let i = 0; i < 100_000; i++) {
      print(String(i));
      if (i % 100 === 0) vi.advanceTimersByTime(1);
    }
    out.end();
    // A second of printing.
    expect(posts.length).toBeLessThan(40);
    expect(shown(posts)[0].content.split("\n")).toHaveLength(100_000);
  });

  it("sends held lines when the event loop turns", () => {
    for (let i = 0; i < 50; i++) print(String(i));
    expect(text(posts).split("\n").length).toBeLessThan(50);
    vi.advanceTimersByTime(60);
    expect(text(posts).split("\n")).toHaveLength(50);
  });

  it("sends held lines when it does not, from the interrupt check", () => {
    const buffer = pollOnInterruptCheck(() => out.flushIfDue());
    for (let i = 0; i < 50; i++) print(String(i));
    const now = vi.spyOn(performance, "now");
    now.mockReturnValue(performance.now() + 200);
    expect(buffer[0]).toBe(0);
    expect(text(posts).split("\n")).toHaveLength(50);
    now.mockRestore();
  });

  it("shows half a line when the rest is not coming", () => {
    out.text("stdout", "working");
    expect(posts).toEqual([]);
    vi.advanceTimersByTime(20);
    expect(text(posts)).toBe("working");
    // flush=True does not wait at all.
    out.text("stdout", ".");
    out.flush();
    expect(text(posts)).toBe("working.");
  });

  it("sends everything before a sleep long enough to notice", () => {
    for (let i = 0; i < 50; i++) print(String(i));
    out.beforeSleep(1);
    expect(text(posts).split("\n").length).toBeLessThan(50);
    out.beforeSleep(1000);
    expect(text(posts).split("\n")).toHaveLength(50);
  });

  it("keeps stdout, stderr and rich cells in the order they were made", () => {
    print("a");
    out.text("stderr", "oops\n");
    print("b");
    out.push({ type: "html", content: "<table></table>" });
    print("c");
    out.end();
    expect(shown(posts)).toEqual([
      { type: "stdout", content: "a" },
      { type: "stderr", content: "oops" },
      { type: "stdout", content: "b" },
      { type: "html", content: "<table></table>" },
      { type: "stdout", content: "c" },
    ]);
  });

  it("makes no cell out of whitespace", () => {
    print("");
    print("  ");
    out.push({ type: "html", content: "<table></table>" });
    print("");
    out.end();
    expect(shown(posts)).toEqual([
      { type: "html", content: "<table></table>" },
    ]);
  });

  it("stops at a limit, and says so", () => {
    const line = "x".repeat(1000);
    for (let i = 0; i < 5000; i++) print(line);
    out.text("stderr", "too late\n");
    out.end();
    const cells = shown(posts);
    expect(cells).toHaveLength(1);
    expect(cells[0].content.length).toBeLessThan(MAX_OUTPUT_CHARS + 100);
    expect(cells[0].content.endsWith("… further output hidden …")).toBe(true);
  });

  it("adds up to the cells the recorded panels are made from", () => {
    // Every way of cutting the same text into writes, with every way the
    // clock can fall between them, has to come out as `toOutputCells` does.
    const samples = [
      "\n\n  indented first\nsecond  \n\n",
      "   \n\t\n",
      "a\n\n\nb\n \n",
      " lone",
      "\r\nwindows\r\n",
      "x\u2028y\n\u00a0\n",
    ];
    let seed = 7;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (const sample of samples) {
      for (let round = 0; round < 200; round++) {
        posts = [];
        out = new PythonOutputStream((post) => posts.push(post));
        for (let at = 0; at < sample.length; ) {
          const size = 1 + Math.floor(random() * 5);
          out.text("stdout", sample.slice(at, at + size));
          at += size;
          if (random() < 0.4) vi.advanceTimersByTime(random() * 200);
          if (random() < 0.2) out.flush();
        }
        out.end();
        const recorded = toOutputCells([{ type: "stdout", text: sample }]);
        expect(shown(posts)).toEqual(recorded);
      }
    }
  });
});

describe("the Python half, in Pyodide", () => {
  let py: PyodideInterface;
  let current: PythonOutputStream | null = null;

  beforeAll(async () => {
    py = await loadPyodide();
    py.setInterruptBuffer(pollOnInterruptCheck(() => current?.flushIfDue()));
    py.runPython(`import sys\n${PYTHON_OUTPUT_SETUP}`);
  }, 120_000);

  /** Run as the worker does; `onPost` sees each post as it is made. */
  function run(code: string, onPost?: (post: StreamedCell) => void) {
    const posts: StreamedCell[] = [];
    const output = new PythonOutputStream((post) => {
      posts.push(post);
      onPost?.(post);
    });
    current = output;
    py.globals.set("_pg_stream_sink", createStreamSink(output));
    try {
      py.runPython(
        `import sys\n_old = sys.stdout, sys.stderr\n` +
          `sys.stdout, sys.stderr = _PgTee("stdout"), _PgTee("stderr")\n` +
          `try:\n    exec(${JSON.stringify(code)}, globals())\n` +
          `finally:\n    sys.stdout, sys.stderr = _old\n`,
      );
    } finally {
      output.end();
      current = null;
      py.runPython("_pg_stream_sink = None");
    }
    return posts;
  }

  it("shows lines while a loop that never prints again is running", () => {
    // More lines than go out at once, so the last ones are held. Nothing
    // writes, sleeps or yields after them, and Stop would lose them.
    const seen: string[] = [];
    py.globals.set("shown_so_far", () => seen.join("").split("\n").length);
    const posts = run(
      `
import time
for i in range(100):
    print("line", i)
before = shown_so_far()
end = time.time() + 1
while time.time() < end:
    pass
during = shown_so_far()
`,
      (post) => seen.push(post.cell.content),
    );
    expect(py.globals.get("before")).toBeLessThan(100);
    expect(py.globals.get("during")).toBe(100);
    expect(shown(posts)[0].content.split("\n")).toHaveLength(100);
  });

  it("keeps the output of a program that raises, in order", () => {
    const posts: StreamedCell[] = [];
    expect(() =>
      run(
        `print("one")\nprint("two", file=sys.stderr)\nprint("three")\nraise ValueError("boom")`,
        (post) => posts.push(post),
      ),
    ).toThrow("ValueError: boom");
    expect(shown(posts)).toEqual([
      { type: "stdout", content: "one" },
      { type: "stderr", content: "two" },
      { type: "stdout", content: "three" },
    ]);
  });

  it("sends a rich cell in place, whatever the program calls its variables", () => {
    const posts = run(
      `json = {}\nprint("a")\n_pg_emit_cell({"type": "html", "html": "<b>x</b>"})\nprint("b")`,
    );
    expect(shown(posts).map((c) => c.type)).toEqual(["stdout", "html", "stdout"]);
    py.runPython("del json");
  });

  it("refuses to write anything but text, and goes on working", () => {
    const posts = run(
      `try:\n    sys.stdout.write(5)\nexcept TypeError as e:\n    print(e)`,
    );
    expect(shown(posts)).toEqual([
      { type: "stdout", content: "write() argument must be str, not int" },
    ]);
  });

  it("sends what is held before a sleep that blocks the worker", () => {
    // Node has no JSPI by default, so this is what Firefox and Safari do.
    if (py.runPython("_pg_can_run_sync()")) return;
    const seen: string[] = [];
    py.globals.set("shown_so_far", () => seen.join("").split("\n").length);
    run(
      `
import time
real, counts = _pg_time_sleep, []
_pg_time_sleep = lambda s: counts.append(shown_so_far())
for i in range(50):
    print(i)
time.sleep(1)
_pg_time_sleep = real
at_sleep = counts[0]
`,
      (post) => seen.push(post.cell.content),
    );
    expect(py.globals.get("at_sleep")).toBe(50);
  });
});
