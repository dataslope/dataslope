/**
 * Sends a Python run's output to the page while the program is running.
 *
 * Python calls in with every write, and the text is held here rather than on
 * the Python side because of when it has to be let go. A program that prints
 * and then computes never yields and may never write again, so nothing in
 * Python would notice that the held lines are due, and Stop kills the worker
 * along with whatever it was holding. JavaScript gets three chances to notice:
 * the next write, a timer when the event loop turns, and the interpreter's own
 * periodic interrupt check when it does not (see `pollOnInterruptCheck`).
 *
 * The cells come out exactly as `toOutputCells()` would make them from the
 * finished run, which is what the prepopulated panels are recorded with and
 * what a challenge grades; only the pieces they arrive in differ.
 */
import { toOutputCells, type BareOutputCell } from "./pythonDisplayOutputs";

export interface StreamedCell {
  cell: BareOutputCell;
  /** Position of the cell within the run's output. */
  seq: number;
  /** True when `cell.content` continues the cell already sent for `seq`. */
  append: boolean;
}

export type TextKind = "stdout" | "stderr";

/** In the long run, text goes out at most this often. */
const FLUSH_INTERVAL_MS = 60;
/**
 * How many posts may go out back to back before that limit bites. A few
 * status lines followed by one long NumPy call reach none of the three chances
 * above until the call returns, so they must not be held at all; a tight print
 * loop uses these up at once and is batched from then on.
 */
const FLUSH_BURST = 16;
/** How long half a line waits for the rest of it. `print("tick", i)` arrives
 *  as four writes, which should be one post. */
const HALF_LINE_MS = 20;
/** Text one run may show, as in the JavaScript and R playgrounds. A loop that
 *  prints without end can write a gigabyte in the seconds it takes to reach
 *  for Stop, and all of it would have to cross to the page. */
export const MAX_OUTPUT_CHARS = 2_000_000;
const TRUNCATION_NOTE = "\n… further output hidden …\n";

