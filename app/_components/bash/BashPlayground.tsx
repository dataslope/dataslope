"use client";

/**
 * The Bash playground: terminals you can split, the way you would split a
 * terminal.
 *
 * One session, one filesystem, one shell per terminal. Every terminal sees
 * the same files; each has its own working directory, environment, functions
 * and history, which is what a split means in tmux and iTerm and what a
 * learner expects it to mean. A new terminal starts where the one it was
 * split from is standing.
 *
 * The playground opens on the starting files and a bare prompt: no
 * scenarios, no hints. The header's ellipsis menu holds an "All commands"
 * palette of coreutils (a row fills the focused prompt; the reader presses
 * Enter) and an "About this shell" note on what is installed and what the
 * shell cannot do.
 *
 * The session is the list of commands each terminal ran. That is what a
 * reload restores (from `sessionStorage`, this tab only) and what Reset
 * throws away, after asking. The layout is a binary split tree
 * (`splitTree.ts`). The same terminals can also be a tab strip, one showing
 * at a time: a phone always gets that, a desktop can choose it, and the tree
 * is kept underneath so switching back shows everything where it was. The
 * strip is the same `TabBar` the editor playgrounds use for their files, so
 * a terminal tab looks and behaves like a file tab: close, rename, drag to
 * reorder, `+` to add.
 *
 * Light and dark follow the site-wide choice, with the same pill toggle the
 * home page and the editor playgrounds' settings carry.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@base-ui/react/select";
import { Menu } from "@base-ui/react/menu";
import { Dialog } from "@base-ui/react/dialog";
import {
  ChevronDown,
  Columns2,
  Info,
  MoreHorizontal,
  PanelTop,
  Plus,
  RotateCcw,
  SplitSquareHorizontal,
  SplitSquareVertical,
  Terminal,
  TerminalSquare,
} from "lucide-react";
import Link from "../Link";
import { PLAYGROUNDS } from "../playgrounds";
import { useIsFramed } from "../useIsFramed";
import { LANGUAGE_ICONS, LANGUAGE_ICON_SIZE_FACTOR } from "../languageIcons";
import { PlaygroundBootOverlay, useBootOverlayVisibility } from "../PlaygroundBootOverlay";
import { applyThemePalette, applyMode, setStoredEditorTheme } from "../playgroundTheme";
import { usePlaygroundThemeSync } from "../playgroundThemeSync";
import { ThemePillToggle } from "../ThemePillToggle";
import { TabBar } from "../tabs/TabBar";
import type { TabDescriptor } from "../tabs/tabTypes";
import { useGitSession } from "../git/gitRuntime";
import menuStyles from "../sqlCardTools/SqlCardToolsMenu.module.css";
import { BASH_ABOUT } from "./bashAbout";
import { DEFAULT_BASH_SCENARIO } from "./bashScenarios";
import { BashCommandPalette } from "./BashCommandPalette";
import { HOME } from "./prompt";
import { GUTTER, MIN_PANE, SplitView } from "./SplitView";
import { TerminalPane, type MoveDir, type PaneDragHandlers, type TerminalPaneHandle } from "./TerminalPane";
import {
  dropZone as zoneAt,
  leaf,
  leaves,
  move,
  neighbor,
  remove,
  resize,
  split,
  swap,
  type Dir,
  type Edge,
  type Node,
  type Rect,
} from "./splitTree";
import "../playground.css";
import "./bashPlayground.css";

/** Past this the split tree is unreadable on any screen, and each terminal
 *  holds a scrollback. One constant, to feel out. */
export const MAX_TERMINALS = 8;

type Layout = "split" | "tabs";

/** The one preference kept across visits: panes or tabs. Nothing in a
 *  session is saved beyond the tab, but how you like to look at one is not
 *  the session. */
const LAYOUT_KEY = "bash_playground_layout";
/** This tab's session: the terminals and what each ran. */
const SESSION_KEY = "bash_playground_session";

function storedLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === "tabs" ? "tabs" : "split";
  } catch {
    return "split";
  }
}

