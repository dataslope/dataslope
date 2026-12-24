"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Select } from "@base-ui/react/select";
import {
  ChevronDown,
  Code2,
  Database,
  Globe,
  ListChecks,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { Ripple } from "@/components/ui/ripple";
import { ButtonGroup } from "@/components/ui/button-group";
import type { IconType } from "react-icons";
import {
  LANGUAGE_ICONS,
  LANGUAGE_ICON_SIZE_FACTOR,
} from "../languageIcons";
import {
  HOME_SELECT_ITEM,
  HOME_SELECT_POPUP,
  HOME_SELECT_TRIGGER,
  HomeSelectBeam,
} from "./homeSelect";
import {
  CODE_CHALLENGES,
  CONCEPT_QUESTIONS,
  SQL_CHALLENGES,
  WEB_CODE_BLOCKS,
  type HomeCodeChallenge,
  type HomeSqlChallenge,
  type HomeWebBlock,
} from "./challenges";
import styles from "./HeroInteractive.module.css";

// The editor/runtime-backed cards are heavy (CodeMirror + a WASM runtime), so
// they're code-split and rendered client-only, only the active tab mounts.
// The fallback renders inside the RippleFrame, on top of the ripple halo, so
// its fill must be fully opaque (the page-surface token, not a translucent
// tint), otherwise the rings show through while a tab's card loads.
const CardLoading = () => (
  <div className={styles.loading}>
    <Loader2
      className={styles.loadingIcon}
      aria-hidden="true"
    />
    Loading…
  </div>
);

const MdxChallengeCard = dynamic(() => import("../MdxChallengeCard"), {
  ssr: false,
  loading: CardLoading,
});
const SqlChallengeCard = dynamic(() => import("../SqlChallengeCard"), {
  ssr: false,
  loading: CardLoading,
});
const MdxCodeBlock = dynamic(() => import("../MdxCodeBlock"), {
  ssr: false,
  loading: CardLoading,
});
const MultipleChoiceQuestion = dynamic(
  () => import("../multipleChoice/MultipleChoiceQuestion"),
  { ssr: false, loading: CardLoading },
);

type TabId = "code" | "sql" | "web" | "mcq";

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "code", label: "Programming", icon: Code2 },
  { id: "sql", label: "SQL", icon: Database },
  { id: "web", label: "Web", icon: Globe },
  { id: "mcq", label: "Multiple Choice", icon: ListChecks },
];

function OptionIcon({ id }: { id: string }) {
  const Icon: IconType | undefined = LANGUAGE_ICONS[id];
  if (!Icon) return null;
  const factor = LANGUAGE_ICON_SIZE_FACTOR[id] ?? 1;
  return (
    <span className={styles.glyph} aria-hidden="true">
      <Icon size={Math.round(16 * factor)} />
    </span>
  );
}

