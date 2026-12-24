import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Drift, Flow, Node, OK, OK_INK, Pill, pulse, X0 } from "./parts";

const LAYER_X = 470;
const LAYER_W = 400;
const SERVE_X = 980;
const SERVE_W = 250;
const NOTE_X = 1300;

/**
 * Question 8. Lambda on top: events split into a batch layer and a speed
 * layer, each carrying its own copy of the logic, merged by a serving layer.
 * Kappa underneath: one streaming job reading the event log, and history
 * reprocessed by replaying the log from its start through the same code, in
 * a second copy of the job that writes a new table; readers switch to it once
 * it catches up. Then when each fits, with "batch semantics" and the
 * two terms it rests on defined.
 */
export const LambdaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("lambda").from;
  const qAt = n.word("lambda", "Question eight");
  const textAt = n.word("lambda", "What is a Lambda versus Kappa");
  const twoAt = n.word("lambda", "Lambda runs two paths side by side");
  const batchAt = n.word("lambda", "a batch layer");
  const accurateAt = n.word("lambda", "accurate over all of history");
  const speedAt = n.word("lambda", "a speed layer");
  const servingAt = n.word("lambda", "A serving layer merges them");
  const costAt = n.word("lambda", "The cost");
  const twiceAt = n.word("lambda", "written twice");
  const stepAt = n.word("lambda", "kept in step");
  const kappaAt = n.word("kappa", "Kappa keeps one streaming path");
  const reprocessAt = n.word("kappa", "To reprocess history");
  const replayAt = n.word("kappa", "replay the event log");
  const kafkaAt = n.word("kappa", "in Kafka say");
  const sameAt = n.word("kappa", "through the same code");
  const copyAt = n.word("kappa-copy", "a second copy of the job");
  const tableAt = n.word("kappa-copy", "writing a new table");
  const switchAt = n.word("kappa-copy", "switch readers over");
  const catchAt = n.word("kappa-copy", "once it catches up");
  const simplerAt = n.word("kappa-when", "Kappa is simpler");
  const semanticsAt = n.word("kappa-when", "handle batch semantics");
  const reachesAt = n.word("kappa-when", "the log reaches back far enough");
  const meansAt = n.word("kappa-batch", "Batch semantics means");
  const windowsAt = n.word("kappa-batch", "event-time windows");
  const onceAt = n.word("kappa-batch", "exactly-once results");
  const fallbackAt = n.word("kappa-fallback", "Lambda is the fallback");
  const end = n.beat("kappa-fallback").to;

  // Lambda.
  const bY = y(340);
  const sY = y(480);
  const LH = 92;
  const eY = (bY + sY + LH) / 2 - 42;
  const serveY = (bY + sY + LH) / 2 - 46;
  const ev = { x: X0, w: 220 };
  // Kappa: the live job on top, the reprocessing copy under it.
  const kY = y(670);
  const KH = 92;
  const log = { x: X0, w: 260 };
  const job = { x: LAYER_X + 40, w: 330 };
  const V2H = 76;
  const v2Y = kY + KH + h(46);
  const v2Mid = v2Y + V2H / 2;
  const newTable = { x: SERVE_X, w: SERVE_W };

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={batchAt} level={-31} />
      <Sfx name="el-pop" at={speedAt} level={-31} />
      <Sfx name="el-pop" at={servingAt} level={-31} />
      <Sfx name="el-tap" at={twiceAt} level={-30} />
      <Sfx name="el-pop" at={kappaAt + 4} level={-31} />
      <Sfx name="el-whoosh" at={replayAt + 2} level={-32} />
      <Sfx name="el-pop" at={copyAt} level={-32} />
      <Sfx name="el-pop" at={tableAt} level={-32} />
      <Sfx name="el-whoosh" at={switchAt + 2} level={-33} />
      <Sfx name="el-tap" at={simplerAt} level={-31} />
      <Sfx name="el-tap" at={fallbackAt} level={-31} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={8} at={qAt - 4} textAt={textAt - 4} size={62}>
          What is a Lambda versus Kappa architecture?
        </QuestionCard>

        {/* Lambda: two paths, merged. */}
        <Note at={twoAt} x={X0} y={bY - h(4)}>
          <span style={{ ...label(32, INK), fontWeight: 500 }}>Lambda</span>
        </Note>
        <Node x={ev.x} y={eY + h(30)} w={ev.w} h={84} at={twoAt + 4} title="events" />
        <Flow points={[[ev.x + ev.w + 6, eY + h(30) + 30], [LAYER_X - 60, eY + h(30) + 30], [LAYER_X - 60, bY + LH / 2], [LAYER_X - 8, bY + LH / 2]]} at={batchAt - 2} color={BAR} />
        <Flow points={[[ev.x + ev.w + 6, eY + h(30) + 54], [LAYER_X - 60, eY + h(30) + 54], [LAYER_X - 60, sY + LH / 2], [LAYER_X - 8, sY + LH / 2]]} at={speedAt - 2} color={BAR} />
        <Node x={LAYER_X} y={bY} w={LAYER_W} h={LH} at={batchAt} title="batch layer" sub={<span style={{ opacity: ease(frame, accurateAt, 10) }}>accurate over all of history</span>} />
        <Node x={LAYER_X} y={sY} w={LAYER_W} h={LH} at={speedAt} title="speed layer" sub="fresh results" />
        <Flow points={[[LAYER_X + LAYER_W + 6, bY + LH / 2], [SERVE_X - 50, bY + LH / 2], [SERVE_X - 50, serveY + 30], [SERVE_X - 8, serveY + 30]]} at={servingAt - 2} color={BAR} />
        <Flow points={[[LAYER_X + LAYER_W + 6, sY + LH / 2], [SERVE_X - 50, sY + LH / 2], [SERVE_X - 50, serveY + 62], [SERVE_X - 8, serveY + 62]]} at={servingAt} color={BAR} />
        <Node x={SERVE_X} y={serveY} w={SERVE_W} h={92} at={servingAt + 2} tone="plain" title="serving layer" sub="merges both" />
        {/* The logic, once in each layer. */}
        {[bY, sY].map((ly, i) => (
          <Pill key={i} x={LAYER_X + LAYER_W - 108} y={ly - 18} at={twiceAt + i * 6} tone="bad" size={22} solid>
            logic
          </Pill>
        ))}
        <Note at={costAt} x={NOTE_X} y={bY + h(10)}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            The cost: every piece of logic
            <br />
            <span style={{ color: ACCENT_INK, opacity: ease(frame, twiceAt, 10) }}>written twice</span>
            <span style={{ opacity: ease(frame, stepAt, 10) }}>, and kept in step</span>
          </span>
        </Note>

        {/* Kappa: one path, and a replay. */}
        <Note at={kappaAt} x={X0} y={kY - h(64)}>
          <span style={{ ...label(32, INK), fontWeight: 500 }}>Kappa</span>
        </Note>
        <Node x={log.x} y={kY} w={log.w} h={KH} at={kappaAt + 2} title="event log" sub={<span style={{ opacity: ease(frame, kafkaAt, 10) }}>in Kafka, say</span>} />
        <Flow points={[[log.x + log.w + 6, kY + KH / 2], [job.x - 8, kY + KH / 2]]} at={kappaAt + 6} color={BAR} />
        <Node x={job.x} y={kY} w={job.w} h={KH} at={kappaAt + 8} tone="plain" title="one streaming job" sub="one copy of the logic" lit={pulse(frame, sameAt + 4, 26)} />
        <Flow points={[[job.x + job.w + 6, kY + KH / 2], [SERVE_X - 8, kY + KH / 2]]} at={kappaAt + 12} color={BAR} dim={catchAt + 4} />
        <Node x={SERVE_X} y={kY} w={SERVE_W} h={KH} at={kappaAt + 14} tone="plain" title="serving" />
        {/* Reprocessing: replay the log from its start into a second copy of the job. */}
        <Flow
          points={[
            [log.x + 50, kY + KH + 6],
            [log.x + 50, v2Mid],
            [job.x - 8, v2Mid],
          ]}
          at={replayAt}
          dur={22}
          color={OK}
          width={3}
          dash="9 7"
          tail
        />
        <Note at={reprocessAt} x={log.x + 70} y={v2Mid + h(10)}>
          <span style={{ ...note(24, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>Replay from the start</span>
        </Note>
        <Node
          x={job.x}
          y={v2Y}
          w={job.w}
          h={V2H}
          at={replayAt + 16}
          tone="plain"
          dashed
          title="the same code"
          size={24}
          sub={<span style={{ opacity: ease(frame, copyAt, 10) }}>a second copy of the job</span>}
        />
        <Flow points={[[job.x + job.w + 6, v2Mid], [newTable.x - 8, v2Mid]]} at={tableAt - 4} color={BAR} />
        <Node x={newTable.x} y={v2Y} w={newTable.w} h={V2H} at={tableAt} tone="data" dashed title="a new table" size={24} />
        {/* Once it catches up, readers move to the new table. */}
        <Flow
          points={[
            [newTable.x + newTable.w / 2, v2Y - 6],
            [newTable.x + newTable.w / 2, kY + KH + 8],
          ]}
          at={switchAt}
          dur={12}
          color={OK}
          width={3}
          head={12}
        />
        <Note at={switchAt + 4} x={newTable.x} y={v2Y + V2H + h(8)}>
          <span style={{ ...note(22, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Readers switch<span style={{ opacity: ease(frame, catchAt, 10) }}> once it catches up</span>
          </span>
        </Note>

        {/* When each fits. */}
        <Note at={simplerAt} x={NOTE_X} y={kY - h(62)}>
          <div style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Kappa is simpler, when</div>
          <div style={{ ...note(23, INK), whiteSpace: "nowrap", marginTop: 6, opacity: ease(frame, semanticsAt, 10) }}>the engine handles batch semantics</div>
          <div style={{ ...note(23, INK), whiteSpace: "nowrap", marginTop: 2, opacity: ease(frame, reachesAt, 10) }}>and the log reaches back far enough</div>
        </Note>
        <Note at={meansAt} x={NOTE_X} y={kY + h(44)}>
          <div style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>
            <b style={{ color: INK }}>Batch semantics:</b> a batch job’s answers
          </div>
          <div style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap", marginTop: 4, opacity: ease(frame, windowsAt, 10) }}>Event-time windows: by the hour it happened</div>
          <div style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap", marginTop: 4, opacity: ease(frame, onceAt, 10) }}>Exactly-once results: each event counted once</div>
        </Note>
        <Note at={fallbackAt} x={NOTE_X} y={kY + h(152)}>
          <span style={{ ...note(24, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>Lambda: the fallback when it can’t</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
