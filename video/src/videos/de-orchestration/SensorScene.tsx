import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, INK, INK_SOFT, PAPER, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Cross, Drift, lineOf, listingHeight, MARK, MARK_OK, OK_INK, PyListing, TaskBox, X0 } from "./parts";

/** The page's sensor, with the bucket the Pipelines page's version names: an
 *  S3KeySensor needs a bucket_name or a full s3:// URL, and the page's has
 *  neither. */
const SENSOR = [
  "wait_for_export = S3KeySensor(",
  '    task_id="wait_for_export",',
  '    bucket_name="data-lake",',
  '    bucket_key="exports/{{ ds }}/orders.parquet",',
  '    mode="reschedule",',
  "    poke_interval=300,",
  "    timeout=7200,",
  ")",
];
const SENSOR_Y = 330;
const CODE_X = 1050;
const SLOTS = 4;
const LANE_X0 = 250;
const LANE_X1 = 1000;
/** A waiting sensor, in the page's grey of a thing not doing work. */
const WAIT = `color-mix(in srgb, ${INK_SOFT} 30%, ${PAPER})`;

/**
 * Question 11. A sensor polls a condition (has the file landed?) and blocks
 * until it is true or times out. A pool of four worker slots drawn twice:
 * polling in place, the sensors hold every slot while they wait and the real
 * work queues; releasing the slot between checks, each check takes one for a
 * moment and gives it back, and the work runs between. The page's sensor
 * checks every 300 seconds and gives up after 7,200. Then one step further:
 * one process does all the watching, so no slot is held. Airflow's names for
 * the three (poke, reschedule, deferrable) are small, beside each.
 */