interface PaneRecord {
  id: string;
  title: string;
  /** Where the shell was opened; the prompt before its first command. */
  startCwd: string;
}

interface SavedSession {
  tree: Node;
  panes: PaneRecord[];
  /** Completed command lines per terminal, in order. */
  ran: Record<string, string[]>;
}

function readSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (!Array.isArray(parsed.panes) || !parsed.tree || typeof parsed.ran !== "object") return null;
    if (!parsed.panes.length || parsed.panes.length > MAX_TERMINALS) return null;
    return parsed as SavedSession;
  } catch {
    return null;
  }
}

function writeSession(session: SavedSession | null) {
  try {
    const any = session && Object.values(session.ran).some((list) => list.length);
    if (session && any) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked; the session lasts until the tab closes */
  }
}

type Drag = {
  id: string;
  startX: number;
  startY: number;
  active: boolean;
  target: { id: string; zone: Edge | "center" } | null;
};

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export default function BashPlayground() {
  const router = useRouter();
  const embedded = useIsFramed();
  const mobile = useMediaQuery("(max-width: 860px)");
  const [layout, setLayoutState] = useState<Layout>("split");
  /** Tabs on a phone always; on a desktop when chosen. */
  const tabbed = mobile || layout === "tabs";
  const setLayout = useCallback((next: Layout) => {
    setLayoutState(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      /* a blocked store only costs the preference */
    }
  }, []);
  const session = useGitSession(DEFAULT_BASH_SCENARIO, "bash-playground", "bash");
  const { ready, error, reset, openShell, closeShell, state } = session;

  const [tree, setTree] = useState<Node>(() => leaf("t1"));
  const [panes, setPanes] = useState<PaneRecord[]>([{ id: "t1", title: "bash 1", startCwd: HOME }]);
  const [focusId, setFocusId] = useState("t1");
  const [resetToken, setResetToken] = useState(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** Completed lines per terminal, this session. Feeds the Reset
   *  confirmation and the reload restore. */
  const [ran, setRan] = useState<Record<string, string[]>>({});
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const seq = useRef(1);
  const stage = useRef<HTMLDivElement>(null);
  const cwdOf = useRef(new Map<string, string>());
  const paneRefs = useRef(new Map<string, TerminalPaneHandle | null>());
  /** What a reload found in sessionStorage, played into the panes once the
   *  session is ready. */
  const restore = useRef<SavedSession | null>(null);
  const [replay, setReplay] = useState<Record<string, string[]>>({});
  const hydrated = useRef(false);

  const overlay = useBootOverlayVisibility(ready || Boolean(error));
  const order = useMemo(() => leaves(tree), [tree]);
  const count = order.length;
  const canSplit = count < MAX_TERMINALS;
  const everything = useMemo(() => Object.values(ran).flat(), [ran]);
  const anyRan = everything.length > 0;

  // The colour scheme follows the site-wide light/dark choice, as every
  // other playground's does; the header pill flips it for every surface.
  const setEditorTheme = useCallback((theme: string) => {
    applyThemePalette(theme);
    applyMode(theme);
    setStoredEditorTheme(theme);
  }, []);
  usePlaygroundThemeSync(setEditorTheme);

  // Stored preferences are read after hydration so the server and the first
  // client render agree.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of stored preferences after hydration */
    setLayoutState(storedLayout());
    const saved = readSession();
    if (saved) {
      restore.current = saved;
      seq.current = Math.max(1, ...saved.panes.map((p) => Number(p.id.replace(/\D/g, "")) || 1));
      setTree(saved.tree);
      setPanes(saved.panes);
      setFocusId(leaves(saved.tree)[0] ?? "t1");
    }
    hydrated.current = true;
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Once the session is up, open the extra shells and hand each pane its
  // history to replay.
  useEffect(() => {
    const saved = restore.current;
    if (!ready || !saved) return;
    restore.current = null;
    for (const p of saved.panes) if (p.id !== "t1") void openShell(p.id, p.startCwd);
    setReplay(saved.ran);
    setRan(saved.ran);
  }, [ready, openShell]);

  // The session goes to sessionStorage as it changes, so a reload lands
  // where the reader left off rather than on the starting files.
  useEffect(() => {
    if (!hydrated.current || restore.current) return;
    writeSession({ tree, panes, ran });
  }, [tree, panes, ran]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(t);
  }, [notice]);

  /** The rendered rectangle of every pane, for direction-aware focus and for
   *  telling which pane a drag is over. */
  const rects = useCallback((): Record<string, Rect> => {
    const out: Record<string, Rect> = {};
    stage.current?.querySelectorAll<HTMLElement>("[data-pane]").forEach((el) => {
      const r = el.getBoundingClientRect();
      out[el.dataset.pane ?? ""] = { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    return out;
  }, []);

  const paneCwd = (id: string) => cwdOf.current.get(id) ?? panes.find((p) => p.id === id)?.startCwd ?? HOME;

  /** A new terminal beside `fromId`, in its directory. */
  const addPane = useCallback(
    (fromId: string, dir: Dir) => {
      if (!canSplit) {
        setNotice(`Up to ${MAX_TERMINALS} terminals. Close one to open another.`);
        return;
      }
      // Refuse a split the pane cannot fit rather than producing one that
      // wraps every word of its prompt.
      const r = rects()[fromId];
      if (!tabbed && r && (dir === "row" ? r.width : r.height) < MIN_PANE[dir] * 2 + GUTTER) {
        setNotice("Not enough room to split this terminal. Resize it or split another.");
        return;
      }
      const n = (seq.current += 1);
      const id = `t${n}`;
      const startCwd = paneCwd(fromId);
      void openShell(id, startCwd);
      setPanes((p) => [...p, { id, title: `bash ${n}`, startCwd }]);
      setTree((t) => split(t, fromId, dir, id));
      setFocusId(id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- paneCwd reads refs and current panes
    [canSplit, tabbed, openShell, rects],
  );

  // The state setters are listed in the dependency arrays below because the
  // React Compiler's lint infers them as dependencies here (they are stable,
  // so nothing changes at runtime) and refuses to preserve the memoization
  // otherwise.
  const closePane = useCallback(
    (id: string) => {
      if (count <= 1) return;
      const idx = order.indexOf(id);
      const next = order[idx + 1] ?? order[idx - 1] ?? order[0];
      void closeShell(id);
      setTree((t) => remove(t, id));
      setPanes((p) => p.filter((x) => x.id !== id));
      setRan((r) => {
        const rest = { ...r };
        delete rest[id];
        return rest;
      });
      cwdOf.current.delete(id);
      paneRefs.current.delete(id);
      if (focusId === id) setFocusId(next);
    },
    [closeShell, count, focusId, order, setTree, setFocusId],
  );

  const movePane = useCallback(
    (id: string, dir: MoveDir) => {
      if (tabbed) {
        const idx = order.indexOf(id);
        const other = dir === "left" || dir === "up" ? order[idx - 1] : order[idx + 1];
        if (other) setTree((t) => swap(t, id, other));
        return;
      }
      const target = neighbor(id, dir, rects());
      if (!target) return;
      const edge: Edge = dir === "left" ? "left" : dir === "right" ? "right" : dir === "up" ? "top" : "bottom";
      setTree((t) => move(t, id, target, edge));
    },
    [tabbed, order, rects, setTree],
  );

  /** Which moves are open to a pane: along the strip in tabs, by geometry
   *  in panes. A menu asks as it opens. */
  const moves = useCallback(
    (id: string): Record<MoveDir, boolean> => {
      if (tabbed) {
        const idx = order.indexOf(id);
        return { left: idx > 0, right: idx < order.length - 1, up: false, down: false };
      }
      const r = rects();
      return {
        left: neighbor(id, "left", r) !== null,
        right: neighbor(id, "right", r) !== null,
        up: neighbor(id, "up", r) !== null,
        down: neighbor(id, "down", r) !== null,
      };
    },
    [tabbed, order, rects],
  );

  const swapNext = useCallback(
    (id: string) => {
      const idx = order.indexOf(id);
      const other = order[idx + 1] ?? order[idx - 1];
      if (other) setTree((t) => swap(t, id, other));
    },
    [order, setTree],
  );

  const focusDir = useCallback(
    (dir: MoveDir) => {
      const target = neighbor(focusId, dir, rects());
      if (target) setFocusId(target);
    },
    [focusId, rects, setFocusId],
  );

  /** Start over: reseed the files, clear every terminal, and reopen every
   *  extra shell at home. The layout is the reader's and stays. */
  const startOver = useCallback(async () => {
    setConfirmReset(false);
    setNotice(null);
    setRan({});
    setReplay({});
    cwdOf.current = new Map();
    setPanes((p) => p.map((x) => ({ ...x, startCwd: HOME })));
    setResetToken((n) => n + 1);
    await reset();
    // The reseed replaced the session's shells; reopen every extra one at
    // home so its next command does not land in a directory that is gone.
    for (const id of order) if (id !== "t1") void openShell(id, HOME);
  }, [openShell, order, reset]);

  /** Reset, asking first when a terminal has done work. */
  const handleReset = useCallback(() => {
    if (!anyRan) void startOver();
    else setConfirmReset(true);
  }, [anyRan, startOver]);

  /** Put a command on the focused terminal's prompt; nothing runs. */
  const compose = useCallback(
    (command: string) => {
      setPaletteOpen(false);
      const target = paneRefs.current.get(focusId) ?? paneRefs.current.get(order[0]);
      target?.compose(command);
    },
    [focusId, order, setPaletteOpen],
  );

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    paneRefs.current.get(focusId)?.focus();
  }, [focusId, setPaletteOpen]);

  const recordRan = useCallback((id: string, command: string) => {
    setRan((r) => ({ ...r, [id]: [...(r[id] ?? []), command].slice(-400) }));
  }, []);

  const renamePane = useCallback((id: string, title: string) => {
    const next = title.trim();
    if (next) setPanes((p) => p.map((x) => (x.id === id ? { ...x, title: next } : x)));
  }, []);

  /** A drag in the tab strip reorders the terminals. The split tree keeps
   *  its shape: the leaves are swapped into the new order, so switching back
   *  to Panes shows the same layout with the terminals rearranged. */
  const reorderTabs = useCallback(
    (next: TabDescriptor[]) => {
      setTree((t) => {
        let tree = t;
        const target = next.map((d) => d.id);
        for (let i = 0; i < target.length; i += 1) {
          const current = leaves(tree);
          if (current[i] === target[i] || !current.includes(target[i])) continue;
          tree = swap(tree, current[i], target[i]);
        }
        return tree;
      });
    },
    [setTree],
  );

  // ── Drag to rearrange ────────────────────────────────────────────────
  const dragHandlers = useCallback(
    (id: string): PaneDragHandlers => ({
      onPointerDown: (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id, startX: e.clientX, startY: e.clientY, active: false, target: null });
      },
      onPointerMove: (e) => {
        setDrag((d) => {
          if (!d || d.id !== id) return d;
          const active = d.active || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6;
          if (!active) return d;
          const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-pane]");
          const targetId = under?.dataset.pane;
          if (!under || !targetId || targetId === id) return { ...d, active, target: null };
          const r = under.getBoundingClientRect();
          const zone = zoneAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          return { ...d, active, target: { id: targetId, zone } };
        });
      },
      onPointerUp: () => {
        setDrag((d) => {
          if (d?.active && d.target) {
            const { id: target, zone } = d.target;
            setTree((t) => (zone === "center" ? swap(t, d.id, target) : move(t, d.id, target, zone)));
          }
          return null;
        });
      },
      onPointerCancel: () => setDrag(null),
    }),
    [setTree, setDrag],
  );

  useEffect(() => {
    if (!drag?.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrag(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drag?.active]);

  // ── Keyboard ─────────────────────────────────────────────────────────
  const onKeyDownCapture = (e: React.KeyboardEvent) => {
    if (!e.altKey) return;
    const shift = e.shiftKey;
    let handled = true;
    if (shift && e.key.toLowerCase() === "t") addPane(focusId, "row");
    else if (shift && e.key === "ArrowRight") addPane(focusId, "row");
    else if (shift && e.key === "ArrowDown") addPane(focusId, "col");
    else if (shift && e.key.toLowerCase() === "w") closePane(focusId);
    else if (!shift && e.key === "ArrowLeft") focusDir("left");
    else if (!shift && e.key === "ArrowRight") focusDir("right");
    else if (!shift && e.key === "ArrowUp") focusDir("up");
    else if (!shift && e.key === "ArrowDown") focusDir("down");
    else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const titleOf = (id: string) => panes.find((p) => p.id === id)?.title ?? id;
  const focusedTitle = titleOf(focusId);

  /** The terminals as tabs, for the strip the editor playgrounds use. */
  const tabDescriptors: TabDescriptor[] = order.map((id) => ({
    id,
    kind: "terminal",
    label: titleOf(id),
    icon: <Terminal size={12} aria-hidden="true" />,
    closeable: count > 1,
    renameable: true,
    renameDialogTitle: "Rename terminal",
    renameDialogDescription: "The name shown on the tab and in the terminal's title bar.",
  }));

  const renderLeaf = (id: string) => {
    const rec = panes.find((p) => p.id === id);
    if (!rec) return null;
    return (
      <TerminalPane
        key={id}
        ref={(handle) => {
          paneRefs.current.set(id, handle);
        }}
        id={id}
        title={rec.title}
        session={session}
        startCwd={rec.startCwd}
        focused={focusId === id}
        tabbed={tabbed}
        moves={() => moves(id)}
        canSwap={count > 1}
        canClose={count > 1}
        canSplit={canSplit}
        resetToken={resetToken}
        dropZone={drag?.active && drag.target?.id === id ? drag.target.zone : null}
        drag={dragHandlers(id)}
        onFocus={() => setFocusId(id)}
        onClose={() => closePane(id)}
        onSplit={(dir) => addPane(id, dir)}
        onMove={(dir) => movePane(id, dir)}
        onSwapNext={() => swapNext(id)}
        onRename={(title) => setPanes((p) => p.map((x) => (x.id === id ? { ...x, title } : x)))}
        onCwdChange={(cwd) => cwdOf.current.set(id, cwd)}
        onRan={(command) => recordRan(id, command)}
        replay={replay[id]}
      />
    );
  };

  return (
    <div className="playground-root" onKeyDownCapture={onKeyDownCapture}>
      {overlay.mounted && (
        <PlaygroundBootOverlay
          title="Bash"
          statusMessage={error ?? "Starting the shell…"}
          fraction={ready ? 1 : 0.6}
          error={Boolean(error)}
          className={overlay.fading ? "hidden" : ""}
        />
      )}

      <div className="playground-app">
        <header className="playground-header">
          <div className="logo">
            {!embedded && (
              <Link href="/" aria-label="Dataslope home" className="ds-logo-hover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/dataslope-logo-blue.svg" alt="Dataslope logo" className="brand-logo ds-logo-mark" />
              </Link>
            )}
            {!embedded && (
              <Select.Root
                value="bash"
                onValueChange={(value) => {
                  const next = PLAYGROUNDS.find((p) => p.id === value);
                  if (next && next.id !== "bash") router.push(next.href);
                }}
              >
                <Select.Trigger className="playground-switcher" aria-label="Switch playground">
                  {(() => {
                    const Icon = LANGUAGE_ICONS.bash;
                    const factor = LANGUAGE_ICON_SIZE_FACTOR.bash ?? 1;
                    return Icon ? (
                      <span className="playground-switcher-lang-icon" style={{ color: "var(--text)" }} aria-hidden="true">
                        <Icon size={Math.round(16 * factor)} />
                      </span>
                    ) : null;
                  })()}
                  <Select.Value className="playground-switcher-label">Bash</Select.Value>
                  <Select.Icon className="playground-switcher-icon">
                    <svg viewBox="0 0 12 12" width={10} height={10}>
                      <polyline points="2,4 6,8 10,4" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner className="playground-lang-switcher-positioner" sideOffset={6}>
                    <Select.Popup className="bui-select-popup playground-lang-switcher-popup">
                      {PLAYGROUNDS.map((p) => {
                        const Icon = LANGUAGE_ICONS[p.id];
                        const factor = LANGUAGE_ICON_SIZE_FACTOR[p.id] ?? 1;
                        return (
                          <Select.Item key={p.id} value={p.id} className="bui-select-item">
                            {Icon && (
                              <span className="bui-select-item-icon" aria-hidden="true">
                                <Icon size={Math.round(14 * factor)} />
                              </span>
                            )}
                            <Select.ItemText>{p.label}</Select.ItemText>
                          </Select.Item>
                        );
                      })}
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            )}
          </div>

          <div className="header-sep" />

          {!mobile && (
            <div className="bpg-layout" role="group" aria-label="Layout">
              <button
                type="button"
                className={`bpg-btn${layout === "split" ? " on" : ""}`}
                aria-pressed={layout === "split"}
                onClick={() => setLayout("split")}
                title="Terminals side by side, split any way you like"
              >
                <Columns2 size={14} aria-hidden="true" />
                <span className="bpg-btn-label">Panes</span>
              </button>
              <button
                type="button"
                className={`bpg-btn${layout === "tabs" ? " on" : ""}`}
                aria-pressed={layout === "tabs"}
                onClick={() => setLayout("tabs")}
                title="One terminal at a time, with tabs"
              >
                <PanelTop size={14} aria-hidden="true" />
                <span className="bpg-btn-label">Tabs</span>
              </button>
            </div>
          )}

          {/* One control for one more terminal: the button puts it beside the
              focused one, the chevron offers below as well. The chevron stays
              under Tabs, disabled, so choosing a layout does not move the
              buttons beside it. A phone adds terminals from its tab strip. */}
          {!mobile && (
            <div className="bpg-new" role="group" aria-label="Add a terminal">
              <button
                type="button"
                className="bpg-btn"
                onClick={() => addPane(focusId, "row")}
                disabled={!ready || !canSplit}
                title={canSplit ? `New terminal beside ${focusedTitle}` : `Up to ${MAX_TERMINALS} terminals`}
              >
                <Plus size={14} aria-hidden="true" />
                <span>New terminal</span>
              </button>
              <Menu.Root>
                <Menu.Trigger
                  className="bpg-btn bpg-new-where"
                  disabled={!ready || !canSplit || tabbed}
                  aria-label="Choose which side it opens on"
                  title={tabbed ? "Splitting is for the Panes layout" : "Choose which side it opens on"}
                >
                  <ChevronDown size={12} aria-hidden="true" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner sideOffset={6} align="end" className={menuStyles.positioner}>
                    <Menu.Popup className={menuStyles.popup}>
                      <Menu.Item className={menuStyles.item} onClick={() => addPane(focusId, "row")}>
                        <SplitSquareHorizontal strokeWidth={1.8} aria-hidden />
                        <span className={menuStyles.itemLabel}>
                          Split right
                          <span className={menuStyles.itemNote}>Alt+Shift+→</span>
                        </span>
                      </Menu.Item>
                      <Menu.Item className={menuStyles.item} onClick={() => addPane(focusId, "col")}>
                        <SplitSquareVertical strokeWidth={1.8} aria-hidden />
                        <span className={menuStyles.itemLabel}>
                          Split down
                          <span className={menuStyles.itemNote}>Alt+Shift+↓</span>
                        </span>
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </div>
          )}

          <button
            type="button"
            className="bpg-btn"
            onClick={handleReset}
            disabled={!ready}
            title="Start over with the starting files. Asks first when a terminal has done work."
            aria-label="Reset"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span className="bpg-btn-label">Reset</span>
          </button>

          <ThemePillToggle className="bpg-theme" />

          <Menu.Root>
            <Menu.Trigger className="bpg-btn bpg-more" aria-label="More" title="More">
              <MoreHorizontal size={16} aria-hidden="true" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={6} align="end" className={menuStyles.positioner}>
                <Menu.Popup className={menuStyles.popup}>
                  <Menu.Item className={menuStyles.item} disabled={!ready} onClick={() => setPaletteOpen(true)}>
                    <TerminalSquare strokeWidth={1.8} aria-hidden />
                    <span className={menuStyles.itemLabel}>
                      All commands
                      <span className={menuStyles.itemNote}>Fills the prompt. You press Enter.</span>
                    </span>
                  </Menu.Item>
                  <Menu.Item className={menuStyles.item} onClick={() => setAboutOpen(true)}>
                    <Info strokeWidth={1.8} aria-hidden />
                    <span className={menuStyles.itemLabel}>
                      About this shell
                      <span className={menuStyles.itemNote}>What is installed, and what it cannot do</span>
                    </span>
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </header>

        <h1 className="playground-sr-title">Bash Playground</h1>

        {/* Reset wipes the files and every terminal. With work done it asks
            first, as every editor playground does. */}
        <Dialog.Root open={confirmReset} onOpenChange={setConfirmReset}>
          <Dialog.Portal>
            <Dialog.Backdrop className="confirm-backdrop" />
            <Dialog.Popup className="confirm-popup" role="alertdialog">
              <Dialog.Title className="confirm-title">Start over?</Dialog.Title>
              <Dialog.Description className="confirm-desc">
                Resetting replaces the files with the starting set and clears every terminal ({everything.length}{" "}
                command{everything.length === 1 ? "" : "s"} so far). This can&apos;t be undone.
              </Dialog.Description>
              <div className="confirm-actions">
                <Dialog.Close className="confirm-btn confirm-btn-secondary">Cancel</Dialog.Close>
                <Dialog.Close className="confirm-btn confirm-btn-danger" onClick={() => void startOver()}>
                  Reset
                </Dialog.Close>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>

        <Dialog.Root open={aboutOpen} onOpenChange={setAboutOpen}>
          <Dialog.Portal>
            <Dialog.Backdrop className="confirm-backdrop" />
            <Dialog.Popup className="confirm-popup bpg-about">
              <Dialog.Title className="confirm-title">About this shell</Dialog.Title>
              <Dialog.Description className="confirm-desc">{BASH_ABOUT.shell}</Dialog.Description>
              <p className="bpg-about-label">Installed</p>
              <p className="bpg-about-list">
                {BASH_ABOUT.installed.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </p>
              <p className="bpg-about-label">Not here</p>
              <p className="bpg-about-list">
                {BASH_ABOUT.missing.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </p>
              <ul className="bpg-about-notes">
                {BASH_ABOUT.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <div className="confirm-actions">
                <Dialog.Close className="confirm-btn confirm-btn-secondary">Close</Dialog.Close>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>

        <div className={`playground-body bpg-body${drag?.active ? " dragging" : ""}`} ref={stage} data-layout={tabbed ? "tabs" : "split"} data-count={count}>
          {paletteOpen && (
            <>
              <button type="button" className="gitx-palette-backdrop" aria-label="Close the command list" onClick={closePalette} tabIndex={-1} />
              <div className="bpg-palette" role="dialog" aria-modal="true" aria-label="All commands">
                <BashCommandPalette tree={state.tree} dirs={state.dirs} onCompose={compose} onClose={closePalette} />
              </div>
            </>
          )}

          {tabbed && (
            <TabBar
              tabs={tabDescriptors}
              activeTabId={focusId}
              onSelectTab={setFocusId}
              onCloseTab={count > 1 ? closePane : undefined}
              onAddTab={ready && canSplit ? () => addPane(focusId, "row") : undefined}
              onRenameTab={renamePane}
              onReorderTabs={count > 1 ? reorderTabs : undefined}
              className="bpg-tabbar"
            />
          )}

          <div className="bpg-stage" data-focus={focusId}>
            <SplitView node={tree} renderLeaf={renderLeaf} onResize={(id, ratio) => setTree((t) => resize(t, id, ratio))} />
          </div>

          {notice && (
            <div className="bpg-notice" role="status">
              {notice}
            </div>
          )}
          {drag?.active && (
            <div className="bpg-drag-ghost" aria-hidden="true">
              {titleOf(drag.id)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
