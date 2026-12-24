"use client";

/**
 * Header auth control: "Sign in" link when signed out, avatar menu when
 * signed in. Session is read client-side so the header can sit on statically
 * prerendered pages; a neutral skeleton renders while the first fetch is in
 * flight so "Sign in" never flashes for signed-in visitors.
 */
import { useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { LayoutDashboard, LogIn, LogOut, Shield, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "../Link";
import { signOut, useSession } from "@/lib/auth/client";
import styles from "./AuthMenu.module.css";

/** "Sign in" button styles minus the vertical padding, split out so the
 *  compacted header can tighten the box. `white-space: nowrap` keeps the label
 *  on one line in the header's tightest band. */
const SIGN_IN_BUTTON_BASE = styles.signIn;

/** The button at its normal size; shared with the mobile drawer. */
export const SIGN_IN_BUTTON_CLASS = `${styles.signInRegular} ${SIGN_IN_BUTTON_BASE}`;

/** Circular avatar: the provider image when present, otherwise an initial. */
function Avatar({ image, name }: { image?: string | null; name?: string | null }) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className={styles.avatar}
        referrerPolicy="no-referrer"
      />
    );
  }
  const initial = (name?.trim()?.[0] ?? "?").toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={styles.avatarInitial}
    >
      {initial}
    </span>
  );
}

/** @param compact Header scrolled past its threshold; only the box tightens,
 *  the type stays 14px. */
export function AuthMenu({ compact }: { compact?: boolean } = {}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  // Size-matched skeleton while the session loads; the server always
  // prerenders this state, so the placeholder is hydration-stable.
  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className={`${styles.placeholder} ${compact ? styles.placeholderCompact : styles.placeholderRegular}`}
      />
    );
  }

  if (!session) {
    return (
      // Steps down in the header's tightest band (md–lg) and back up from lg.
      <Link
        href="/sign-in"
        className={`${styles.signInResponsive} ${SIGN_IN_BUTTON_BASE} ${compact ? styles.signInCompact : styles.signInRegular}`}
      >
        {/* Sized in CSS so it can follow the label's responsive size. */}
        <LogIn
          size={14}
          aria-hidden="true"
          className={styles.signInIcon}
        />
        Sign in
      </Link>
    );
  }

  const { user } = session;
  // Config-listed admins get `role` promoted at sign-in (lib/auth/server.ts),
  // so this check covers them too; dashboard actions are server-enforced.
  const isAdmin = user.role === "admin";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      // Re-render anything reading the session; the menu collapses to "Sign in".
      router.refresh();
    } catch {
      // Network failure, leave the session as-is; the item re-enables.
    }
    setSigningOut(false);
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className={`${styles.trigger}`}
        aria-label="Account menu"
      >
        <Avatar image={user.image} name={user.name} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className={styles.positioner}>
          <Menu.Popup className={styles.popup}>
            <div className={styles.identity}>
              <div className={styles.identityName}>
                {user.name}
              </div>
              <div className={styles.identityEmail}>
                {user.email}
              </div>
            </div>
            <Menu.Item
              className={styles.firstItem}
              render={<Link href="/dashboard/playground" />}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Menu.Item>
            <Menu.Item
              className={styles.item}
              render={<Link href="/dashboard/account" />}
            >
              <UserIcon size={16} />
              Account
            </Menu.Item>
            {isAdmin && (
              <Menu.Item
                className={styles.item}
                render={<Link href="/dashboard/admin" />}
              >
                <Shield size={16} />
                Admin
              </Menu.Item>
            )}
            <Menu.Item
              className={styles.item}
              onClick={handleSignOut}
              disabled={signingOut}
              closeOnClick={false}
            >
              <LogOut size={16} />
              {signingOut ? "Signing out…" : "Sign out"}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
