"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import imageManifest from "@/lib/generated/images";
import {
  LANGUAGE_ICONS,
  LANGUAGE_ICON_SIZE_FACTOR,
} from "../languageIcons";
import styles from "./EmbeddedPlayground.module.css";

/** Playground illustration over the facade's CTA (same cut-out as the
 *  /playground hero). `null` when the slug is missing renders nothing. */
const PLAYGROUND_ART_SLUG = "playground-hero-cutout";
const playgroundArt = (() => {
  const entry = imageManifest[PLAYGROUND_ART_SLUG];
  if (!entry) return null;
  return {
    src: `/images/${PLAYGROUND_ART_SLUG}.${entry.formats[entry.formats.length - 1]}`,
    width: entry.width,
    height: entry.height,
  };
})();

/**
 * Showcase embed of the real playground in a same-origin <iframe> — the
 * playground takes over the host document on mount, and the iframe isolates
 * that from the marketing page. It is a click-to-activate facade: booting a
 * WASM engine costs hundreds of MB, so the real route only loads after a
 * click, and a launched playground far offscreen for a while is unloaded
 * again (tabs/workspace persist in localStorage and OPFS).
 */

/** How far past the viewport the live playground may sit before it counts as
 *  "away", so flicking past the showcase doesn't arm the unload timer. */
const SUSPEND_MARGIN_PX = 600;
/** How long the live playground must stay away before it is unloaded. */
const SUSPEND_AFTER_MS = 30_000;

function FacadeGlyph({ id }: { id: string }) {
  const Icon = LANGUAGE_ICONS[id];
  if (!Icon) return null;
  const factor = LANGUAGE_ICON_SIZE_FACTOR[id] ?? 1;
  return (
    <span className={styles.glyph} aria-hidden="true">
      <Icon size={Math.round(18 * factor)} />
    </span>
  );
}

/** Mock playground window shown before launch. The outer div carries the
 *  click handler; the ShimmerButton inside is the real keyboard-focusable
 *  <button> (nesting it inside a <button> root would be invalid HTML). */
function PlaygroundFacade({
  playgroundId,
  label,
  suspended,
  onLaunch,
}: {
  playgroundId: string;
  label: string;
  suspended: boolean;
  onLaunch: () => void;
}) {
  // Deterministic skeleton "code line" widths (percent).
  const lineWidths = [42, 68, 55, 30, 74, 48, 22, 61];
  return (
    <div
      onClick={onLaunch}
      className={styles.facade}
    >
      {/* Window chrome */}
      <div className={styles.titleBar}>
        <span className={styles.dots} aria-hidden="true">
          <span className={styles.dotRed} />
          <span className={styles.dotYellow} />
          <span className={styles.dotGreen} />
        </span>
        <span className={styles.fileName}>
          <FacadeGlyph id={playgroundId} />
          {label} playground
        </span>
      </div>

      {/* Code-line skeleton behind the launch CTA, animated so the mock
          reads as a live editor. */}
      <div className={styles.body}>
        <div
          className={styles.skeleton}
          aria-hidden="true"
        >
          {lineWidths.map((w, i) => (
            <div key={i} className={styles.skeletonRow}>
              <span className={styles.lineNumber}>
                {i + 1}
              </span>
              <span
                className={styles.lineBar}
                style={{ width: `${w}%`, animationDelay: `${i * 180}ms` }}
              />
              {i === lineWidths.length - 1 && (
                <span className={styles.cursor} />
              )}
            </div>
          ))}
        </div>

        <div className={styles.overlay}>
          {/* Artwork + CTA centered as one group; the negative margin pulls
              the button onto the illustration (the cut-out's transparent
              margin would otherwise leave a gap). Rests at 80% opacity so
              the CTA stays loudest. */}
          {playgroundArt && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={playgroundArt.src}
              width={playgroundArt.width}
              height={playgroundArt.height}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className={styles.art}
            />
          )}
          {/* Fill tracks the page surface (--color-fd-background) so it
              reads as part of the page in both themes. */}
          <ShimmerButton
            background="var(--color-fd-background)"
            shimmerColor="var(--ds-blue-500)"
            shimmerSize="0.15em"
            className={styles.cta}
          >
            <Play size={16} aria-hidden="true" />
            {/* Short label on phones, full label from `sm` up. */}
            <span className={styles.ctaShort}>Preview playground</span>
            <span className={styles.ctaLong}>
              Preview the {label} playground
            </span>
          </ShimmerButton>
          {suspended && (
            <span className={styles.paused}>
              Paused to free memory, relaunch to pick up where you left off.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmbeddedPlayground({
  playgroundId,
  label,
}: {
  playgroundId: string;
  /** Human-readable language name for the facade (e.g. "PostgreSQL"). */
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  // Set when a live playground was unloaded after drifting offscreen, so the
  // facade can explain why it needs another click.
  const [suspended, setSuspended] = useState(false);

  // Unload a live playground once far offscreen for a while — the WASM heap
  // is the page's biggest memory consumer. Tabs/workspace persist, so
  // relaunching restores them.
  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (timer !== undefined) {
            window.clearTimeout(timer);
            timer = undefined;
          }
        } else if (timer === undefined) {
          timer = window.setTimeout(() => {
            setActive(false);
            setSuspended(true);
          }, SUSPEND_AFTER_MS);
        }
      },
      { rootMargin: `${SUSPEND_MARGIN_PX}px` },
    );
    io.observe(el);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      io.disconnect();
    };
  }, [active]);

  const src = `/playground/${playgroundId}`;

  return (
    <div
      ref={ref}
      // Aspect-ratio height, clamped for phones and very wide screens.
      // Opaque surface so the striped-shell elevation only shows in the
      // offset sliver.
      className={styles.frame}
    >
      {active ? (
        // key on src so switching languages cleanly reloads the iframe.
        <iframe
          key={src}
          src={src}
          title="Dataslope playground"
          className={styles.iframe}
          allow="clipboard-read; clipboard-write"
        />
      ) : (
        <PlaygroundFacade
          playgroundId={playgroundId}
          label={label}
          suspended={suspended}
          onLaunch={() => setActive(true)}
        />
      )}
    </div>
  );
}
