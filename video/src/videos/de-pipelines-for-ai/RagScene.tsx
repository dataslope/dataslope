import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { INK, INK_SOFT } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { SWITCH } from "./data";
import { Box, Chip, DATA, DATA_TINT, Drift, head, LineArrow, madeUp, Mark, MARK_OK, OK, OK_INK, PathArrow, QUIET, say, X0 } from "./parts";

const COL_W = 232;
const STEP = 294;
const BOX_H = 84;
const OFF_Y = 330;
const ON_Y = 500;
const NOTES_Y = 640;
const ROW = 62;

const OFFLINE = ["Sources", "Parse and clean", "Chunk", "Attach metadata", "Embed", "Upsert into vector index"];
const ONLINE = ["User query", "Embed query", "Search with metadata filter", "Rerank", "Prompt the LLM"];

/**
 * Question 2. The page's diagram built as it is read: the offline row
 * (sources to the vector index) and the online row (a question embedded,
 * searched with a filter, reranked, put in the prompt), joined by the
 * index. Both rows are sketched as empty outlines while RAG is defined
 * (finding, then answering), so the page has its shape before the halves are
 * named, and an embedding is shown under them: three of Question 5's words,
 * their vectors, and the same three as points, two of them close. Then the offline steps are walked through, each box lit as it is
 * named with its detail below: extract incrementally, parse and clean, the
 * metadata every chunk carries and what it makes possible, and the upsert
 * keyed by a stable chunk id, so a retry overwrites rather than duplicates.
 */
