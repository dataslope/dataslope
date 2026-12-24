"use client";

import { TabbiedPattern } from "tabbied/react";
import { fadedbar } from "tabbied/patterns";
import imageManifest from "@/lib/generated/images";
import styles from "./PlaygroundHero.module.css";

/**
 * Full-bleed decorative band between the `/playground` title block and the
 * language chooser: a `fadedbar` Tabbied pattern with the playground
 * illustration over it. Palette follows `FooterPattern` (first entry
 * transparent so the page color shows through; yellow gets a higher alpha
 * because it washes out at the others'). Redraw is deliberately faster than
 * the footer's (2.5s vs 18s) — Tabbied skips ticks under reduced-motion,
 * hidden tabs, and off-screen elements, so it costs nothing when unseen.
 * `aria-hidden` throughout: pure decoration.
 */

const ART_SLUG = "playground-hero-cutout";

export function PlaygroundHero() {
  const art = imageManifest[ART_SLUG];
  const artSrc = art
    ? `/images/${ART_SLUG}.${art.formats[art.formats.length - 1]}`
    : null;

  return (
    <div aria-hidden="true" className={styles.hero}>
      {/* Lower 260px of the 300px band; the 40px left at the top is the room
          the artwork overhangs into. */}
      <div className={styles.pattern}>
        <TabbiedPattern
          pattern={fadedbar}
          palette={[
            "transparent",
            "rgba(128,128,128,0.28)",
            "rgba(20,140,255,0.20)",
            "rgba(255,221,108,0.34)",
            "rgba(32,198,33,0.20)",
          ]}
          cellSize={48}
          height={260}
          redrawInterval={2_500}
        />
      </div>

      {/* The artwork is taller than the pattern so its top breaks the band's
          upper edge; the percentage height keeps the overhang proportional at
          every breakpoint. */}
      <div className={styles.art}>
        {artSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artSrc}
            width={art!.width}
            height={art!.height}
            alt=""
            decoding="async"
            className={styles.image}
          />
        ) : null}
      </div>
    </div>
  );
}
