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
  return out;
}
