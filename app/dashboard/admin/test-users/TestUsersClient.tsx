"use client";

/**
 * Test users section: disposable accounts for exercising member-gated
 * features. Creation goes through Better Auth's admin `create-user` with
 * `data: { plan, emailVerified: true }` (no verification email; the reserved
 * @dataslope.test addresses can't receive mail). Test accounts are identified
 * purely by that domain. Passwords are only shown at creation time.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Check,
  Copy,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  VenetianMask,
} from "lucide-react";
import { authClient, isSessionUnavailable, useSession } from "@/lib/auth/client";
import { SessionUnavailable } from "@/app/_components/auth/SessionUnavailable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AccessDeniedCard,
  AdminPageHeader,
  CenteredNote,
  ErrorNote,
  Panel,
  PanelBody,
  PanelHeader,
  PlanBadge,
  SignInPrompt,
  TEST_EMAIL_DOMAIN,
  cellClass,
  dangerActionClass,
  formatJoined,
  headRowClass,
  impersonateUser,
  isImpersonatedSession,
  isTestEmail,
  quietActionClass,
  rowClass,
  setUserPlan,
  softInputClass,
  theadClass,
} from "../_components/shared";
import styles from "./TestUsersClient.module.css";

interface TestUser {
  id: string;
  name: string;
  email: string;
  plan?: string | null;
  createdAt: string | Date;
}

interface CreatedAccount {
  email: string;
  password: string;
  plan: "free" | "pro";
}

const LIST_LIMIT = 200;
const MAX_BATCH = 10;
/** Backstop so a server bug can't loop the pagination forever. */
const MAX_LIST_PAGES = 50;

/** Random base-36 slug from the Web Crypto CSPRNG. These become live
 *  credentials on pre-verified accounts, so Math.random() isn't good enough. */
function randomSlug(length = 5): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

