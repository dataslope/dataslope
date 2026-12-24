// Shared chrome for the standalone auth routes: centered column, brand
// lockup above a single card, decorative globe behind it in dark mode.
// Mobile is deliberately plainer — no globe (never created there) and no
// card, so the form sits directly on a flat surface and narrow phones get
// the horizontal room back.
import "@/app/reset.css";
import type { ReactNode } from "react";
import Link from "../Link";
import { ThemePillToggle } from "../ThemePillToggle";
import { AuthGlobe } from "./AuthGlobe";
import styles from "./AuthPageShell.module.css";

export function AuthPageShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/* `dark:[--ui-card:#121212]` repaints every `bg-card` descendant (the
          card body + the "or continue with" separator) so they match the page,
          keeping the dark surface seamless.

          Light mode does the same thing at mobile widths from the other side:
          the card is already white, so painting the *page* white (rather than
          the muted grey) below `md` is what dissolves it. Both themes then
          have a single flat surface on mobile, and `bg-card` keeps working
          unchanged for the "or continue with" separator's knockout. */}
      <div className={styles.shell}>
        {/* Shared light/dark toggle, same control as the site header. */}
        <div className={styles.themeToggle}>
          <ThemePillToggle />
        </div>

        {/* Decorative globe backdrop, bottom-centre, behind the card. */}
        <AuthGlobe />

        <div className={styles.column}>
          {/* Brand lockup, same style as the home page's shared header. */}
          <Link href="/" aria-label="Dataslope home" className={styles.brand}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/dataslope-logo-blue.svg"
              alt=""
              aria-hidden="true"
              className={styles.brandMark}
            />
            <span className={styles.brandName}>Dataslope</span>
          </Link>
          {children}
        </div>
      </div>
    </>
  );
}
