"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  LogIn,
  LogOut,
  Menu as Hamburger,
  Shield,
  SquareTerminal,
  Tag,
  User as UserIcon,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth/client";
import Link from "../Link";
import { AuthMenu, SIGN_IN_BUTTON_CLASS } from "../auth/AuthMenu";
import { GitHubIcon } from "./icons";
import { ThemePillToggle } from "../ThemePillToggle";
import styles from "./HomeNav.module.css";

const GITHUB_URL = "https://github.com/dataslope/dataslope/";

/** Active-item colors: brand blue by default; Pricing goes green so its label
 *  and "Free" badge read as one unit. */
const ACTIVE_BLUE = styles.activeBlue;

const NAV_SECTIONS: {
  href: string;
  label: string;
  icon: LucideIcon;
  prefetch?: boolean;
  /** Pill rendered after the label (see `NavBadge`). */
  badge?: string;
  /** Overrides {@link ACTIVE_BLUE} for the active item. */
  activeClass?: string;
}[] = [
  { href: "/courses", label: "Courses", icon: GraduationCap, prefetch: true },
  // Learn → do → drill, so this sits between Courses and Interview Prep.
  { href: "/challenges", label: "Challenges", icon: Code2 },
  // The slot after this one is reserved for a sixth item, a "Projects" page,
  // to be added once that surface exists. It replaces an earlier "Practice"
  // plan, dropped because Challenges is already the practice surface and two
  // items for one idea would only read as a duplicate. The nav has room,
  // which is what the full-bleed header was widened for: measured at 1024,
  // six items still clear the brand and the auth cluster by 17px a side.
  { href: "/interview-prep", label: "Interview Prep", icon: BriefcaseBusiness },
  { href: "/playground", label: "Playground", icon: SquareTerminal },
  // The "Free" badge stops "Pricing" reading as a paywall.
  {
    href: "/pricing",
    label: "Pricing",
    icon: Tag,
    badge: "Free",
    activeClass: styles.activeGreen,
  },
];

/** The pill beside a nav label, in the pricing table's badge style a step
 *  smaller. Green in every state. */
function NavBadge({ children }: { children: string }) {
  return (
    <span className={styles.badge}>
      {children}
    </span>
  );
}

/** True when `pathname` is `href` or a page under it, so
 *  `/courses/python-basics` still lights up "Courses". */
function isActiveSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  prefetch,
  compact,
  badge,
  activeClass = ACTIVE_BLUE,
  children,
}: {
  href: string;
  prefetch?: boolean;
  /** Header scrolled past its threshold; type steps down with the bar. */
  compact?: boolean;
  badge?: string;
  activeClass?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const active = isActiveSection(pathname, href);
  return (
    <Link
      href={href}
      prefetch={prefetch}
      aria-current={active ? "page" : undefined}
      // font-size animates with the color so the step down moves with the
      // nav's height. Base size and padding target the tightest desktop band,
      // now lg–xl: that is where six items first have to fit, so the step up
      // waits for xl rather than lg. That band is 14px rather than 13px: the
      // drop from 15px read as a different menu, and measured at 1024 (its
      // tightest point, signed out) the menu still clears the brand by
      // 131px and the right-hand cluster by 65px. The brand steps down in
      // the same band (see `BrandLogo`) to keep the two in proportion.
      className={`${styles.navLink} ${compact ? styles.navLinkCompact : styles.navLinkRegular} ${active ? activeClass : styles.navLinkIdle}`}
    >
      {children}
      {badge && <NavBadge>{badge}</NavBadge>}
    </Link>
  );
}

function GitHubLink({ compact }: { compact?: boolean }) {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="View source on GitHub"
      title="GitHub"
      className={`${styles.iconButton} ${compact ? styles.iconButtonCompact : styles.iconButtonRegular}`}
    >
      <GitHubIcon size={compact ? 19 : 20} />
    </a>
  );
}