export function TestUsersClient() {
  const { data: session, isPending: sessionPending, error: sessionError } = useSession();

  // --- Creation form -------------------------------------------------------
  const [plan, setPlan] = useState<"free" | "pro">("pro");
  const [count, setCount] = useState(1);
  // Filled client-side after mount: a random default in prerendered HTML would
  // mismatch on hydration, and a fixed default would be public in this repo.
  const [password, setPassword] = useState("");
  const [emailPrefix, setEmailPrefix] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedAccount[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only random default; see comment on the state above
    setPassword((prev) => prev || `test-${randomSlug(8)}`);
  }, []);

  // --- Existing test users -------------------------------------------------
  const [users, setUsers] = useState<TestUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removeAll, setRemoveAll] = useState<"idle" | "confirm" | "busy">(
    "idle",
  );

  const loadTestUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDenied(false);
    // Filter server-side and page through EVERY match: a client-side filter
    // of one page would hide older test accounts, and "Remove all" would
    // silently skip them.
    try {
      const collected: TestUser[] = [];
      for (let page = 0; page < MAX_LIST_PAGES; page++) {
        const { data, error: listError } = await authClient.admin.listUsers({
          query: {
            limit: LIST_LIMIT,
            offset: collected.length,
            sortBy: "createdAt",
            sortDirection: "desc",
            searchValue: `@${TEST_EMAIL_DOMAIN}`,
            searchField: "email",
            searchOperator: "ends_with",
          },
        });
        if (listError) {
          if (listError.status === 401 || listError.status === 403) {
            setDenied(true);
          } else {
            setError(
              listError.message ?? "Couldn't load users. Please try again.",
            );
          }
          setUsers([]);
          setLoading(false);
          return;
        }
        const batch = (data?.users ?? []) as TestUser[];
        collected.push(...batch);
        const totalMatches = data?.total ?? collected.length;
        if (batch.length === 0 || collected.length >= totalMatches) break;
      }
      // Belt-and-braces re-check of the domain rule.
      setUsers(collected.filter((u) => isTestEmail(u.email)));
    } catch {
      setError("Couldn't reach the server. Please try again.");
      setUsers([]);
    }
    setLoading(false);
  }, []);

  // Keyed on the signed-in USER, not the `session` object: Better Auth
  // refetches the session whenever the tab regains focus and hands back a
  // fresh object each time, so depending on that identity re-ran this load on
  // every tab switch.
  const userId = session?.user.id ?? null;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount; the fetch's setState is intentional
    if (!sessionPending && userId) void loadTestUsers();
  }, [sessionPending, userId, loadTestUsers]);

  const credentialsText = useMemo(
    () => created.map((c) => `${c.email}\t${c.password}\t${c.plan}`).join("\n"),
    [created],
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (creating) return;
    const pw = password.trim();
    if (pw.length < 8) {
      setCreateError("Password must be at least 8 characters.");
      return;
    }
    setCreating(true);
    setCreateError(null);
    setCopied(false);

    const batch: CreatedAccount[] = [];
    const label = plan === "pro" ? "Pro" : "Free";
    for (let i = 0; i < count; i++) {
      const slug = randomSlug();
      const prefix =
        count === 1 && emailPrefix.trim()
          ? emailPrefix.trim().toLowerCase()
          : `test-${plan}-${slug}`;
      const email = `${prefix}@${TEST_EMAIL_DOMAIN}`;
      try {
        const { error: createErr } = await authClient.admin.createUser({
          email,
          password: pw,
          name: `Test ${label} ${slug}`,
          role: "user",
          // Skips verification (the address can't receive mail); `plan` sets
          // the tier directly.
          data: { plan, emailVerified: true },
        });
        if (createErr) {
          setCreateError(
            createErr.message ??
              "Couldn't create a test user. Check the email prefix isn't taken.",
          );
          break;
        }
      } catch {
        setCreateError(
          "Couldn't reach the server. Please check your connection and try again.",
        );
        break;
      }
      batch.push({ email, password: pw, plan });
    }

    if (batch.length > 0) {
      setCreated(batch);
      setEmailPrefix("");
      await loadTestUsers();
    }
    setCreating(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(credentialsText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions), the text is on screen anyway.
    }
  }

  async function handleTogglePlan(user: TestUser) {
    const next = (user.plan ?? "").toLowerCase() === "pro" ? "free" : "pro";
    setBusyId(user.id);
    setError(null);
    const planError = await setUserPlan(user.id, next);
    if (planError) {
      setError(planError);
    } else {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, plan: next } : u)),
      );
    }
    setBusyId(null);
  }

  async function handleImpersonate(user: TestUser) {
    setBusyId(user.id);
    setError(null);
    const impError = await impersonateUser(user.id);
    if (impError) setError(impError);
    setBusyId(null);
  }

  async function handleRemove(user: TestUser) {
    setBusyId(user.id);
    setError(null);
    try {
      const { error: removeError } = await authClient.admin.removeUser({
        userId: user.id,
      });
      if (removeError) {
        setError(removeError.message ?? "Couldn't remove that user.");
      } else {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        setCreated((prev) => prev.filter((c) => c.email !== user.email));
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    }
    setBusyId(null);
  }

  async function handleRemoveAll() {
    setRemoveAll("busy");
    setError(null);
    try {
      for (const user of users) {
        const { error: removeError } = await authClient.admin.removeUser({
          userId: user.id,
        });
        if (removeError) {
          setError(removeError.message ?? "Couldn't remove every test user.");
          break;
        }
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    }
    setCreated([]);
    await loadTestUsers();
    setRemoveAll("idle");
  }

  // --- Row pieces shared by the desktop table and the mobile card list ----

  const renderPlan = (user: TestUser, isBusy: boolean) => (
    <div className={styles.inlineRow}>
      <PlanBadge plan={user.plan} />
      <Button
        variant="ghost"
        size="icon"
        className={`${styles.swapButton} ${quietActionClass}`}
        onClick={() => void handleTogglePlan(user)}
        disabled={isBusy}
        title={
          (user.plan ?? "").toLowerCase() === "pro"
            ? "Switch to free"
            : "Switch to pro"
        }
      >
        <ArrowRightLeft className={styles.swapIcon} />
        <span className={styles.srOnly}>Switch plan</span>
      </Button>
    </div>
  );

  const renderActions = (user: TestUser, isBusy: boolean) => (
    <div className={styles.actions}>
      <Button
        variant="ghost"
        size="sm"
        className={quietActionClass}
        onClick={() => void handleImpersonate(user)}
        disabled={isBusy}
        title="Browse the site as this user (come back to /admin to stop)"
      >
        <VenetianMask />
        Impersonate
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={dangerActionClass}
        onClick={() => void handleRemove(user)}
        disabled={isBusy}
        title="Delete this test account"
      >
        {isBusy ? <Loader2 className={styles.spinning} /> : <Trash2 />}
        Remove
      </Button>
    </div>
  );

  // --- Gating states -------------------------------------------------------

  if (sessionPending) return <CenteredNote>Loading…</CenteredNote>;
  if (!session) {
    if (isSessionUnavailable(sessionError)) return <SessionUnavailable />;
    return <SignInPrompt />;
  }
  if (denied) {
    return (
      <AccessDeniedCard
        email={session.user.email}
        impersonated={isImpersonatedSession(session)}
      />
    );
  }

  const planButton = (value: "free" | "pro", label: string) => (
    <button
      type="button"
      onClick={() => setPlan(value)}
      aria-pressed={plan === value}
      className={`${styles.planButton} ${plan === value ? styles.planButtonActive : styles.planButtonIdle}`}
    >
      {label}
    </button>
  );

  // --- Page ----------------------------------------------------------------

  return (
    <>
      <AdminPageHeader
        title="Test users"
        description="Disposable, pre-verified accounts for testing member-gated features like the Pro storage quota."
      />
      <div className={styles.body}>
        <Panel>
          <PanelHeader
            title="Create test users"
            description={`Accounts are created verified on a reserved @${TEST_EMAIL_DOMAIN} address, no verification email, no billing.`}
          />
          <PanelBody>
            <form
              onSubmit={(e) => void handleCreate(e)}
              className={styles.form}
            >
              <div className={styles.fields}>
                <div className={styles.field}>
                  <span className={styles.label}>Plan</span>
                  <div className={styles.planToggle}>
                    {planButton("free", "Free")}
                    {planButton("pro", "Pro")}
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="test-user-count" className={styles.label}>
                    How many
                  </label>
                  <Input
                    id="test-user-count"
                    type="number"
                    min={1}
                    max={MAX_BATCH}
                    value={count}
                    onChange={(e) =>
                      setCount(
                        Math.max(
                          1,
                          Math.min(MAX_BATCH, Number(e.target.value) || 1),
                        ),
                      )
                    }
                    className={`${styles.countInput} ${softInputClass}`}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="test-user-password" className={styles.label}>
                    Password
                  </label>
                  <Input
                    id="test-user-password"
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${styles.passwordInput} ${softInputClass}`}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
                {count === 1 && (
                  <div className={styles.field}>
                    <label htmlFor="test-user-email" className={styles.label}>
                      Email{" "}
                      <span className={styles.optional}>
                        (optional)
                      </span>
                    </label>
                    <div className={styles.emailRow}>
                      <Input
                        id="test-user-email"
                        type="text"
                        placeholder={`test-${plan}-abc12`}
                        value={emailPrefix}
                        onChange={(e) => setEmailPrefix(e.target.value)}
                        className={`${styles.emailInput} ${softInputClass}`}
                        autoComplete="off"
                        spellCheck={false}
                      />
                      <span className={styles.emailDomain}>
                        @{TEST_EMAIL_DOMAIN}
                      </span>
                    </div>
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={creating || password.length === 0}
                  className={styles.submit}
                >
                  {creating ? <Loader2 className={styles.spinning} /> : <Plus />}
                  Create {count > 1 ? `${count} test users` : "test user"}
                </Button>
              </div>

              {createError && <ErrorNote>{createError}</ErrorNote>}
            </form>

            {created.length > 0 && (
              <div className={styles.created}>
                <div className={styles.createdHeader}>
                  <p className={styles.label}>
                    Created {created.length}{" "}
                    {created.length === 1 ? "account" : "accounts"}. Save these
                    credentials, passwords aren&apos;t shown again.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={quietActionClass}
                    onClick={() => void handleCopy()}
                  >
                    {copied ? <Check /> : <Copy />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <pre className={styles.createdList}>
                  {created
                    .map((c) => `${c.email}  ${c.password}  (${c.plan})`)
                    .join("\n")}
                </pre>
                <p className={styles.createdHint}>
                  Sign in with these at /sign-in from a private window, or use
                  Impersonate below to become one in this browser (come back to
                  /admin to stop).
                </p>
              </div>
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader
            title="Existing test users"
            description={
              loading
                ? "Loading…"
                : `${users.length} ${users.length === 1 ? "account" : "accounts"} on @${TEST_EMAIL_DOMAIN}`
            }
            action={
              removeAll === "confirm" ? (
                <>
                  <span className={styles.confirmText}>
                    Remove all {users.length}?
                  </span>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => void handleRemoveAll()}
                  >
                    Yes, remove all
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRemoveAll("idle")}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  {users.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className={dangerActionClass}
                      onClick={() => setRemoveAll("confirm")}
                      disabled={removeAll === "busy" || loading}
                    >
                      {removeAll === "busy" ? (
                        <Loader2 className={styles.spinning} />
                      ) : (
                        <Trash2 />
                      )}
                      Remove all
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className={quietActionClass}
                    onClick={() => void loadTestUsers()}
                    disabled={loading}
                  >
                    <RefreshCw className={loading ? styles.spinning : undefined} />
                    Refresh
                  </Button>
                </>
              )
            }
          />
          <PanelBody className={styles.form}>
            {error && <ErrorNote>{error}</ErrorNote>}

            {loading ? (
              <p className={styles.message}>
                <Loader2 className={styles.messageSpinner} />
                Loading…
              </p>
            ) : users.length === 0 ? (
              <p className={styles.message}>
                No test users yet, create some above.
              </p>
            ) : (
              <>
                {/* Desktop: table */}
                <div className={styles.tableWrap}>
                  <Table>
                    <TableHeader>
                      <TableRow className={headRowClass}>
                        <TableHead className={theadClass}>User</TableHead>
                        <TableHead className={theadClass}>Plan</TableHead>
                        <TableHead className={theadClass}>Created</TableHead>
                        <TableHead className={`${styles.numericColumn} ${theadClass}`}>
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => {
                        const isBusy = busyId === user.id;
                        return (
                          <TableRow key={user.id} className={rowClass}>
                            {/* width 100% + max-width 0: take leftover width, still truncate. */}
                            <TableCell className={`${styles.identityCell} ${cellClass}`}>
                              <div className={styles.identity}>
                                <div className={styles.name}>
                                  {user.name || "—"}
                                </div>
                                <div className={styles.email}>
                                  {user.email}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className={cellClass}>
                              {renderPlan(user, isBusy)}
                            </TableCell>
                            <TableCell
                              className={`${styles.mutedCell} ${cellClass}`}
                            >
                              {formatJoined(user.createdAt)}
                            </TableCell>
                            <TableCell className={`${styles.numericColumn} ${cellClass}`}>
                              <div className={styles.rowActions}>
                                {renderActions(user, isBusy)}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile: stacked cards */}
                <ul className={styles.cards}>
                  {users.map((user) => {
                    const isBusy = busyId === user.id;
                    return (
                      <li
                        key={user.id}
                        className={styles.card}
                      >
                        <div className={styles.cardTop}>
                          <div className={styles.identity}>
                            <div className={styles.name}>
                              {user.name || "—"}
                            </div>
                            <div className={styles.email}>
                              {user.email}
                            </div>
                          </div>
                          {renderPlan(user, isBusy)}
                        </div>
                        <div className={styles.cardFooter}>
                          <span className={styles.confirmText}>
                            Created {formatJoined(user.createdAt)}
                          </span>
                          <div className={styles.cardActions}>
                            {renderActions(user, isBusy)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <p className={styles.help}>
              Test users are ordinary accounts identified by the reserved
              @{TEST_EMAIL_DOMAIN} domain, safe to remove at any time. Plan
              changes reach the storage endpoints immediately, since they read
              the session fresh, but the account&apos;s header/plan display can
              lag up to five minutes (the session cookie cache).
            </p>
          </PanelBody>
        </Panel>
      </div>
    </>
  );
}
