"use client";

/**
 * Shared pieces of the shadcn-style auth block used by /sign-in, /sign-up,
 * /forgot-password, and /reset-password: the centered card with title +
 * description, a password input with a show/hide toggle, the busy spinner,
 * and the terms footnote. Kept tiny and presentational; all auth logic
 * stays in the route clients.
 */

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import styles from "./authBlocks.module.css";

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  // Below `md` there is no card (see AuthPageShell): padding and radius are
  // dropped so the form sits on the page surface, worth ~48px on a phone.
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h1 className={styles.cardTitle}>{title}</h1>
        <p className={styles.cardDescription}>
          {description}
        </p>
      </div>
      <div className={styles.cardContent}>{children}</div>
    </div>
  );
}

/** The "Or continue with" separator between social buttons and the form. */
export function AuthSeparator({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.separator}>
      <span className={styles.separatorLabel}>
        {children}
      </span>
    </div>
  );
}

/** Password input with a show/hide toggle in the trailing slot. */
export function PasswordInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  const [show, setShow] = useState(false);
  return (
    <div className={styles.password}>
      <Input
        {...props}
        type={show ? "text" : "password"}
        className={`${styles.passwordInput} ${className ?? ""}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className={styles.passwordToggle}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className={styles.spinner}
    />
  );
}

/** Class for links inside the auth card: brand blue with the block's
 *  underline treatment, laid out to carry a small lead-in icon. */
export const AUTH_LINK_CLS = styles.authLink;

/** Inline text button styled like the block's links (e.g. "Sign up"). */
export function AuthLinkButton({
  onClick,
  icon,
  children,
}: {
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={AUTH_LINK_CLS}>
      {icon}
      {children}
    </button>
  );
}

export function TermsNote() {
  // High-contrast body text (near-black in light, white in dark) so the note
  // stays legible over the dotted globe behind the card; links keep the brand
  // blue in both themes.
  return (
    <div className={styles.terms}>
      By clicking continue, you agree to our <a href="/terms">Terms of Service</a>{" "}
      and <a href="/privacy">Privacy Policy</a>.
    </div>
  );
}
