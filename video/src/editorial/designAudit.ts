import { arrowEnds } from "../components/arrow";

/**
 * Measures the design of the page as drawn, for `npm run check:design`
 * (input props `audit: "design"`). Everything it reports is settled: fully
 * opaque, and not one of the dimmed things a scene has moved on from.
 *
 * - `[arrow]` Where an arrow starts and ends. From its tip, going on in the
 *   direction it points, how far is the first thing it could be pointing at?
 *   From its start, going back the other way, how far is the thing it leaves?
 *   And does its line run through any words on the way?
 * - `[type]` The size of every run of text, in pixels on the 1080p page,
 *   whatever transforms it sits under.
 * - `[type]` also gives its contrast with the fill behind it, and says `tint`
 *   where colored text sits on a colored tint that is not a badge's own.
 * - `[close]` How near the ink of the words comes to a straight line drawn by
 *   them: a `tick` its number belongs to, a line that ends at a label (`end`),
 *   a `rule` over or under the words, an `axis` under them, a line standing at
 *   their `side`, or the edge of a `box` they stand outside of.
 */
type Box = { l: number; t: number; r: number; b: number; el: Element; name: string; text: boolean; fill: string | null };
type P = readonly [number, number];

/** How far along its direction an end is looked for, and how far to each side. */
const REACH = 160;
const SIDE = 10;

let ctx: CanvasRenderingContext2D | null = null;
const rgbaOf = new Map<string, readonly [number, number, number, number]>();
/** Any CSS color (color-mix() computes to `color(srgb …)`) as RGBA. */
function rgba(color: string) {
  const known = rgbaOf.get(color);
  if (known) return known;
  if (!ctx) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    ctx = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!ctx) throw new Error("no canvas");
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "rgba(0,0,0,0)";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  const out = [r, g, b, a / 255] as const;
  rgbaOf.set(color, out);
  return out;
}

type RGB = readonly [number, number, number];
const over = (top: readonly [number, number, number, number], under: RGB): RGB => [
  top[0] * top[3] + under[0] * (1 - top[3]),
  top[1] * top[3] + under[1] * (1 - top[3]),
  top[2] * top[3] + under[2] * (1 - top[3]),
];
const chroma = (c: RGB) => Math.max(...c) - Math.min(...c);
const luminance = (c: RGB) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: RGB, b: RGB) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const SHAPES = new Set(["rect", "circle", "ellipse", "polygon", "path", "line", "polyline"]);

function collect() {
  const alphas = new Map<Element, number>();
  const alpha = (el: Element): number => {
    const known = alphas.get(el);
    if (known !== undefined) return known;
    const st = getComputedStyle(el);
    const a = st.display === "none" || st.visibility === "hidden" ? 0 : Number(st.opacity) * (el.parentElement ? alpha(el.parentElement) : 1);
    alphas.set(el, a);
    return a;
  };
  const boxes: Box[] = [];
  const page = document.body.getBoundingClientRect();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      const el = node.parentElement;
      const text = node.textContent ?? "";
      const first = text.search(/\S/);
      if (first < 0 || !el || alpha(el) < 0.9 || /^(style|script|title)$/i.test(el.tagName)) continue;
      const range = document.createRange();
      range.setStart(node, first);
      range.setEnd(node, text.trimEnd().length);
      for (const r of range.getClientRects()) {
        if (r.width < 1 || r.height < 1) continue;
        // The ink, not the line box: capitals and x-height fill the middle.
        const cut = r.height * 0.2;
        boxes.push({ l: r.left, t: r.top + cut, r: r.right, b: r.bottom - cut * 0.9, el, name: `"${text.trim().slice(0, 40)}"`, text: true, fill: null });
      }
      continue;
    }
    const el = node as Element;
    const tag = el.tagName.toLowerCase();
    if (tag === "svg" || tag === "g" || alpha(el) < 0.5) continue;
    const svg = SHAPES.has(tag);
    const st = getComputedStyle(el);
    let fill: string | null = null;
    let edge = false;
    if (tag === "img" || tag === "image") edge = true;
    else if (svg) {
      if (arrowEnds.has(el.getAttribute("d") ?? "")) continue;
      if (st.fill !== "none" && rgba(st.fill)[3] * Number(st.fillOpacity) > 0.02) fill = st.fill;
      edge = st.stroke !== "none";
      if (!fill && !edge) continue;
      // An open line is something an arrow can cross, not something it meets.
      if (!fill && (tag === "path" || tag === "line" || tag === "polyline")) continue;
    } else {
      if (rgba(st.backgroundColor)[3] > 0.02) fill = st.backgroundColor;
      edge = (["Top", "Right", "Bottom", "Left"] as const).some((s) => parseFloat(st[`border${s}Width`]) > 0 && rgba(st[`border${s}Color`])[3] > 0.1);
      if (!fill && !edge) continue;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3 || (r.width > page.width * 0.9 && r.height > page.height * 0.8)) continue;
    boxes.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, el, name: `<${tag}>`, text: false, fill });
  }
  return { boxes, alpha, scale: page.width / 1920 };
}

