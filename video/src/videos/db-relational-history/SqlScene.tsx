import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, body, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { badgeStyle, FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { ADA, ORDERS, ORDERS_OF } from "./data";
import { Card, Headline, KEY_INK, Mark, pulse, RecordNode, Spot, Tag, Tick, Wire } from "./parts";

/** Fig. 3: where both diagrams start, and where their second half does. */
const START_X = 520;
const START_W = 170;
const NEXT_X = 790;
const NODE_H = 62;
/** One order's customer number, in the row of them. */
const VALUE_W = 72;
const VALUE_GAP = 10;
const valueX = (i: number) => NEXT_X + i * (VALUE_W + VALUE_GAP) + VALUE_W / 2;
/** Where the answer to the question goes, right of the last value. */
const ANSWER_X = NEXT_X + ORDERS.length * (VALUE_W + VALUE_GAP) + 20;
/** The orders a pointer leads to, one after the other. */
const LED_TO = ORDERS_OF(ADA.id);
/** The letters SEQUEL takes from the words, as [word, letters taken, of
 *  which the first `kept` stay in SQL]. */
const TAKEN: readonly [string, number, number][] = [
  ["Structured", 1, 1],
  ["English", 1, 0],
  ["Query", 3, 1],
  ["Language", 1, 1],
];
const SEQUEL = ["S", "E", "Q", "U", "E", "L"];
const VOWEL = [false, true, false, true, true, false];

/**
 * Part 1, IBM's doubt and System R: could matching values be fast enough to
 * compete with following a pointer? System R said yes. Chamberlin and Boyce's
 * Structured English Query Language, SEQUEL, loses its vowels to a
 * trademark and becomes SQL; and Boyce, who did not live to see it.
 */
export const SqlScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const doubtFrom = n.beat("doubt").from;
  const imsAt = n.word("doubt", "IMS");
  const fortuneAt = n.word("doubt", "fortune");
  const doubtedAt = n.word("doubt", "doubted");
  const matchingAt = n.word("doubt", "matching values");
  const fastAt = n.word("doubt", "fast");
  const sanJoseAt = n.word("systemr", "San Jose");
  const systemRAt = n.word("systemr", "System R");
  const findAt = n.word("systemr", "find out");
  const couldAt = n.word("systemr", "It could");
  const namesAt = n.word("sequel", "Donald Chamberlin");
  const boyceNameAt = n.word("sequel", "Raymond Boyce");
  const languageAt = n.word("sequel", "query language");
  const englishAt = n.word("sequel", "English");
  const calledAt = n.word("sequel", "called");
  const sequelAt = n.word("sequel", "Sequel");
  const aircraftAt = n.word("vowels", "aircraft");
  const ownedAt = n.word("vowels", "owned");
  const vowelsAt = n.word("vowels", "vowels");
  const sqlAt = n.word("vowels", "S-Q-L");
  const diedAt = n.word("boyce", "died");
  const twentiesAt = n.word("boyce", "twenties");
  const seventyFourAt = n.word("boyce", "nineteen seventy-four");
  const livesAt = n.word("boyce", "lives on");
  const normalAt = n.word("boyce", "Boyce-Codd");
  // The three letters that stayed swell once more as the scene closes.
  const lastSwell = pulse(frame, n.beat("boyce").to - 6, 24);

  // Fig. 3 stays until the two names arrive with the next headline.
  const lanesOut = namesAt - 6;
  const LANE_A = y(400);
  const LANE_B = y(540);
  // Matching values is an open question while the critics doubt it: every
  // order's number is checked in turn, and System R answers.
  const checkedAt = (i: number) => matchingAt + 8 + i * 5;
  const question = ease(frame, fastAt - 2, 10) * (1 - ease(frame, couldAt - 2, 8));

  // ── The letters ──
  const letterSize = 170;
  const drop = (i: number) => (VOWEL[i] ? ease(frame, vowelsAt - 4 + [0, 0, 0, 5, 10][Math.min(4, i)] * 1, 18) : 0);
  const close = ease(frame, sqlAt - 6, 18);
  const sqlInk = ease(frame, sqlAt - 2, 12);
  // The letters SQL did not keep go back to the words' own ink.
  const lost = ease(frame, sqlAt - 2, 12);

  return (
    <AbsoluteFill>
      {/* ── Sound: the two ways, System R, the letters, the stamp, the drop ── */}
      <Sfx name="el-whoosh" at={imsAt - 2} level={-34} />
      <Sfx name="el-pencil" at={matchingAt - 4} level={-35} />
      <Sfx name="el-pop" at={systemRAt - 4} level={-30} />
      <Sfx name="el-whoosh" at={couldAt - 2} level={-33} />
      <Sfx name="el-sprinkle" at={sequelAt - 2} level={-34} />
      <Sfx name="el-whoosh" at={aircraftAt - 8} level={-33} />
      <Sfx name="el-tap" at={vowelsAt - 4} level={-29} />
      <Sfx name="el-tap" at={vowelsAt + 6} level={-30} />
      <Sfx name="el-pop" at={sqlAt - 4} level={-29} />

      <Headline at={doubtFrom - 4} lead="IBM wasn’t sold." out={namesAt - 8} />
      <Headline at={namesAt - 4} lead="A query language" turn="almost like English." turnAt={englishAt - 4} out={diedAt - 6} />
      <Headline at={diedAt - 2} lead="Boyce never saw" turn="what it became." turnAt={twentiesAt - 4} />

      {/* ── Fig. 3: could matching values be fast? ── */}
      <FigLabel n="3" title="Could matching values be fast enough?" at={doubtedAt - 6} x={96} y={y(290)} out={lanesOut} />
      <Ink at={imsAt - 4} dur={14} out={lanesOut} style={{ left: 96, top: LANE_A - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...label(23, INK) }}>Follow a pointer, as IMS does</span>
      </Ink>
      <Ink at={fortuneAt - 2} dur={14} out={lanesOut} style={{ left: 96, top: LANE_A + 18, whiteSpace: "nowrap" }}>
        <span style={{ ...note(22, INK_SOFT) }}>IBM’s big earner</span>
      </Ink>
      <Ink at={matchingAt - 6} dur={14} out={lanesOut} style={{ left: 96, top: LANE_B - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...label(23, INK) }}>Match a value</span>
      </Ink>
      {/* A pointer goes from one record straight to the next. */}
      <RecordNode x={START_X + START_W / 2} y={LANE_A} w={START_W} h={NODE_H} size={26} text={ADA.name} at={imsAt - 4} out={lanesOut} />
      {LED_TO.map((o, i) => (
        <React.Fragment key={o.id}>
          <Wire
            points={[
              [i ? NEXT_X + (i - 1) * 220 + 120 : START_X + START_W, LANE_A],
              [NEXT_X + i * 220, LANE_A],
            ]}
            at={imsAt + 4 + i * 8}
            out={lanesOut}
          />
          <RecordNode x={NEXT_X + i * 220 + 60} y={LANE_A} w={120} h={NODE_H} size={26} text={String(o.id)} at={imsAt + 10 + i * 8} out={lanesOut} />
        </React.Fragment>
      ))}
      {/* A value has no arrow: each order's customer number is checked against hers. */}
      <RecordNode x={START_X + START_W / 2} y={LANE_B} w={START_W} h={NODE_H} size={26} text={`${ADA.id}  ${ADA.name}`} at={matchingAt - 6} out={lanesOut} />
      <Ink at={matchingAt - 2} dur={10} out={lanesOut} style={{ left: (START_X + START_W + NEXT_X) / 2 - 10, top: LANE_B - 22, whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: MONO, fontSize: 32, color: INK_SOFT }}>=</span>
      </Ink>
      <Tag x={NEXT_X} y={LANE_B - NODE_H / 2 - 38} at={matchingAt - 2} out={lanesOut} size={22}>
        Every order’s customer number
      </Tag>
      {ORDERS.map((o, i) => (
        <RecordNode
          key={o.id}
          x={valueX(i)}
          y={LANE_B}
          w={VALUE_W}
          h={NODE_H}
          size={26}
          text={String(o.customerId)}
          at={matchingAt - 4 + i * 2}
          out={lanesOut}
          swell={pulse(frame, checkedAt(i), 12)}
          wash={o.customerId === ADA.id ? { at: checkedAt(i), color: HIGHLIGHT } : undefined}
        />
      ))}
      {question > 0 ? (
        <div
          style={{
            position: "absolute",
            left: ANSWER_X,
            top: LANE_B - 18,
            opacity: question * (1 - ease(frame, lanesOut, 10)),
            transform: `scale(${0.6 + 0.4 * Math.min(1, pop(frame, fastAt - 2, fps, 12))})`,
            fontFamily: MONO,
            fontSize: 28,
            lineHeight: "36px",
            color: INK,
          }}
        >
          ?
        </div>
      ) : null}
      <Tick x={ANSWER_X + 18} y={LANE_B} at={couldAt + 8} out={lanesOut} />
      <Ink at={couldAt + 10} dur={12} out={lanesOut} style={{ left: ANSWER_X + 50, top: LANE_B - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(24, KEY_INK), fontWeight: 500 }}>It could.</span>
      </Ink>
      <Card
        x={START_X}
        top={y(650)}
        width={560}
        height={150}
        at={sanJoseAt - 4}
        titleAt={systemRAt - 2}
        title="System R"
        titleSize={40}
        lines={[{ at: findAt - 4, children: "IBM San Jose, mid-1970s: built to find out" }]}
        out={lanesOut}
      />

      {/* ── Fig. 4: the name ── */}
      <Ink at={namesAt - 4} dur={16} out={diedAt - 6} style={{ left: 96, top: y(300), whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, INK) }}>
          <Mark at={namesAt}>Donald Chamberlin</Mark> and <Mark at={boyceNameAt}>Raymond Boyce</Mark>, System R
        </span>
      </Ink>
      <Ink at={languageAt - 2} dur={22} style={{ left: 96, top: y(380), whiteSpace: "nowrap" }}>
        <div style={{ ...headline(52), color: INK_SOFT }}>
          {TAKEN.map(([w, k, kept], i) => {
            const taken = frame >= englishAt + i * 4 ? BLUE_INK : INK;
            return (
              <React.Fragment key={w}>
                {i ? " " : ""}
                <span style={{ color: taken }}>{w.slice(0, kept)}</span>
                <span style={{ color: lost > 0 ? `color-mix(in srgb, ${INK_SOFT} ${lost * 100}%, ${taken})` : taken }}>
                  {w.slice(kept, k)}
                </span>
                <span>{w.slice(k)}</span>
              </React.Fragment>
            );
          })}
        </div>
      </Ink>
      <div
        style={{
          position: "absolute",
          left: 92,
          top: y(470),
          display: "flex",
          alignItems: "baseline",
          ...headline(letterSize),
          lineHeight: 1,
          color: INK,
        }}
      >
        {SEQUEL.map((ch, i) => {
          const p = Math.min(1, pop(frame, calledAt + 4 + i * 3, fps, 13));
          const d = drop(i);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                overflow: "visible",
                // A vowel gives up its room as it falls, and the rest close up.
                maxWidth: VOWEL[i] && close > 0 ? `${0.8 * (1 - close)}em` : undefined,
                whiteSpace: "nowrap",
                marginRight: "0.03em",
                opacity: p * (1 - d),
                transform: `translateY(${(1 - p) * 30 + d * 120}px) rotate(${d * (i % 2 ? 18 : -14)}deg) scale(${VOWEL[i] ? 1 : 1 + lastSwell * 0.07})`,
                transformOrigin: "50% 80%",
                color: VOWEL[i] ? INK : sqlInk > 0.5 ? BLUE_INK : INK,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      {/* The stamp, its words well over 1.2 times SEQUEL's 175px clear of its
          last letter (near 690), so they read as a note beside the word, not
          as part of its line. */}
      <Ink at={ownedAt - 2} dur={14} out={sqlAt - 6} style={{ left: 910, top: y(520), whiteSpace: "nowrap" }}>
        {/* A red house badge, set at a stamp's tilt. */}
        <div style={{ ...label(26), ...badgeStyle("red", 26), transform: "rotate(-5deg)" }}>That name is taken</div>
      </Ink>
      <Spot
        id="db-relational-history-plane"
        at={aircraftAt - 8}
        out={diedAt - 6}
        left={1330}
        top={y(330)}
        width={460}
        height={300}
        from={[260, -20]}
      />

      {/* ── Boyce ── */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: y(760),
          width: 900 * ease(frame, diedAt - 4, 16),
          height: 1,
          background: HAIRLINE,
        }}
      />
      <Ink at={diedAt - 2} dur={16} style={{ left: 96, top: y(782), whiteSpace: "nowrap" }}>
        <span style={{ ...body(30, true), color: INK }}>
          Raymond Boyce died in <Mark at={seventyFourAt - 2}>1974</Mark>, still in his <Mark at={twentiesAt - 2}>twenties</Mark>.
        </span>
      </Ink>
      <Ink at={livesAt - 2} dur={18} style={{ left: 96, top: y(842), whiteSpace: "nowrap" }}>
        <span style={{ ...note(24, INK) }}>
          His name lives on in <Mark at={normalAt}>Boyce–Codd normal form</Mark>, a stricter third normal form.
        </span>
      </Ink>
    </AbsoluteFill>
  );
};
