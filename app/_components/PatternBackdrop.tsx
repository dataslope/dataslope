"use client";

import type { CSSProperties, ReactNode } from "react";
import type { PatternDefinition } from "tabbied";
import { TabbiedPattern } from "tabbied/react";
import styles from "./PatternBackdrop.module.css";

/**
 * A subtle Tabbied pattern rendered behind a block of content: an
 * absolutely-positioned, aria-hidden, non-interactive layer inset by
 * `insetTop`/`insetBottom`.
 *
 * `fullWidth` breaks the layer out to viewport width: the container must
 * itself be page-centred, and the 100vw box overhangs by the scrollbar width,
 * so the page needs an `overflow-x: clip` ancestor that is NOT the
 * width-constrained wrapper. The palette's
 * first entry is a transparent background so the page color shows through.
 */

/** Mid-grey + brand blue, the house pair every band started with. */
const DEFAULT_INKS = ["rgba(128,128,128,0.24)", "rgba(20,140,255,0.18)"];

export function PatternBackdrop({
  pattern,
  insetTop = 0,
  insetBottom = 0,
  insetX = 0,
  fullWidth = false,
  fadeBottom = 0,
  inks = DEFAULT_INKS,
  cellSize = 48,
  redrawInterval,
  className = "",
  children,
}: {
  pattern: PatternDefinition;
  /** Distance from the content's top edge to where the pattern starts. */
  insetTop?: number | string;
  /** Distance from the content's bottom edge to where the pattern ends.
   *  Negative values push the pattern past the content, which is how you
   *  get it to emerge from underneath an opaque card. */
  insetBottom?: number | string;
  /** Horizontal inset; negative widens the pattern past the content.
   *  Ignored when `fullWidth` is set. */
  insetX?: number | string;
  /** Run the pattern the full width of the viewport instead of stopping at
   *  the container's edges. */
  fullWidth?: boolean;
  /** Length in px of a fade-out at the pattern's bottom edge. 0 disables it. */
  fadeBottom?: number;
  /** Ink colors, in palette order after the transparent background. */
  inks?: string[];
  cellSize?: number;
  redrawInterval?: number;
  className?: string;
  children: ReactNode;
}) {
  const fade: CSSProperties | undefined = fadeBottom
    ? {
        maskImage: `linear-gradient(to bottom, #000 calc(100% - ${fadeBottom}px), transparent 100%)`,
        WebkitMaskImage: `linear-gradient(to bottom, #000 calc(100% - ${fadeBottom}px), transparent 100%)`,
      }
    : undefined;

  return (
    <div className={`${styles.root} ${className}`}>
      <div
        aria-hidden="true"
        className={`${styles.pattern} ${fullWidth ? styles.fullBleed : ""}`}
        style={
          fullWidth
            ? { top: insetTop, bottom: insetBottom }
            : {
                top: insetTop,
                bottom: insetBottom,
                left: insetX,
                right: insetX,
              }
        }
      >
        <div className={styles.canvas} style={fade}>
          <TabbiedPattern
            pattern={pattern}
            palette={["transparent", ...inks]}
            cellSize={cellSize}
            redrawInterval={redrawInterval}
          />
        </div>
      </div>
      <div className={styles.root}>{children}</div>
    </div>
  );
}