/** A compact Base UI Select styled to echo the playground language switcher. */
function PickerSelect({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string; iconId: string }[];
}) {
  const active = options.find((o) => o.value === value);
  return (
    <div className={styles.picker}>
      <span className={styles.pickerLabel}>
        {label}
      </span>
      <Select.Root
        value={value}
        onValueChange={(next) => {
          if (next != null) onValueChange(next);
        }}
      >
        {/* ShimmerButton trigger; background tracks the page surface
            (--color-fd-background) so it reads as part of the page. */}
        <Select.Trigger
          aria-label={label}
          className={`${styles.trigger} ${HOME_SELECT_TRIGGER}`}
        >
          {active && <OptionIcon id={active.iconId} />}
          {/* Explicit label: a bare <Select.Value/> shows the raw value. */}
          <Select.Value className={styles.value}>
            {active?.label ?? value}
          </Select.Value>
          <Select.Icon className={styles.chevron}>
            <ChevronDown size={14} />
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
              {options.map((o) => (
                <Select.Item
                  key={o.value}
                  value={o.value}
                  className={HOME_SELECT_ITEM}
                >
                  <OptionIcon id={o.iconId} />
                  <Select.ItemText>{o.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

/** Centered row wrapper for a panel's picker / control strip. The z-index lifts
 *  it above the RippleFrame's ripple (a later sibling that would otherwise
 *  paint its rings over these opaque controls). */
function ControlRow({ children }: { children: React.ReactNode }) {
  return <div className={styles.controls}>{children}</div>;
}

/**
 * Wraps a preview card with a Ripple centered on it and sized from its
 * shorter edge — a soft halo, re-sized as the card's measured box changes.
 */
function RippleFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Shorter edge keeps the halo subtle; fall back until the card is measured.
  const NUM_CIRCLES = 7;
  const shortEdge = Math.min(box.w, box.h) || 360;
  const maxCircle = Math.round(shortEdge * 1.25);
  const mainCircleSize = Math.round(maxCircle * 0.42);
  const circleGap = Math.round((maxCircle - mainCircleSize) / (NUM_CIRCLES - 1));

  return (
    <div ref={ref} className={styles.rippleFrame}>
      {/* Largest-circle-sized box centered on the card. No overflow clip —
          the rings spill slightly; <main>'s `overflow-x: clip` protects the
          page. */}
      <div
        className={styles.rippleLayer}
        style={{ width: maxCircle, height: maxCircle }}
      >
        {/* Drop the Ripple's built-in mask (it would hide the rings); they
            fade via their own decreasing opacity. */}
        <Ripple
          className={styles.ripple}
          mainCircleOpacity={0.26}
          mainCircleSize={mainCircleSize}
          circleGap={circleGap}
          numCircles={NUM_CIRCLES}
        />
      </div>
      <div className={styles.rippleContent}>{children}</div>
    </div>
  );
}

function CodeChallengePanel() {
  const [adapterId, setAdapterId] = useState<string>("python");
  const challenge =
    CODE_CHALLENGES.find((c) => c.adapter === adapterId) ?? CODE_CHALLENGES[0];
  return (
    <div className={styles.panel}>
      <ControlRow>
        <PickerSelect
          label="Language"
          value={adapterId}
          onValueChange={setAdapterId}
          options={CODE_CHALLENGES.map((c: HomeCodeChallenge) => ({
            value: c.adapter,
            label: c.label,
            iconId: c.adapter,
          }))}
        />
      </ControlRow>
      <RippleFrame>
        <MdxChallengeCard
          key={challenge.adapter}
          adapter={challenge.adapter}
          title={challenge.title}
          instructions={challenge.instructions}
          files={challenge.files}
          entryFilename={challenge.entryFilename}
          tests={challenge.tests}
        />
      </RippleFrame>
    </div>
  );
}

function SqlChallengePanel() {
  const [dialect, setDialect] = useState<string>("postgres");
  const challenge =
    SQL_CHALLENGES.find((c) => c.dialect === dialect) ?? SQL_CHALLENGES[0];
  return (
    <div className={styles.panel}>
      <ControlRow>
        <PickerSelect
          label="Dialect"
          value={dialect}
          onValueChange={setDialect}
          options={SQL_CHALLENGES.map((c: HomeSqlChallenge) => ({
            value: c.dialect,
            label: c.label,
            iconId: c.dialect,
          }))}
        />
      </ControlRow>
      <RippleFrame>
        <SqlChallengeCard
          key={challenge.dialect}
          dialect={challenge.dialect}
          title={challenge.title}
          instructions={challenge.instructions}
          initSql={challenge.initSql}
          starterCode={challenge.starterCode}
          solutionSql={challenge.solutionSql}
          tables={challenge.tables}
          tests={challenge.tests}
        />
      </RippleFrame>
    </div>
  );
}

function WebPanel() {
  const [flavor, setFlavor] = useState<string>("web");
  const block =
    WEB_CODE_BLOCKS.find((b) => b.flavor === flavor) ?? WEB_CODE_BLOCKS[0];
  return (
    <div className={styles.panel}>
      <ControlRow>
        <PickerSelect
          label="Flavor"
          value={flavor}
          onValueChange={setFlavor}
          options={WEB_CODE_BLOCKS.map((b: HomeWebBlock) => ({
            value: b.flavor,
            label: b.label,
            iconId: b.adapter,
          }))}
        />
      </ControlRow>
      <RippleFrame>
        <MdxCodeBlock
          key={block.flavor}
          adapter={block.adapter}
          files={block.files}
          entryFilename={block.entryFilename}
          tailwind={block.tailwind}
        />
      </RippleFrame>
    </div>
  );
}

function McqPanel() {
  const [index, setIndex] = useState(0);
  return (
    <div className={styles.panel}>
      {/* Numbered button group (shadcn) to pick which question to try. */}
      <ControlRow>
        <ButtonGroup aria-label="Choose a question">
          {CONCEPT_QUESTIONS.map((_, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                aria-label={`Question ${i + 1}`}
                aria-pressed={active}
                onClick={() => setIndex(i)}
                className={active ? styles.question : styles.questionPlain}
              >
                {i + 1}
              </button>
            );
          })}
        </ButtonGroup>
      </ControlRow>
      <RippleFrame>
        <MultipleChoiceQuestion
          key={index}
          markdown={CONCEPT_QUESTIONS[index]}
          badge="Concept Check"
        />
      </RippleFrame>
    </div>
  );
}

export function HeroInteractive() {
  const [tab, setTab] = useState<TabId>("code");

  return (
    <div className={styles.hero}>
      {/* Tab bar; margins give the underline room and keep wrapped rows from
          crowding on narrow screens. */}
      <div className={styles.tabs}>
        {TABS.map((t) => {
          const active = t.id === tab;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={active ? styles.tabActive : styles.tab}
            >
              <Icon size={16} aria-hidden="true" />
              {t.label}
              {/* Active-item underline, desktop only (mobile's bold label
                  already marks it); the shared layoutId slides it between tabs. */}
              {active && (
                <motion.span
                  layoutId="hero-tab-underline"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className={styles.tabUnderline}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active panel; each preview wraps its card in a <RippleFrame>. */}
      <div>
        {tab === "code" && <CodeChallengePanel />}
        {tab === "sql" && <SqlChallengePanel />}
        {tab === "web" && <WebPanel />}
        {tab === "mcq" && <McqPanel />}
      </div>
    </div>
  );
}
