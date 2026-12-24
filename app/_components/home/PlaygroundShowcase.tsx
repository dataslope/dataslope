"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown, SquareTerminal } from "lucide-react";
import { Select } from "@base-ui/react/select";
import Link from "../Link";
import { PLAYGROUNDS } from "../playgrounds";
import { LANGUAGE_ICONS, LANGUAGE_ICON_SIZE_FACTOR } from "../languageIcons";
import { EmbeddedPlayground } from "./EmbeddedPlayground";
import {
  HOME_SELECT_ITEM,
  HOME_SELECT_POPUP,
  HOME_SELECT_TRIGGER,
  HomeSelectBeam,
} from "./homeSelect";
import styles from "./PlaygroundShowcase.module.css";

const SQL_IDS = new Set(["postgres", "sqlite", "duckdb"]);

function languageName(id: string): string {
  const label = PLAYGROUNDS.find((p) => p.id === id)?.label ?? id;
  return label.replace(/\s+Playground$/, "");
}

function playgroundHref(id: string): string {
  return PLAYGROUNDS.find((p) => p.id === id)?.href ?? `/playground/${id}`;
}

function PlaygroundGlyph({ id }: { id: string }) {
  const Icon = LANGUAGE_ICONS[id];
  if (!Icon) return null;
  const factor = LANGUAGE_ICON_SIZE_FACTOR[id] ?? 1;
  return (
    <span className={styles.glyph} aria-hidden="true">
      <Icon size={Math.round(18 * factor)} />
    </span>
  );
}

/** The playground language picker, lifted out of the embedded playground so it
 *  sits on the page itself (below the heading) rather than inside the iframe. */
function PlaygroundSwitcher({
  value,
  onValueChange,
}: {
  value: string;
  onValueChange: (id: string) => void;
}) {
  const active = PLAYGROUNDS.find((p) => p.id === value);
  return (
    <Select.Root
      value={value}
      onValueChange={(next) => {
        if (next != null) onValueChange(next);
      }}
    >
      <Select.Trigger
        aria-label="Switch playground"
        className={`${styles.trigger} ${HOME_SELECT_TRIGGER}`}
      >
        {active && <PlaygroundGlyph id={active.id} />}
        <Select.Value className={styles.value}>
          {active?.label ?? value}
        </Select.Value>
        <Select.Icon className={styles.chevron}>
          <ChevronDown size={16} />
        </Select.Icon>
        <HomeSelectBeam />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className={styles.positioner}
        >
          <Select.Popup className={`${styles.popup} ${HOME_SELECT_POPUP}`}>
            {PLAYGROUNDS.map((p) => (
              <Select.Item key={p.id} value={p.id} className={HOME_SELECT_ITEM}>
                <PlaygroundGlyph id={p.id} />
                <Select.ItemText>{p.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

/** "Try the playground" section: a centered language switcher, the embedded
 *  playground for the selected language, copy that follows the selection, and
 *  a link to the full page. */
export function PlaygroundShowcase() {
  const [playgroundId, setPlaygroundId] = useState("postgres");
  // Connector hover is driven by the link itself, so line and dot react
  // together and revert together.
  const [linkHover, setLinkHover] = useState(false);
  const name = languageName(playgroundId);
  const isSql = SQL_IDS.has(playgroundId);

  const subtitle = isSql
    ? `A full in-browser SQL workbench, query, edit schemas, and explore sample databases. Pick any language from the switcher below.`
    : playgroundId === "git"
      ? `A real shell and a real repository in the tab, run Git commands and watch the working tree, index, and commit graph move. Pick any language from the switcher below.`
      : playgroundId === "bash"
        ? `A real shell in the tab, split it into terminals that share one filesystem and try any command without touching your machine. Pick any language from the switcher below.`
        : `A full in-browser ${name} playground, write and run real ${name} instantly. Pick any language from the switcher below.`;

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Try the playground</h2>
        <p className={styles.lead}>{subtitle}</p>
      </div>

      {/* Switcher lives on the page (not inside the iframe), centered below the
          heading with ample spacing. */}
      <div className={styles.switcher}>
        <PlaygroundSwitcher
          value={playgroundId}
          onValueChange={setPlaygroundId}
        />
      </div>

      <div
        className={`ds-striped-shell ds-striped-shell-blue-hover ${styles.shell}`}
      >
        <EmbeddedPlayground playgroundId={playgroundId} label={name} />
      </div>

      {/* Connector from the playground's bottom center down to a dot above
          the link; tracks the link's color and extends only while the link
          is hovered. */}
      <div className={styles.footer}>
        <div className={styles.connector} aria-hidden="true">
          <span
            className={`${styles.line} ${linkHover ? styles.lineHover : styles.lineIdle}`}
          />
          <span
            className={`${styles.dot} ${linkHover ? styles.dotHover : styles.dotIdle}`}
          />
        </div>
        <Link
          href={playgroundHref(playgroundId)}
          onMouseEnter={() => setLinkHover(true)}
          onMouseLeave={() => setLinkHover(false)}
          className={styles.openLink}
        >
          <SquareTerminal size={18} aria-hidden="true" />
          <span>Open the {name} playground</span>
          <ArrowRight
            size={18}
            className={styles.openArrow}
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