const inside = (b: Box, [x, y]: P, pad = 0) => x > b.l - pad && x < b.r + pad && y > b.t - pad && y < b.b + pad;

/** The first box met going from `from` along the unit vector `dir`. An end
 *  already inside one reports how deep, as a negative distance. */
function meets(boxes: Box[], from: P, dir: P, other: P) {
  let best: { d: number; name: string; text: boolean } | null = null;
  for (const b of boxes) {
    // A panel both ends sit in is what the arrow is drawn on.
    if (inside(b, from) && inside(b, other)) continue;
    if (inside(b, from)) {
      const depth = Math.min(from[0] - b.l, b.r - from[0], from[1] - b.t, b.b - from[1]);
      if (depth > 1.5 && (!best || -depth < best.d)) best = { d: -depth, name: b.name, text: b.text };
      continue;
    }
    for (let d = 0; d <= REACH; d += 1) {
      const p: P = [from[0] + dir[0] * d, from[1] + dir[1] * d];
      if (inside(b, p) || (d > 1 && inside(b, [p[0] - dir[1] * SIDE, p[1] + dir[0] * SIDE])) || (d > 1 && inside(b, [p[0] + dir[1] * SIDE, p[1] - dir[0] * SIDE]))) {
        if (!best || d < best.d) best = { d, name: b.name, text: b.text };
        break;
      }
    }
  }
  return best;
}

const inks = new Map<string, readonly [number, number]>();
/** Where the ink of `text` starts and ends in its content box, as fractions of
 *  that box: digits have nothing under the line, a "g" does. */