export const SensorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("sensor").from;
  const qAt = n.word("sensor", "Question eleven");
  const textAt = n.word("sensor", "How should a pipeline wait");
  const sensAt = n.word("sensor-def", "A sensor is a task that polls a condition");
  const fileAt = n.word("sensor-def", "whether a file has landed");
  const blocksAt = n.word("sensor-def", "blocks until it's true");
  const timesAt = n.word("sensor-def", "or it times out");
  const pokeAt = n.word("sensor-poke", "If it polls in place");
  const holdsAt = n.word("sensor-poke", "holds a worker slot the whole time it waits");
  const fillAt = n.word("sensor-pool", "Fill the pool with waiting sensors");
  const nothingAt = n.word("sensor-pool", "nothing else can run");
  const resAt = n.word("sensor-release", "release the slot between checks");
  const fiveAt = n.word("sensor-every", "looks every five minutes");
  const twoAt = n.word("sensor-every", "gives up after two hours");
  const watchAt = n.word("sensor-watch", "one process watch for every sensor");
  const noneAt = n.word("sensor-watch", "none of them holds a slot");
  const end = n.beat("sensor-watch").to;

  const laneH = h(28);
  const laneGap = h(8);
  const pokeTop = y(522);
  const CODE_TOP = y(286);
  /** The top of a note beside a line of the listing. */
  const lineH = listingHeight(2, 24) - listingHeight(1, 24);
  const besideLine = (text: string) => CODE_TOP + (listingHeight(1, 24) - lineH) / 2 + lineOf(SENSOR, text) * lineH + 6;
  const resTop = y(736);
  const laneY = (top: number, i: number) => top + i * (laneH + laneGap);
  const W = LANE_X1 - LANE_X0;
  // Checking, in frames: a radar ping on the sensor box every 20 frames.
  const ping = ((frame - sensAt) % 20) / 20;

  // Reschedule: each lane runs work, with a sensor's quick check now and then.
  const resLane = (i: number) => {
    const blocks: { x0: number; x1: number; kind: "task" | "check" }[] = [];
    let x = 0;
    let k = i;
    while (x < W) {
      const len = 90 + ((k * 53) % 70);
      blocks.push({ x0: x, x1: Math.min(W, x + len), kind: "task" });
      x += len + 6;
      if (x < W - 20) {
        blocks.push({ x0: x, x1: x + 12, kind: "check" });
        x += 18;
      }
      k += 3;
    }
    return blocks;
  };

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={sensAt + 2} level={-36} />
      <Sfx name="el-whoosh" at={holdsAt} level={-37} />
      <Sfx name="el-scratch" at={nothingAt + 2} level={-34} />
      <Sfx name="el-sprinkle" at={resAt + 4} level={-35} />
      <Sfx name="el-chime" at={watchAt} level={-36} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={11} at={qAt - 4} textAt={textAt - 4} size={56}>
          How should a pipeline wait for something without tying up a worker?
        </QuestionCard>

        {/* A sensor. */}
        <TaskBox cx={X0 + 120} cy={y(SENSOR_Y)} w={240} h={h(50)} at={sensAt} mono size={24}>
          wait_for_export
        </TaskBox>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {frame >= sensAt + 4 && frame < resAt ? (
            <rect
              x={X0 - 8 * ping}
              y={y(SENSOR_Y) - h(25) - 8 * ping}
              width={240 + 16 * ping}
              height={h(50) + 16 * ping}
              rx={14}
              fill="none"
              stroke={INK_SOFT}
              strokeWidth={2}
              opacity={1 - ping}
            />
          ) : null}
        </svg>
        <Note at={sensAt + 4} x={X0 + 266} y={y(SENSOR_Y) - 16}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            A sensor polls: <span style={{ opacity: ease(frame, fileAt, 10) }}>“has the file landed?”</span>
          </span>
        </Note>
        <Note at={blocksAt} x={X0 + 266} y={y(SENSOR_Y) + h(24)}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
            Blocks until true<span style={{ opacity: ease(frame, timesAt, 10) }}>, or times out</span>
          </span>
        </Note>

        {/* The page's sensor. */}
        <PyListing
          lines={SENSOR}
          x={CODE_X}
          top={CODE_TOP}
          width={750}
          size={24}
          at={sensAt + 6}
          marks={[
            { line: lineOf(SENSOR, "bucket_name"), at: fileAt, out: pokeAt },
            { line: lineOf(SENSOR, "bucket_key"), at: fileAt, out: pokeAt },
            { line: lineOf(SENSOR, 'mode="reschedule"'), at: resAt, color: MARK_OK },
            { line: lineOf(SENSOR, "poke_interval"), at: fiveAt },
            { line: lineOf(SENSOR, "timeout"), at: twoAt },
          ].map((m) => ({ color: MARK, ...m }))}
        />
        {/* What its two numbers mean, each beside its line. */}
        {[
          { line: "poke_interval", at: fiveAt + 4, text: "A check every 5 minutes" },
          { line: "timeout", at: twoAt + 4, text: "Gives up after 2 hours" },
        ].map((s) => (
          <Note key={s.line} at={s.at} x={CODE_X + 370} y={besideLine(s.line)}>
            <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>{s.text}</span>
          </Note>
        ))}

        {/* Poke mode: four slots, four sensors waiting in them. */}
        <Note at={pokeAt} x={X0} y={pokeTop - h(46)}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Polling in place <span style={{ ...label(23, INK_SOFT) }}>· poke mode in Airflow · a pool of 4 worker slots</span>
          </span>
        </Note>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, pokeAt, 10) }}>
          {Array.from({ length: SLOTS }, (_, i) => {
            const at = i === 0 ? holdsAt : fillAt + (i - 1) * 4;
            const p = ease(frame, at, 24);
            return (
              <g key={i}>
                <rect x={LANE_X0} y={laneY(pokeTop, i)} width={W} height={laneH} rx={4} fill="none" stroke={INK_SOFT} strokeWidth={1.2} opacity={0.6} />
                <rect x={LANE_X0} y={laneY(pokeTop, i)} width={W * p} height={laneH} rx={4} fill={WAIT} stroke={INK_SOFT} strokeWidth={1.4} />
              </g>
            );
          })}
          {/* The real work, queued. */}
          {Array.from({ length: 3 }, (_, i) => (
            <rect
              key={i}
              x={X0 + i * 34}
              y={laneY(pokeTop, 1) + 4}
              width={26}
              height={laneH * 1.6}
              rx={4}
              fill={BAR}
              opacity={0.85 * ease(frame, fillAt + 10 + i * 3, 8)}
              stroke={ACCENT}
              strokeWidth={ease(frame, nothingAt, 8) * 3}
            />
          ))}
        </svg>
        {Array.from({ length: SLOTS }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: LANE_X0 + 14,
              top: laneY(pokeTop, i) + laneH / 2 - 13,
              ...label(22, INK),
              fontWeight: 500,
              whiteSpace: "nowrap",
              opacity: ease(frame, (i === 0 ? holdsAt : fillAt + (i - 1) * 4) + 10, 10),
            }}
          >
            sensor, waiting
          </div>
        ))}
        <div style={{ position: "absolute", left: X0, top: laneY(pokeTop, 0) + 3, ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, fillAt + 10, 10) }}>Queued</div>
        {frame >= nothingAt + 2 ? (
          <div style={{ position: "absolute", left: X0 + 100, top: laneY(pokeTop, 1) + laneH * 0.8 - 9 }}>
            <Cross at={nothingAt + 2} size={24} />
          </div>
        ) : null}
        <Note at={nothingAt} x={LANE_X1 + 20} y={laneY(pokeTop, 3) - 2}>
          <span style={{ ...note(24, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>Nothing else can run</span>
        </Note>

        {/* Reschedule mode: a check takes a slot for a moment and gives it back. */}
        <Note at={resAt} x={X0} y={resTop - h(46)}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Releasing the slot between checks <span style={{ ...label(23, INK_SOFT) }}>· reschedule mode in Airflow</span>
          </span>
        </Note>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, resAt, 10) }}>
          {Array.from({ length: SLOTS }, (_, i) => (
            <g key={i}>
              <rect x={LANE_X0} y={laneY(resTop, i)} width={W} height={laneH} rx={4} fill="none" stroke={INK_SOFT} strokeWidth={1.2} opacity={0.6} />
              {resLane(i).map((b, k) => {
                const p = ease(frame, resAt + 4 + (b.x0 / W) * 40, 8);
                return (
                  <rect
                    key={k}
                    x={LANE_X0 + b.x0}
                    y={laneY(resTop, i) + (b.kind === "check" ? 0 : 2)}
                    width={(b.x1 - b.x0) * p}
                    height={b.kind === "check" ? laneH : laneH - 4}
                    rx={3}
                    fill={b.kind === "check" ? WAIT : BAR}
                    stroke={b.kind === "check" ? INK_SOFT : undefined}
                    strokeWidth={1.4}
                    opacity={b.kind === "check" ? 1 : 0.85}
                  />
                );
              })}
            </g>
          ))}
        </svg>
        <Note at={resAt + 30} x={LANE_X1 + 20} y={laneY(resTop, 0) - 2}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>Grey: a check, then the slot is given back</span>
        </Note>
        <Note at={resAt + 40} x={LANE_X1 + 20} y={laneY(resTop, 1) + 4}>
          <span style={{ ...label(22, INK), whiteSpace: "nowrap" }}>Blue: real work, running between</span>
        </Note>
        <Note at={watchAt} x={LANE_X1 + 20} y={laneY(resTop, 2) + 2}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Or one process watches for every sensor
            <span style={{ opacity: ease(frame, noneAt, 10) }}>: <span style={{ color: OK_INK }}>no slot held</span></span>
          </span>
        </Note>
        <Note at={noneAt + 6} x={LANE_X1 + 20} y={laneY(resTop, 3) + 4}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>Deferrable sensors in Airflow, watched by its triggerer</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