export interface OutputStreamOptions {
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export class PythonOutputStream {
  private nextSeq = 0;
  /** The text cell being written, or null when the next write opens one. */
  private kind: TextKind | null = null;
  private seq = 0;
  /** Whether part of the open cell has been posted. */
  private started = false;
  private held = "";
  /** Whether `held` has anything to show. Whitespace alone does not go out:
   *  it is dropped if the cell ends there. */
  private hasText = false;
  /** When the half line being held stops waiting for its end; 0 for none. */
  private halfLineUntil = 0;
  /** Characters written so far, across every text cell. */
  private written = 0;

  private credit = FLUSH_BURST;
  private creditAt: number;
  private timer: unknown = null;

  private readonly post: (message: StreamedCell) => void;
  private readonly now: () => number;
  private readonly setTimer: (fn: () => void, ms: number) => unknown;
  private readonly clearTimer: (handle: unknown) => void;

  constructor(
    post: (message: StreamedCell) => void,
    options: OutputStreamOptions = {},
  ) {
    this.post = post;
    this.now = options.now ?? (() => performance.now());
    this.setTimer = options.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
    this.clearTimer =
      options.clearTimer ??
      ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
    this.creditAt = this.now();
  }

  /** Text written to stdout or stderr. Consecutive writes to one stream are
   *  one cell, however many pieces `print()` hands over. */
  text(kind: TextKind, text: string): void {
    if (!text || this.written > MAX_OUTPUT_CHARS) return;
    this.written += text.length;
    if (this.written > MAX_OUTPUT_CHARS) {
      const room = text.length - (this.written - MAX_OUTPUT_CHARS);
      text = text.slice(0, room) + TRUNCATION_NOTE;
    }
    if (kind !== this.kind) {
      this.closeText();
      this.kind = kind;
      this.seq = this.nextSeq++;
      this.started = false;
    }
    this.held += text;
    if (!this.hasText) {
      if (!/\S/.test(text)) return;
      this.hasText = true;
    }
    if (text.includes("\n")) {
      this.flush();
    } else {
      if (this.halfLineUntil === 0) {
        this.halfLineUntil = this.now() + HALF_LINE_MS;
      }
      this.armTimer();
    }
  }

  /** A finished cell: a table, a figure, or text from outside the program. */
  push(cell: BareOutputCell): void {
    this.closeText();
    this.post({ cell, seq: this.nextSeq++, append: false });
  }

  /** The program asked for what it wrote to be shown, or finished a line.
   *  The rate limit still applies: `flush=True` in a tight loop is common. */
  flush(): void {
    this.halfLineUntil = 0;
    this.flushIfDue();
  }

  /** The program is about to block the worker for `ms`. */
  beforeSleep(ms: number): void {
    // Longer than text is ever held, so pauses this long cannot flood the page.
    if (this.hasText && ms >= FLUSH_INTERVAL_MS) this.send();
  }

  /** Send the held text if it may go now, or when it next may. Called every
   *  few dozen bytecodes, so the usual answer has to be quick. */
  flushIfDue(): void {
    if (!this.hasText) return;
    const now = this.now();
    if (now < this.halfLineUntil) {
      this.armTimer();
      return;
    }
    this.credit = Math.min(
      FLUSH_BURST,
      this.credit + (now - this.creditAt) / FLUSH_INTERVAL_MS,
    );
    this.creditAt = now;
    if (this.credit >= 1) this.send();
    else this.armTimer();
  }

  /** Everything still held goes out. The run is over. */
  end(): void {
    this.closeText();
  }

  private closeText(): void {
    if (this.hasText) this.send();
    this.stopTimer();
    this.kind = null;
    this.held = "";
  }

  /** Post the held text as `trimOutputText()` would leave it: without blank
   *  lines before the first line of output, and with trailing whitespace held
   *  back until something follows it. */
  private send(): void {
    this.stopTimer();
    this.credit = Math.max(0, this.credit - 1);
    const end = this.held.trimEnd().length;
    let start = 0;
    if (!this.started) {
      const firstChar = this.held.length - this.held.trimStart().length;
      start = this.held.lastIndexOf("\n", firstChar) + 1;
    }
    this.post({
      cell: { type: this.kind as TextKind, content: this.held.slice(start, end) },
      seq: this.seq,
      append: this.started,
    });
    this.started = true;
    this.held = this.held.slice(end);
    this.hasText = false;
    this.halfLineUntil = 0;
  }

  private armTimer(): void {
    if (this.timer !== null) return;
    const wait = Math.max(
      (1 - this.credit) * FLUSH_INTERVAL_MS,
      this.halfLineUntil > 0 ? HALF_LINE_MS : 0,
    );
    this.timer = this.setTimer(() => {
      this.timer = null;
      this.flushIfDue();
    }, wait);
  }

  private stopTimer(): void {
    if (this.timer === null) return;
    this.clearTimer(this.timer);
    this.timer = null;
  }
}

/**
 * An "interrupt buffer" that never interrupts: reading it calls `poll`.
 *
 * Handed to `pyodide.setInterruptBuffer`, whose element 0 the interpreter
 * reads every fifty or so jumps and calls. That makes it the one hook that runs
 * during a loop which never returns to the event loop. The cost is not
 * measurable on a bare `for` loop.
 */
export function pollOnInterruptCheck(poll: () => void): Uint8Array {
  return {
    get 0() {
      poll();
      return 0;
    },
    // The interpreter clears the flag after every read.
    set 0(_value: number) {},
  } as unknown as Uint8Array;
}

/** The `_pg_stream_sink` of a run: routes what Python emits into `output`. */
export function createStreamSink(
  output: PythonOutputStream,
): (kind: string, content: string) => void {
  return (kind, content) => {
    if (kind === "stdout" || kind === "stderr") output.text(kind, content);
    else if (kind === "flush") output.flush();
    else if (kind === "sleep") output.beforeSleep(Number(content) * 1000);
    else {
      for (const cell of toOutputCells([JSON.parse(content)])) output.push(cell);
    }
  };
}

/**
 * The Python half: the tee over `sys.stdout`/`sys.stderr` and the two calls
 * everything else emits through.
 *
 * `_pg_stream_sink(kind, content)` is installed per run and is null outside
 * one. `kind` is "stdout" or "stderr" with text, "cell" with the JSON of one
 * rich entry (`{type: "dataframe" | "html" | "image" | "plot", …}`), "flush",
 * or "sleep" with the seconds.
 */
export const PYTHON_OUTPUT_SETUP = `
import io
# Under its own name: a program is free to call its own variable \`json\`.
from json import dumps as _pg_json_dumps

_pg_stream_sink = None

def _pg_emit_text(kind, s):
    if s and _pg_stream_sink is not None:
        _pg_stream_sink(kind, s)

def _pg_emit_cell(entry):
    if _pg_stream_sink is not None:
        _pg_stream_sink("cell", _pg_json_dumps(entry))

# Installed over sys.stdout/sys.stderr while user code runs, so prints reach
# the page *in order* with display() tables, figures and charts, print →
# display(df) → print renders exactly in that sequence, like a notebook.
class _PgTee(io.TextIOBase):
    def __init__(self, kind):
        self._kind = kind
    def writable(self):
        return True
    def write(self, s):
        if not isinstance(s, str):
            raise TypeError(f"write() argument must be str, not {type(s).__name__}")
        _pg_emit_text(self._kind, s)
        return len(s)
    def flush(self):
        # print(".", end="", flush=True): the half line is meant to be seen.
        if _pg_stream_sink is not None:
            _pg_stream_sink("flush", "")

# With JSPI, time.sleep() gives the worker's event loop back and the timer sends
# held text. Without it the sleep blocks everything, interrupt checks included,
# so the text has to go first.
from pyodide.ffi import can_run_sync as _pg_can_run_sync
if not _pg_can_run_sync():
    import time as _pg_time
    from functools import wraps as _pg_wraps
    _pg_time_sleep = _pg_time.sleep
    @_pg_wraps(_pg_time_sleep)
    def _pg_sleep(seconds):
        if _pg_stream_sink is not None:
            _pg_stream_sink("sleep", str(seconds))
        _pg_time_sleep(seconds)
    _pg_time.sleep = _pg_sleep
`;