export const RagScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("rag").from;
  const qAt = n.word("rag", "Question");
  const textAt = n.word("rag", "Walk through the ingestion pipeline");
  const ragAt = n.word("rag", "RAG is retrieval-augmented generation");
  const findAt = n.word("rag", "find the passages");
  const answerAt = n.word("rag", "then answer from them");
  const modelAt = n.word("rag-embed", "An embedding model");
  const numbersAt = n.word("rag-embed", "a list of numbers");
  const vectorAt = n.word("rag-embed", "a vector");
  const closeAt = n.word("rag-embed", "similar meanings land close together");
  const offAt = n.word("rag-halves", "Offline");
  const buildsAt = n.word("rag-halves", "builds the index");
  const onAt = n.word("rag-halves", "Online");
  const onSteps = [
    n.word("rag-halves", "each question"),
    n.word("rag-halves", "is embedded"),
    n.word("rag-halves", "searched with a filter"),
    n.word("rag-halves", "reranked"),
    n.word("rag-halves", "the best hits fill the prompt"),
  ];
  const workAt = n.word("rag-extract", "Most of the work is offline");
  const extractAt = n.word("rag-extract", "Extract incrementally");
  const cdcAt = n.word("rag-extract", "change data capture");
  const wmAt = n.word("rag-extract", "an updated-at watermark");
  const parseAt = n.word("rag-extract", "Parse and clean");
  const cleanBits = [
    { text: "strip boilerplate", at: n.word("rag-extract", "strip boilerplate") },
    { text: "keep headings and tables", at: n.word("rag-extract", "keep headings and tables") },
    { text: "drop duplicates", at: n.word("rag-extract", "drop duplicates") },
  ];
  const chunkAt = n.word("rag-meta", "Chunk", { nth: 1 });
  const metaAt = n.word("rag-meta", "attach metadata to each chunk");
  const fields = [
    { text: "doc_id", at: n.word("rag-meta", "document id") },
    { text: "section", at: n.word("rag-meta", "section") },
    { text: "updated_at", at: n.word("rag-meta", "timestamps") },
    { text: "allowed_readers", at: n.word("rag-meta", "who may read it") },
  ];
  const makesAt = n.word("rag-meta", "That makes filters, citations and deletes possible");
  const embedAt = n.word("rag-upsert", "embed and upsert");
  const keyAt = n.word("rag-upsert", "keyed by a stable chunk id");
  const retryAt = n.word("rag-upsert", "a retried batch overwrites");
  const dupAt = n.word("rag-upsert", "instead of duplicating");
  const end = n.beat("rag-upsert").to;

  const offAts = OFFLINE.map((_, i) => offAt + 4 + i * 5);
  // The two rows, sketched as outlines while RAG is defined, then inked.
  const ghostRows = [
    { n: OFFLINE.length, top: OFF_Y, at: findAt, inks: offAts },
    { n: ONLINE.length, top: ON_Y, at: answerAt, inks: onSteps.map((t) => t - 2) },
  ];
  const lits = [extractAt, parseAt, chunkAt, metaAt, embedAt, embedAt + 6];
  const litOuts = [parseAt, chunkAt, metaAt, embedAt, undefined, undefined];
  const colX = (i: number) => X0 + i * STEP;
  const offMid = y(OFF_Y) + BOX_H / 2;
  const onMid = y(ON_Y) + BOX_H / 2;
  const noteY = (i: number) => y(NOTES_Y) + i * ROW * 1.14;

  // What an embedding is: three words, their vectors, and the same three as points.
  const demoY = y(NOTES_Y);
  const words = SWITCH.words.filter((v) => ["cat", "kitten", "truck"].includes(v.word));
  const wordY = (i: number) => demoY + 58 + i * 48;
  const plane = { x0: X0 + 820, x1: X0 + 1330, top: demoY + 44, bot: demoY + 216 };
  const dot = (vec: readonly number[]) => ({ x: plane.x0 + vec[1] * (plane.x1 - plane.x0), y: plane.bot - vec[0] * (plane.bot - plane.top) });
  const near = words.filter((v) => v.word !== "truck").map((v) => dot(v.vec));
  const demo = 1 - ease(frame, workAt - 6, 10);

  return (
    <AbsoluteFill>
      <Sfx name="el-whoosh" at={offAt} level={-36} />
      <Sfx name="el-whoosh" at={onAt} level={-36} />
      {[extractAt, parseAt, metaAt, embedAt].map((t) => (
        <Sfx key={t} name="el-tap" at={t} level={-35} />
      ))}
      {fields.map((f) => (
        <Sfx key={f.text} name="el-tap" at={f.at} level={-37} />
      ))}
      <Sfx name="el-pencil" at={retryAt + 4} level={-36} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <QuestionCard n={2} at={qAt - 4} textAt={textAt - 4} size={56}>
          Walk through the ingestion pipeline for a RAG assistant.
        </QuestionCard>
        <Note at={ragAt} x={X0} y={y(236)}>
          <span style={say(24, INK)}>
            <b>RAG</b>, retrieval-augmented generation:{" "}
            <span style={{ opacity: ease(frame, findAt - 2, 10) }}>find the passages</span>
            <span style={{ opacity: ease(frame, answerAt - 2, 10) }}>, then answer from them</span>
          </span>
        </Note>

        {/* The pipeline's shape, before its halves are named. */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {ghostRows.map((r) =>
            Array.from({ length: r.n }, (_, i) => {
              const o = ease(frame, r.at + i * 2, 12) * (1 - ease(frame, r.inks[i] + 8, 8));
              return o > 0 ? (
                <rect
                  key={`${r.top}-${i}`}
                  x={colX(i) + 1}
                  y={y(r.top) + 1}
                  width={COL_W - 2}
                  height={BOX_H - 2}
                  rx={12}
                  fill="none"
                  stroke={QUIET}
                  strokeWidth={2}
                  strokeDasharray="7 7"
                  opacity={o}
                />
              ) : null;
            }),
          )}
        </svg>

        {/* The two halves. */}
        <Note at={offAt} x={X0} y={y(OFF_Y) - 40}>
          <span style={head(22, INK)}>
            Offline ingestion<span style={{ ...head(22, INK_SOFT), opacity: ease(frame, buildsAt, 10) }}>: builds the index</span>
          </span>
        </Note>
        {OFFLINE.map((t, i) => (
          <Box
            key={t}
            x={colX(i)}
            y={y(OFF_Y)}
            w={COL_W}
            h={BOX_H}
            at={offAts[i]}
            lit={lits[i]}
            litOut={litOuts[i]}
            tone={i === 5 ? DATA : undefined}
            fill={i === 5 ? DATA_TINT : undefined}
            size={22}
          >
            {t}
          </Box>
        ))}
        {OFFLINE.slice(1).map((t, i) => (
          <LineArrow key={t} from={[colX(i) + COL_W + 8, offMid]} to={[colX(i + 1) - 8, offMid]} at={offAts[i + 1] - 2} dur={8} />
        ))}

        <Note at={onAt} x={X0} y={y(ON_Y) - 40} dim={workAt}>
          <span style={head(22, INK)}>Online query</span>
        </Note>
        {ONLINE.map((t, i) => (
          <Box key={t} x={colX(i)} y={y(ON_Y)} w={COL_W} h={BOX_H} at={onSteps[i] - 2} dim={workAt} size={22}>
            {t}
          </Box>
        ))}
        {ONLINE.slice(1).map((t, i) => (
          <LineArrow key={t} from={[colX(i) + COL_W + 8, onMid]} to={[colX(i + 1) - 8, onMid]} at={onSteps[i + 1] - 4} dur={8} dim={workAt} />
        ))}
        <Note at={onSteps[3] + 2} x={colX(3)} y={y(ON_Y) + BOX_H + 14} dim={workAt}>
          <span style={say(22, INK_SOFT)}>A slower, more precise model rescores the top hits</span>
        </Note>
        {/* The index serves the search. */}
        <div style={{ opacity: 1 - ease(frame, workAt, 12) * 0.6 }}>
          <PathArrow
            points={[
              [colX(5) + COL_W / 2, y(OFF_Y) + BOX_H + 8],
              [colX(5) + COL_W / 2, (y(OFF_Y) + BOX_H + y(ON_Y)) / 2],
              [colX(2) + COL_W / 2, (y(OFF_Y) + BOX_H + y(ON_Y)) / 2],
              [colX(2) + COL_W / 2, y(ON_Y) - 8],
            ]}
            radius={22}
            at={onSteps[2]}
            dur={16}
            color={DATA}
            width={2.4}
          />
        </div>

        {/* An embedding, before the halves use one: a word in, its numbers
            out, and near words near each other. It leaves for the walk. */}
        <div style={{ position: "absolute", inset: 0, opacity: demo }}>
          <Note at={modelAt - 2} x={X0} y={demoY}>
            <span style={say(25, INK)}>
              <b>An embedding model</b>: text in,
              <span style={{ opacity: ease(frame, numbersAt - 2, 10) }}> a list of numbers out</span>
              <span style={{ opacity: ease(frame, vectorAt - 2, 10) }}>, a vector</span>
            </span>
          </Note>
          {words.map((v, i) => (
            <React.Fragment key={v.word}>
              <Note at={modelAt + 6 + i * 3} x={X0} y={wordY(i)}>
                <span style={say(26, INK)}>{v.word}</span>
              </Note>
              <LineArrow from={[X0 + 104, wordY(i) + 17]} to={[X0 + 184, wordY(i) + 17]} at={numbersAt - 4 + i * 3} dur={8} />
              <Note at={numbersAt + i * 3} x={X0 + 208} y={wordY(i) + 2}>
                <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 500, color: INK, whiteSpace: "nowrap", fontVariantLigatures: "none" }}>
                  [{v.vec.map((c) => c.toFixed(1)).join(", ")}]
                </span>
              </Note>
            </React.Fragment>
          ))}
          <Note at={vectorAt + 10} x={X0} y={wordY(3) + 4}>
            <span style={madeUp(22)}>Made-up vectors of three numbers; a real one has hundreds or more</span>
          </Note>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, vectorAt + 4, 12) }}>
            <path d={`M${plane.x0},${plane.top - 14} L${plane.x0},${plane.bot} L${plane.x1},${plane.bot}`} fill="none" stroke={INK_SOFT} strokeWidth={1.6} />
            <ellipse
              cx={(near[0].x + near[1].x) / 2}
              cy={near[0].y}
              rx={50}
              ry={24}
              fill="none"
              stroke={OK}
              strokeWidth={2.6}
              opacity={ease(frame, closeAt, 10)}
            />
            {words.map((v) => (
              <circle key={v.word} cx={dot(v.vec).x} cy={dot(v.vec).y} r={8} fill={DATA} />
            ))}
          </svg>
          {words.map((v) => {
            const p = dot(v.vec);
            const [dx, dy] = v.word === "cat" ? [38, -17] : v.word === "kitten" ? [-24, 26] : [-32, -46];
            return (
              <Note key={v.word} at={vectorAt + 8} x={p.x + dx} y={p.y + dy}>
                <span style={say(24, INK)}>{v.word}</span>
              </Note>
            );
          })}
          <Note at={vectorAt + 10} x={plane.x0} y={plane.bot + 12}>
            <span style={madeUp(22)}>The first two numbers of each, drawn</span>
          </Note>
          <Note at={closeAt + 2} x={near[0].x + 104} y={near[0].y - 18}>
            <span style={say(25, OK_INK)}>Similar meanings, close together</span>
          </Note>
        </div>

        {/* The offline steps, walked through. */}
        <Note at={extractAt - 2} x={X0} y={noteY(0)}>
          <span style={say(25, INK)}>
            <b>Extract</b> incrementally:{" "}
            <span style={{ opacity: ease(frame, cdcAt - 2, 10) }}>change data capture</span>
            <span style={{ opacity: ease(frame, wmAt - 2, 10) }}>
              , or an updated-at watermark <span style={{ color: INK_SOFT }}>(the latest time already loaded)</span>
            </span>
          </span>
        </Note>
        <Note at={parseAt - 2} x={X0} y={noteY(1)}>
          <span style={say(25, INK)}>
            <b>Parse and clean</b>:{" "}
            {cleanBits.map((b, i) => (
              <span key={b.text} style={{ opacity: ease(frame, b.at - 2, 10) }}>
                {i ? " · " : ""}
                {b.text}
              </span>
            ))}
          </span>
        </Note>
        <Note at={metaAt - 2} x={X0} y={noteY(2)}>
          <span style={say(25, INK)}>
            <b>Chunk</b>, then <b>attach metadata</b>:
          </span>
        </Note>
        {fields.map((f, i) => (
          <Chip key={f.text} x={X0 + 400 + [0, 138, 290, 486][i]} y={noteY(2) - 8} at={f.at - 2} size={24} tone="blue">
            <span style={{ fontFamily: MONO, fontVariantLigatures: "none" }}>{f.text}</span>
          </Chip>
        ))}
        <Note at={makesAt - 2} x={X0 + 1190} y={noteY(2)}>
          <span style={say(24, INK)}>
            → <Mark at={makesAt + 6}>filters, citations, deletes</Mark>
          </span>
        </Note>
        <Note at={embedAt - 2} x={X0} y={noteY(3) + 10}>
          <span style={say(25, INK)}>
            <b>Embed and upsert</b>,{" "}
            <span style={{ opacity: ease(frame, keyAt - 2, 10) }}>
              keyed by a stable chunk id (<span style={{ fontFamily: MONO, fontSize: "0.9em" }}>doc1#0</span>)
            </span>
          </span>
        </Note>
        <Note at={retryAt - 2} x={X0 + 760} y={noteY(3) + 10}>
          <span style={say(25, OK_INK, 600)}>
            <Mark at={retryAt + 6} color={MARK_OK}>A retried batch overwrites</Mark>
            <span style={{ color: INK_SOFT, opacity: ease(frame, dupAt - 2, 10), fontWeight: 500 }}>, never a second copy</span>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};