function BrandLogo({ compact }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Dataslope home"
      className={styles.brand}
      // This nav only renders on "/", where a Link to "/" is a no-op; scroll
      // to the top instead.
      onClick={() => {
        const reduce = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      {/* `will-change-transform` keeps permanent compositor layers on both
          hover transforms: layer churn inside the sticky header has caused
          stale marquee raster ghosting under it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/dataslope-logo-blue.svg"
        alt=""
        // `height` (not `transform: scale`) so it can't fight the hover
        // rotate on the same property.
        // One step smaller across lg–xl, the band where the inline menu first
        // appears at its smaller size, so the brand does not outweigh it.
        // Phones keep the full size: they have no inline menu beside it.
        className={`${styles.brandMark} ${compact ? styles.brandMarkCompact : styles.brandMarkRegular}`}
        aria-hidden="true"
      />
      {/* Shown at every width. This used to hide from 768px to 1024px,
          where the wordmark pushed "Sign in" into wrapping, but neither half
          of that still holds: the button carries `white-space: nowrap` now,
          and the inline menu waits for 1024px, so the center column is empty.
          Measured at 768, the band's tightest point: the wordmark costs
          91.5px and leaves 379px free, with the button one line at 28px
          and no overflow. */}
      <span
        className={`${styles.brandName} ${compact ? styles.brandNameCompact : styles.brandNameRegular}`}
      >
        Dataslope
      </span>
    </Link>
  );
}

/** Auth block for the mobile drawer: "Sign in" when signed out, account rows
 *  when signed in. A size-matched skeleton renders while the session loads so
 *  "Sign in" doesn't flash for signed-in visitors. */
function MobileAuthSection() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const rowClass = styles.row;

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className={styles.authPlaceholder}
      />
    );
  }

  if (!session) {
    return (
      <Dialog.Close
        render={<Link href="/sign-in" prefetch={false} />}
        className={`${styles.signInRow} ${SIGN_IN_BUTTON_CLASS}`}
      >
        <LogIn size={14} aria-hidden="true" />
        Sign in
      </Dialog.Close>
    );
  }

  // Config-listed admins get `role` promoted at sign-in (lib/auth/server.ts),
  // so this covers them too; the dashboard's own actions are server-enforced,
  // and a non-admin who reaches /dashboard/admin just gets the access-denied
  // card. Same check and same placement as the desktop account menu.
  const isAdmin = session.user.role === "admin";

  return (
    <>
      <div className={styles.signedInAs}>
        Signed in as{" "}
        <span className={styles.signedInName}>
          {session.user.email}
        </span>
      </div>
      <Dialog.Close
        render={<Link href="/dashboard/account" prefetch={false} />}
        className={rowClass}
      >
        <UserIcon size={16} />
        Account
      </Dialog.Close>
      {isAdmin && (
        <Dialog.Close
          render={<Link href="/dashboard/admin" prefetch={false} />}
          className={rowClass}
        >
          <Shield size={16} />
          Admin
        </Dialog.Close>
      )}
      <button
        type="button"
        onClick={() => {
          void signOut().then(() => router.refresh());
        }}
        className={`${styles.signOutRow} ${rowClass}`}
      >
        <LogOut size={16} />
        Sign out
      </button>
    </>
  );
}