function inkOf(el: Element, text: string) {
  const st = getComputedStyle(el);
  const font = `${st.fontStyle} ${st.fontWeight} ${parseFloat(st.fontSize)}px ${st.fontFamily}`;
  const key = `${font}|${text}`;
  const known = inks.get(key);
  if (known) return known;
  rgba("black"); // makes the canvas
  if (!ctx) throw new Error("no canvas");
  ctx.font = font;
  const m = ctx.measureText(text);
  const all = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  const out = [(m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / all, (m.fontBoundingBoxAscent + m.actualBoundingBoxDescent) / all] as const;
  inks.set(key, out);
  return out;
}

/** The furthest gap worth writing down, and a tick's longest length. */
const CLOSE = 24;
const TICK = 16;
/** `of`: the box a border belongs to. */
type Rect = { l: number; t: number; r: number; b: number; of?: Element };

/** Every settled run of words that has a straight line within CLOSE of it. */
function closeReports(alpha: (el: Element) => number, scale: number): string[] {
  const page = document.body.getBoundingClientRect();
  const lines: Rect[] = [];
  const shapes: Rect[] = [];
  const thin = 4.5 * scale;
  for (const el of document.querySelectorAll("line, path, polyline, rect, div, span, td, th")) {
    if (alpha(el) < 0.5) continue;
    const st = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width > page.width * 0.9 && r.height > page.height * 0.8) continue;
    const svg = el instanceof SVGElement;
    if (svg) {
      const drawn = (st.stroke !== "none" && rgba(st.stroke)[3] > 0.1) || (st.fill !== "none" && rgba(st.fill)[3] > 0.1 && el.tagName !== "line");
      if (!drawn || (r.width < 1 && r.height < 1)) continue;
      // The box of a line leaves out the width it is drawn with.
      const half = st.stroke === "none" ? 0 : (parseFloat(st.strokeWidth) * scale) / 2;
      const [dx, dy] = [r.width < half ? half : 0, r.height < half ? half : 0];
      if (Math.min(r.width, r.height) <= thin) lines.push({ l: r.left - dx, t: r.top - dy, r: r.right + dx, b: r.bottom + dy });
      else if (el.tagName === "rect") shapes.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
      continue;
    }
    if (r.width < 1 || r.height < 1) continue;
    if (Math.min(r.width, r.height) <= thin) {
      if (rgba(st.backgroundColor)[3] > 0.1 && !el.textContent) lines.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
      continue;
    }
    const w = (["Top", "Right", "Bottom", "Left"] as const).map((s) => (rgba(st[`border${s}Color`])[3] > 0.1 ? parseFloat(st[`border${s}Width`]) * scale : 0));
    if (w[0]) lines.push({ l: r.left, r: r.right, t: r.top, b: r.top + w[0], of: el });
    if (w[1]) lines.push({ l: r.right - w[1], r: r.right, t: r.top, b: r.bottom, of: el });
    if (w[2]) lines.push({ l: r.left, r: r.right, t: r.bottom - w[2], b: r.bottom, of: el });
    if (w[3]) lines.push({ l: r.left, r: r.left + w[3], t: r.top, b: r.bottom, of: el });
  }

  // A line with ticks on it is an axis, and its numbers have those to keep off.
  const ticks = lines.filter((s) => s.b - s.t > s.r - s.l && s.b - s.t <= TICK * scale);
  const on = (s: Rect) => ticks.filter((k) => k.l > s.l - 4 * scale && k.r < s.r + 4 * scale && k.t < s.b + 3 * scale && k.b > s.t - 3 * scale);
  const axes = new Set(lines.filter((s) => s.r - s.l > 100 * scale && s.b - s.t <= thin && on(s).length > 1));

  const out = new Set<string>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    const text = (node.textContent ?? "").trim();
    // A fraction's bar and a radical's roof belong where math sets them.
    if (!text || !el || /^(style|script|title)$/i.test(el.tagName) || el.closest(".katex, [data-math]") || alpha(el) < 0.9) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const [from, to] = inkOf(el, text);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const w: Rect = { l: r.left, r: r.right, t: r.top + r.height * from, b: r.top + r.height * to };
      const best = new Map<string, readonly [number, number]>();
      const note = (kind: string, d: number, s: Rect) => {
        const v = Math.round(d / scale);
        if (v >= 0 && v < CLOSE && v < (best.get(kind)?.[0] ?? Infinity)) best.set(kind, [v, Math.round(Math.max(s.r - s.l, s.b - s.t) / scale)]);
      };
      const across = (s: Rect) => Math.min(w.r, s.r) - Math.max(w.l, s.l);
      const down = (s: Rect) => Math.min(w.b, s.b) - Math.max(w.t, s.t);
      const apartY = (s: Rect) => Math.max(s.t - w.b, w.t - s.b);
      const apartX = (s: Rect) => Math.max(s.l - w.r, w.l - s.r);
      for (const s of lines) {
        // Words inside a badge or a cell keep that box's own padding.
        if (s.of?.contains(el)) continue;
        const [sw, sh] = [s.r - s.l, s.b - s.t];
        if (sh > sw) {
          // Standing: it ends over or under the words, or runs beside them.
          if (across(s) > 0) note(sh <= TICK * scale ? "tick" : "end", apartY(s), s);
          else if (down(s) >= 0.5 * (w.b - w.t)) note("side", apartX(s), s);
        } else if (across(s) >= Math.min(0.5 * (w.r - w.l), 40 * scale)) note(axes.has(s) && s.t >= w.b ? "axis" : "rule", apartY(s), s);
        else if (sw <= TICK * scale && down(s) > 0) note("tick", apartX(s), s);
      }
      for (const s of shapes) {
        if (across(s) >= Math.min(0.5 * (w.r - w.l), 0.5 * (s.r - s.l))) note("box", apartY(s), s);
        else if (down(s) >= Math.min(0.5 * (w.b - w.t), 0.5 * (s.b - s.t))) note("box", apartX(s), s);
      }
      for (const [kind, [d, long]] of best) out.add(`[close] ${kind} ${d}/${long} ${corner(w, scale)} "${text.slice(0, 40)}"`);
    }
  }
  return [...out];
}
const corner = (w: Rect, scale: number) => `${Math.round(w.l / scale)},${Math.round(w.t / scale)}`;

