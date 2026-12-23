import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, headline, INK, INK_SOFT, note } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { FIX_CODE, SAMPLE, SHOP } from "./data";
import { DiffListing, diffWidth, Drift, FileTab, Headline, lerp, Line, MiniStair, OK_INK, Tick } from "./parts";

const X = 96;
const SIZE = 24;
const ADDED_LINE = FIX_CODE.findIndex((l) => l.startsWith("+"));
const SX = 960;
const SW = 840;

/**
 * The fix, one added line again, in the query this time and not in the loop.
 * Beside it the staircase from the trace, all 401 steps of it, folds up into
 * a single query for the same shop, and the two responses are set side by
 * side, the same rows in both.
 */
export const FixScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("fix").from;
  const onceAt = n.word("fix", "ask once");
  const singleAt = n.word("fix", "a single query");
  const everyAt = n.word("fix", "every parcel with its arrival time");
  const shopAt = n.word("fix-same", "For the shop in that trace");
  const fourAt = n.word("fix-same", "four hundred and one queries");
  const oneAt = n.word("fix-same", "become one");
  const sameAt = n.word("fix-same", "the response is identical");
  const end = n.beat("fix-same").to;

  const top = y(282);
  const sTop = y(400);
  const sH = y(850) - sTop;
  const rTop = y(560);
  const fold = ease(frame, oneAt - 4, 34);
  const count = Math.max(SHOP.fix, Math.round(lerp(SHOP.release, SHOP.fix, fold)));

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={onceAt} level={-35} />
      <Sfx name="el-tap" at={singleAt} level={-34} />
      <Sfx name="el-whoosh" at={oneAt - 6} level={-35} />
      <Sfx name="el-chime" at={sameAt + 22} level={-35} />

      <Drift from={from} to={end + 30} scale={0.02}>
        <Headline lead="Ask once," turn="for every parcel." at={onceAt - 4} turnAt={everyAt - 2} size={72} />

        <FileTab x={X} top={top - 40} at={from} name="parcels.py">
          the fix
        </FileTab>
        <DiffListing
          lines={FIX_CODE}
          x={X}
          top={top}
          width={diffWidth(FIX_CODE, SIZE)}
          size={SIZE}
          at={from}
          signsAt={onceAt + 6}
          marks={[{ line: ADDED_LINE, at: singleAt, text: "joinedload(Parcel.estimate)" }]}
        />

        {/* ── The same shop's request ── */}
        <Line x={SX} y={top - 38} at={from + 10} size={22} color={INK_SOFT}>
          The shop in that trace
          <span style={{ opacity: ease(frame, shopAt, 10) }}>, with <Num>{SHOP.parcels}</Num> parcels</span>
        </Line>
        <MiniStair x={SX} y={sTop} w={SW} h={sH} at={from + 12} dur={50} fold={fold} />
        <div style={{ position: "absolute", right: 120, top: top + 8, textAlign: "right", opacity: ease(frame, fourAt - 6, 12) }}>
          <div style={{ ...headline(130), lineHeight: 0.95, color: count === 1 ? OK_INK : INK }}>
            <Num>{count}</Num>
          </div>
          <div style={{ ...note(28, INK), marginTop: 6 }}>{count === 1 ? "query" : "queries"}</div>
        </div>

        {/* ── The two responses, side by side ── */}
        {[
          { x: SX, title: <>From <Num>{SHOP.release}</Num> queries</> },
          { x: SX + 440, title: <>From one</> },
        ].map((t, k) => (
          <React.Fragment key={k}>
            <Line x={t.x} y={rTop - 44} at={sameAt - 14 + k * 5} size={24} color={INK_SOFT}>
              {t.title}
            </Line>
            {SAMPLE.map((p, i) => (
              <React.Fragment key={p.id}>
                <div
                  style={{ position: "absolute", left: t.x, top: rTop + i * 48, width: 400 * ease(frame, sameAt - 12 + k * 5 + i * 2, 14), height: 1, background: HAIRLINE, opacity: 0.4 }}
                />
                <Ink
                  at={sameAt - 10 + k * 5 + i * 3}
                  dur={12}
                  style={{ left: t.x, top: rTop + i * 48, height: 48, display: "flex", alignItems: "center", whiteSpace: "nowrap", ...note(24, INK) }}
                >
                  <span style={{ width: 70 }}>
                    <Num>{p.id}</Num>
                  </span>
                  <span style={{ width: 240 }}>{p.status}</span>
                  <span>{p.arrives}</span>
                </Ink>
              </React.Fragment>
            ))}
          </React.Fragment>
        ))}
        <Ink at={sameAt + 8} dur={16} style={{ left: SX, top: rTop + SAMPLE.length * 48 + 22, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 14 }}>
          <Tick at={sameAt + 20} size={32} />
          <span style={note(28, INK)}>
            Identical, all <Num>{SHOP.parcels}</Num> rows
          </span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