/** Mobile slide-in drawer holding the same navigation as the desktop bar. */
function MobileDrawer() {
  const pathname = usePathname() ?? "";
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label="Open menu"
        title="Menu"
        className={`ds-mobile-trigger ${styles.menuTrigger}`}
      >
        <Hamburger size={18} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.drawer}>
          {/* Top: close button, then the auth control (Sign in / account). */}
          <div className={styles.drawerTop}>
            <Dialog.Close
              aria-label="Close menu"
              className={styles.drawerClose}
            >
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className={styles.drawerAuth}>
            <MobileAuthSection />
          </div>

          {/* One unified scroll for all nav items; header and footer pinned. */}
          <div className={styles.drawerLinks}>
            {NAV_SECTIONS.map(({ href, label, icon: Icon, badge, activeClass }) => {
              const active = isActiveSection(pathname, href);
              return (
                <Dialog.Close
                  key={href}
                  render={<Link href={href} prefetch={false} />}
                  aria-current={active ? "page" : undefined}
                  // Same active color as the desktop menu; idle rows keep the
                  // drawer's own (darker) neutral.
                  className={`${styles.drawerLink} ${active ? (activeClass ?? ACTIVE_BLUE) : styles.drawerLinkIdle}`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                  {badge && <NavBadge>{badge}</NavBadge>}
                </Dialog.Close>
              );
            })}
          </div>

          <div className={styles.drawerFooter}>
            <ThemePillToggle />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.drawerGithub}
            >
              <GitHubIcon size={16} />
              GitHub
            </a>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function HomeNav() {
  // Shrink-on-scroll. Only the inner <nav> changes height; the <header> box
  // stays a fixed h-14/16 — resizing the sticky layer mid-scroll reflowed the
  // page (scroll-anchoring bounce) and produced stale "ghost" slices of
  // marquee raster (GPU-only). Don't move the height transition back onto
  // the <header> box. Two thresholds (hysteresis) so scroll jitter can't
  // flap the transition.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () =>
      setScrolled((prev) => {
        const y = window.scrollY;
        if (!prev && y > 48) return true;
        if (prev && y < 12) return false;
        return prev;
      });
    window.addEventListener("scroll", onScroll, { passive: true });
    // Deferred initial read: handles back-nav into a scrolled position
    // without a synchronous setState.
    const raf = requestAnimationFrame(onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    // `transform-gpu` keeps the sticky header on its own compositing layer so
    // hover repaints stay isolated from the animating hero marquee below.
    <header className={styles.header}>
      {/* Opaque background tracking the nav's height, not the fixed header
          box's — otherwise the compacted header carries a dead white band
          below the content. A repaint inside the existing layer, not a
          resize of the layer itself. */}
      <div
        aria-hidden="true"
        className={`${styles.surface} ${scrolled ? styles.surfaceCompact : styles.surfaceRegular}`}
      />
      {/* Full-bleed, no centered column, so the bar spans the viewport and
          the menu keeps its room on wide screens. The desktop columns are
          `1fr auto 1fr`: the two flexible edges are equal by definition, so
          the middle column lands on the viewport's centre line whatever the
          brand and the icon cluster happen to measure. Centring the menu
          inside an `auto 1fr auto` grid instead would only centre it between
          those two clusters, which sits visibly right of true centre because
          the right-hand side is the wider of the two. */}
      <nav
        className={`${styles.nav} ${scrolled ? styles.surfaceCompact : styles.surfaceRegular}`}
      >
        {/* Left: brand */}
        <div className={styles.start}>
          <BrandLogo compact={scrolled} />
        </div>

        {/* Center: primary menu (desktop only; visibility hardened in
            home.css's `.ds-nav-menu` against a leaked `.hidden`). */}
        {/* No side margin: the grid's equal `1fr` edges do the centring, and
            a margin on this column would shift the menu off the centre line
            by half of it. */}
        {/* The gap ramps with the viewport because the menu's own width does
            not: past xl the item spacing used to freeze at 32px between
            labels (8px gap + the links' 12px padding either side) however
            wide the screen got, which reads as cramped on a large display.
            Measured headroom — twice the slack on the tighter flexible edge,
            since a centred menu spends it on both — is 262px at 1280, 518px
            at 1536 and 902px at 1920, against the +32px and +64px these two
            steps cost. lg–xl is the tight band, and the one a sixth item has
            to fit, so its gap is fluid rather than fixed: 10px at 1024,
            growing with the viewport to 16px at 1279, the xl value. A fixed
            6px held the band to 22px between labels against 40px at xl, so
            the menu visibly bunched up as the type stepped down; the fluid
            gap keeps that drop small and spends the room only where it
            exists. Measured at 1024, the tightest point, with a real sixth
            item injected (not the widest label as a proxy, which is 40px
            pessimistic) and signed out: 10px clears the right-hand cluster
            by 17px, the margin the old 6px was chosen for at 13px type. */}
        <div className={`ds-nav-menu ${styles.menu}`}>
          {NAV_SECTIONS.map(({ href, label, prefetch, badge, activeClass }) => (
            <NavLink
              key={href}
              href={href}
              prefetch={prefetch}
              compact={scrolled}
              badge={badge}
              activeClass={activeClass}
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right: theme + GitHub + (mobile) hamburger */}
        <div className={styles.end}>
          {/* Desktop-only; the mobile drawer carries its own. */}
          <span className={`ds-nav-icons ${styles.icons}`}>
            <ThemePillToggle />
            <GitHubLink compact={scrolled} />
          </span>
          {/* Desktop-only; the drawer has its own auth control. */}
          <span className="ds-nav-auth">
            <AuthMenu compact={scrolled} />
          </span>
          <MobileDrawer />
        </div>
      </nav>
      {/* Fade below the compacted header, at the background's bottom edge so
          it moves with the shrink. `will-change-[opacity]` keeps it on a
          permanent compositor layer — layer churn here has caused stale
          marquee raster ghosting. */}
      <div
        aria-hidden="true"
        className={`${styles.fade} ${scrolled ? styles.fadeCompact : styles.fadeRegular}`}
      />
    </header>
  );
}