export function designReports(): string[] {
  const { boxes, alpha, scale } = collect();
  const out: string[] = [];
  const px = (v: number) => Math.round(v / scale);

  for (const el of document.querySelectorAll<SVGPathElement>("path")) {
    const line = arrowEnds.get(el.getAttribute("d") ?? "");
    const m = line && el.getScreenCTM();
    if (!line || !m || alpha(el) < 0.9) continue;
    const at = ([x, y]: P): P => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    const pts = line.map(at);
    const [start, tip] = [pts[0], pts[pts.length - 1]];
    const unit = (a: P, b: P): P => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const near = (from: P, i: number, step: 1 | -1) => {
      while (pts[i + step] && Math.hypot(pts[i][0] - from[0], pts[i][1] - from[1]) < 12 * scale) i += step;
      return pts[i];
    };
    const end = meets(boxes, tip, unit(near(tip, pts.length - 1, -1), tip), start);
    const begin = meets(boxes, start, unit(near(start, 0, 1), start), tip);
    const crossed = new Set<string>();
    for (const b of boxes) {
      if (!b.text) continue;
      const hits = pts.filter((p) => inside(b, p)).length;
      const len = pts.length;
      // A sparse line (a straight one is two points) is walked in between.
      let through = hits > 0;
      for (let i = 1; !through && i < len; i++) {
        const [a, c] = [pts[i - 1], pts[i]];
        const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 4);
        for (let k = 1; k < n && !through; k++) through = inside(b, [a[0] + ((c[0] - a[0]) * k) / n, a[1] + ((c[1] - a[1]) * k) / n]);
      }
      if (through) crossed.add(b.name);
    }
    const say = (e: typeof end) => (e ? `${px(e.d)} ${e.name}` : "none");
    out.push(`[arrow] ${px(start[0])},${px(start[1])} to ${px(tip[0])},${px(tip[1])} | start ${say(begin)} | tip ${say(end)} | over ${[...crossed].join(" ") || "-"}`);
  }

  const seen = new Set<string>();
  boxes.forEach((b, i) => {
    if (!b.text) return;
    const st = getComputedStyle(b.el);
    const svg = b.el instanceof SVGElement;
    // The drawn size: a scaled group sets its text smaller than it says.
    const html = b.el as HTMLElement;
    const k = svg ? Math.abs((b.el as SVGGraphicsElement).getScreenCTM?.()?.d ?? scale) : html.offsetHeight ? html.getBoundingClientRect().height / html.offsetHeight : scale;
    const size = Math.round((parseFloat(st.fontSize) * k) / scale);
    const ink = rgba(svg ? st.fill : st.color);
    let under: RGB = [255, 255, 255];
    const mid: P = [(b.l + b.r) / 2, (b.t + b.b) / 2];
    for (let j = 0; j < i; j++) {
      const f = boxes[j].fill;
      if (f && inside(boxes[j], mid)) under = over(rgba(f), under);
    }
    const c = ratio(over(ink, under), under);
    const family = /mono/i.test(st.fontFamily) ? "mono" : /inter/i.test(st.fontFamily) ? "sans" : "serif";
    const tint = luminance(under) > 0.5 && chroma(under) > 24 && chroma(over(ink, under)) > 90 && !st.getPropertyValue("--ed-badge");
    const key = `[type] ${size} ${family} ${c.toFixed(1)} ${tint ? "tint " : ""}${b.name}`;
    if (!seen.has(key)) out.push(key);
    seen.add(key);
  });
  out.push(...closeReports(alpha, scale));
  return out;
}
