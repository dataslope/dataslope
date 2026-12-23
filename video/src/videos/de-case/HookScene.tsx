import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BAR, body, HAIRLINE, headline, INK, INK_SOFT, label, note, PAPER, TABULAR } from "../../editorial/style";
import { ColumnRule, Ink } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { money, NIGHTS, SQL } from "./data";
import { Arrow, Drift, DRIFT_ORIGIN, Kicker, lineOf, Listing, MARK, OK_INK, RIGHT, SQL_AT, X0 } from "./parts";

// The app's orders and the warehouse's, a strip each, oldest change first.
const STRIP = { w: 270, h: 17, pitch: 28 };
const OLD = 7;
const NEW = 4;
const APP_X = 960;
const WH_X = RIGHT - STRIP.w;

/**
 * The prompt, with the app's orders and the warehouse's beside it, and what an
 * assistant wrote. The script's two halves are marked in the listing as they
 * are explained and drawn on the orders: find the
 * latest change already loaded, then append whatever changed after it. Then
 * the first nights go by without an error, the first one exact to the cent.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const appAt = n.word("hook", "the app's database");
  const whAt = n.word("hook", "the warehouse");
  const wroteAt = n.word("hook", "Here's what an assistant wrote");
  const shipAt = n.word("hook", "Would you ship it");
  const latestAt = n.word("hook-how", "the latest change");
  const loadedAt = n.word("hook-how", "already loaded");
  const appendAt = n.word("hook-how", "then appends every order");
  const afterAt = n.word("hook-how", "changed after that");
  const firstAt = n.word("hook-runs", "The first night");
  const centAt = n.word("hook-runs", "to the cent");
  const everyAt = n.word("hook-runs", "it runs every night");
  const errorAt = n.word("hook-runs", "without an error");
  const end = n.beat("hook-runs").to;

  const lines = SQL.append;
  const top = y(SQL_AT.y);
  const stripY = (i: number) => top + 14 + i * STRIP.pitch;
  const nightsTop = y(745);
  const nightX = (i: number) => X0 + i * 600;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={wroteAt + 6} level={-34} />
      <Sfx name="el-whoosh" at={appendAt + 6} level={-34} />
      <Sfx name="el-tap" at={errorAt} level={-33} />
      <Drift from={0} to={end + 30} origin={DRIFT_ORIGIN}>
        <Kicker at={-14}>The prompt</Kicker>
        <Ink at={n.beat("hook").from - 6} dur={26} style={{ left: 92, top: y(148), ...headline(58), whiteSpace: "nowrap" }}>
          Get our orders out of the app's database
        </Ink>
        <Ink at={n.word("hook", "and into the warehouse") - 4} dur={24} style={{ left: 92, top: y(148) + 64, ...headline(58), whiteSpace: "nowrap" }}>
          and into the warehouse, every night.
        </Ink>

        <Ink at={wroteAt} style={{ left: X0, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          What an assistant wrote
        </Ink>
        <Listing
          lines={lines}
          x={SQL_AT.x}
          top={top}
          width={SQL_AT.w}
          size={SQL_AT.size}
          at={wroteAt + 4}
          lineAt={lines.map((_, i) => wroteAt + 8 + i * 7)}
          marks={[
            { line: lineOf(lines, "coalesce"), at: latestAt },
            { line: 0, at: appendAt },
            { line: lineOf(lines, "WHERE"), at: afterAt },
          ]}
        />
        <Ink at={shipAt - 2} style={{ left: X0, top: y(612), ...body(46), color: INK, whiteSpace: "nowrap" }}>
          Would you ship it?
        </Ink>

        {/* What the script does: from the warehouse's latest change on. */}
        <Ink at={appAt} style={{ left: APP_X, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          The app's orders
        </Ink>
        <Ink at={whAt} style={{ left: WH_X, top: top - 38, ...label(23, INK), whiteSpace: "nowrap" }}>
          The warehouse's
        </Ink>
        {Array.from({ length: OLD + NEW }, (_, i) => {
          const fresh = i >= OLD;
          const appP = ease(frame, appAt + i * 3, 12);
          const whP = fresh ? ease(frame, appendAt + 6 + (i - OLD) * 9, 22) : ease(frame, whAt + i * 3, 12);
          const strip = (left: number, opacity: number, marked: boolean, color: string): React.CSSProperties => ({
            position: "absolute",
            left,
            top: stripY(i),
            width: STRIP.w,
            height: STRIP.h,
            borderRadius: 4,
            background: color,
            outline: marked ? `3px solid ${INK}` : undefined,
            outlineOffset: 2,
            // A strip on its way across keeps an edge against the one it left.
            boxShadow: fresh && whP > 0 && whP < 1 ? `0 0 0 3px ${PAPER}` : undefined,
            opacity,
          });
          return (
            <React.Fragment key={i}>
              <div style={strip(APP_X, appP, false, ds("blue", 200))} />
              {fresh ? <div style={strip(APP_X, ease(frame, loadedAt + 8 + (i - OLD) * 4, 10), false, BAR)} /> : null}
              <div style={strip(fresh ? APP_X + (WH_X - APP_X) * whP : WH_X, fresh ? (whP > 0 ? 1 : 0) : whP, i === OLD - 1 && frame >= latestAt, fresh ? BAR : ds("blue", 200))} />
            </React.Fragment>
          );
        })}
        <Arrow a={[WH_X - 14, stripY(OLD - 1) + STRIP.h / 2]} b={[APP_X + STRIP.w + 14, stripY(OLD - 1) + STRIP.h / 2]} at={loadedAt - 4} />
        <Ink at={latestAt} style={{ left: APP_X + STRIP.w, width: WH_X - APP_X - STRIP.w, top: stripY(OLD - 1) - 34, ...note(23), textAlign: "center", whiteSpace: "nowrap" }}>
          <span style={{ background: MARK, padding: "1px 8px 2px" }}>Latest change loaded</span>
        </Ink>
        <Ink at={afterAt} style={{ left: APP_X, top: stripY(OLD + NEW) + 8, ...note(23, INK_SOFT), whiteSpace: "nowrap" }}>
          Everything changed after it is appended
        </Ink>

        {/* The nights go by. */}
        <div style={{ position: "absolute", left: X0, top: nightsTop - 26, width: (RIGHT - X0) * ease(frame, firstAt - 6, 20), height: 1, background: HAIRLINE }} />
        {NIGHTS.map((night, i) => {
          const at = i === 0 ? firstAt : everyAt + (i - 1) * 14;
          return (
            <React.Fragment key={i}>
              {i ? <ColumnRule x={nightX(i) - 44} top={nightsTop + 6} height={112} at={at} /> : null}
              <Ink at={at} style={{ left: nightX(i), top: nightsTop, ...label(28, INK), whiteSpace: "nowrap" }}>
                Night {i + 1}
              </Ink>
              <Ink at={i === 0 ? firstAt + 20 : at + 6} style={{ left: nightX(i), top: nightsTop + 46, ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
                {i === 0 ? (
                  <>
                    <span style={{ ...TABULAR, color: INK }}>{money(night.append.total)}</span> in both
                  </>
                ) : (
                  "Loaded at 2:00"
                )}
              </Ink>
              <Ink at={errorAt + i * 5} style={{ left: nightX(i), top: nightsTop + 86, ...note(24, OK_INK), whiteSpace: "nowrap", display: "flex", gap: 10, alignItems: "center" }}>
                <Tick at={errorAt + i * 5} size={22} />
                No errors
              </Ink>
            </React.Fragment>
          );
        })}
        {/* The total both databases agree on, marked as it is said. */}
        <div style={{ position: "absolute", left: nightX(0), top: nightsTop + 78, width: 176 * ease(frame, centAt, 12), height: 3, background: OK_INK }} />
      </Drift>
    </AbsoluteFill>
  );
};
