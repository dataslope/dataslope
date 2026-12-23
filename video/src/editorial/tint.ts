import type React from "react";
import { ease } from "../components/motion";
import { ds } from "../theme/brand";
import { ACCENT, ACCENT_INK, BAR, INK } from "./style";

/**
 * The band on what is right: the line that works, and the cells it produces,
 * which share it so a viewer can match one to the other. Black text on it in
 * code and in a sentence; a table cell under it turns green (cellInk()).
 * The brand green made brighter first: a plain tint of it uses a third of the
 * color a screen can show at this lightness, and looks gray beside the red and
 * blue ones, which use all of it.
 */
export const RIGHT_BAND = `color-mix(in srgb, oklch(from ${ds("green", 500)} 0.83 0.22 h) 30%, transparent)`;
/**
 * The band on what is wrong. Black text on it in code and in a sentence; a
 * table cell under it turns brand red (cellInk()), the owner's pick.
 */
export const WRONG_BAND = `color-mix(in srgb, ${ACCENT} 16%, transparent)`;
/** The band on a key, and on the key it points at. Black text on it. */
export const KEY_BAND = `color-mix(in srgb, ${BAR} 13%, transparent)`;

/** A band behind words: when it comes in, and when it goes. */
export type Tint = { at: number; out?: number };

/** How far in the strongest of these bands is, 0 to 1. */
export const tinted = (frame: number, bands: readonly Tint[], dur = 12): number =>
  Math.max(0, ...bands.map((b) => ease(frame, b.at, dur) * (b.out === undefined ? 1 : 1 - ease(frame, b.out, 10))));

/**
 * The ink of text a band covers: black, whatever color it has on the page.
 * The band already says "look here", and a hue on a tint of any hue reads at
 * 2.4 to 2.9:1. `p` is how far in the band is (tinted()), so the text turns
 * with it. A badge (ui.tsx) keeps its hue: its tint is part of the word.
 */
export const onTint = (color: string, p: number): string => inkOver(color, p, INK);

const inkOver = (color: string, p: number, ink: string): string =>
  p <= 0 ? color : p >= 1 ? ink : `color-mix(in srgb, ${ink} ${Math.round(p * 100)}%, ${color})`;

/** A right cell's text: a step under the page's green ink, which reads at only
 *  2.7:1 on RIGHT_BAND. This one is 3.9:1, and still plainly green. */
const RIGHT_INK = ds("green", 700);

const CELL_INK: Record<string, string> = { [WRONG_BAND]: ACCENT_INK, [RIGHT_BAND]: RIGHT_INK };

/** A band on one table cell. */
export type CellBand = Tint & { color?: string };

/**
 * The ink of a table cell under its own bands and its row's (`row`, 0 to 1):
 * red under WRONG_BAND, green under RIGHT_BAND, black under any other (the
 * owner's picks, 2026-12-23). In cue order, so a later
 * band's ink takes over from an earlier one's, and gives way as it goes. A
 * whole row washed in either keeps black text: it is several values to read.
 */
export const cellInk = (frame: number, color: string, bands: readonly CellBand[], row = 0): string =>
  [...bands]
    .sort((a, b) => a.at - b.at)
    .reduce((ink, band) => inkOver(ink, tinted(frame, [band]), CELL_INK[band.color ?? ""] ?? INK), onTint(color, row));

/**
 * How much of a cell's `k`th band still shows under the ones cued after it:
 * a later band takes the earlier one's place, because two of them blended
 * make a hue that means neither (red over yellow reads as orange).
 */
export const underLater = (frame: number, bands: readonly CellBand[], k: number): number =>
  1 - tinted(frame, bands.filter((b) => b.at > bands[k].at));

/** A cell in its band's own hue is drawn that way on purpose: this keeps it
 *  out of the design audit's list of colored text on a tint. */
export const cellInked = (bands: readonly CellBand[]) =>
  (bands.some((b) => (b.color ?? "") in CELL_INK) ? { "--ed-badge": 1 } : {}) as React.CSSProperties;

/** A band over a line of code: over all of it, over the `nth` place (from 1)
 *  it says `text`, or over `chars` characters from `start`. */
export type LineBand = Tint & { text?: string; nth?: number; start?: number; chars?: number };

/**
 * A code line's tokens with the ones a band covers turning black: for a kit
 * whose listing marks a span rather than a whole line. A band whose text the
 * line doesn't say covers nothing.
 */
export const underBands = <T extends { text: string; color: string }>(
  frame: number,
  line: string,
  tokens: readonly T[],
  bands: readonly LineBand[],
): readonly T[] => {
  if (bands.length === 0) return tokens;
  const spans = bands.flatMap((b) => {
    let start = b.text === undefined ? (b.start ?? 0) : line.indexOf(b.text);
    for (let k = 1; k < (b.nth ?? 1) && start >= 0; k++) start = line.indexOf(b.text ?? "", start + 1);
    return start < 0 ? [] : [{ band: b, start, end: start + (b.text?.length ?? b.chars ?? line.length) }];
  });
  return tokens.map((t, i) => {
    const from = tokens.slice(0, i).reduce((n, k) => n + k.text.length, 0);
    const over = spans.filter((s) => from < s.end && from + t.text.length > s.start);
    return over.length === 0 ? t : { ...t, color: onTint(t.color, tinted(frame, over.map((s) => s.band))) };
  });
};
