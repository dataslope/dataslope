import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, note } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CAUSES, HERO, SAMPLE } from "./data";
import { Arrow, Drift, Headline, Kicker, lerp, MonoLine, Spot, X0 } from "./parts";

/** The endpoint, then the two others the same list would answer. */
const ENDPOINTS = ["GET /parcels", "GET /invoices", "POST /login"];

const LIST_X = 760;
const LIST_R = 1800;
const FIX_X = 1330;
const ROW_H = 60;

/**
 * The prompt, word for word, with the bloodhound beside it, and what little
 * comes with it: the endpoint and a few rows of its answer. Then the fast
 * reply: ten causes, each with a fix, down the page before the sentence is
 * out, the three the narration names lit as they are said. On "any other slow
 * endpoint" the endpoint's name is swapped, twice, and the list stays exactly
 * as it was, which is what is wrong with it.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("hook").from;
  const hourAt = n.word("hook", "an hour ago");
  const findAt = n.word("hook", "Find out why");
  const appAt = n.word("hook-what", "A delivery company's app");
  const listAt = n.word("hook-what", "to list a customer's parcels");
  const handAt = n.word("fast", "Hand that to an assistant");
  const tenAt = n.word("fast", "ten causes");
  const eachAt = n.word("fast", "each with a fix");
  const named = [n.word("fast", "add an index"), n.word("fast", "add a server"), n.word("fast", "add a cache")];
  const rightAt = n.word("fast-tempt", "They all sound right");
  const cacheAt = n.word("fast-tempt", "The cache is tempting");
  const workAt = n.word("fast-tempt", "an afternoon's work");
  const nextAt = n.word("fast-tempt", "the next load really would be faster");
  const anyAt = n.word("fast-why", "any other slow endpoint");
  const sameAt = n.word("fast-why", "the same ten");
  const nothingAt = n.word("fast-why", "Nothing on that list");
  const end = n.beat("fast-why").to;

  // The prompt leaves, and the endpoint and the hound move into the column.
  const move = ease(frame, handAt - 6, 24);
  const promptOut = handAt - 6;
  const swaps = [anyAt, sameAt];
  const which = swaps.filter((s) => frame >= s).length;
  const swapP = which === 0 ? 1 : ease(frame, swaps[which - 1], 10);

  const listTop = y(262);
  const rowsLit = (i: number) => {
    if (i > 2) return 0;
    const until = i < 2 ? named[i + 1] : rightAt - 6;
    const said = ease(frame, named[i], 8) * (1 - ease(frame, until, 10));
    const tempt = i === 2 ? ease(frame, cacheAt, 8) * (1 - ease(frame, anyAt - 20, 12)) : 0;
    return Math.max(said, tempt);
  };
  const gray = ease(frame, nothingAt + 4, 18);

  const nameY = lerp(y(516), y(300), move);
  const nameSize = lerp(40, 46, move);
  const houndW = lerp(700, 520, move);
  const houndH = (houndW * HERO.h) / HERO.w;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={from} level={-35} />
      <Sfx name="el-pop" at={appAt - 10} level={-31} />
      <Sfx name="el-whoosh" at={handAt - 6} level={-36} />
      <Sfx name="el-sprinkle" at={tenAt - 2} level={-33} />
      {named.map((at, i) => (
        <Sfx key={i} name="el-tap" at={at} level={-34} />
      ))}
      <Sfx name="el-tap" at={anyAt} level={-33} />
      <Sfx name="el-tap" at={sameAt} level={-33} />

      <Drift from={from} to={end + 30}>
        <Kicker at={from}>Backend engineer interview questions · A case, start to finish</Kicker>

        {/* ── The prompt ── */}
        {[
          { at: from, text: "This endpoint got slow" },
          { at: hourAt, text: "an hour ago." },
          { at: findAt, text: "Find out why." },
        ].map((l, i) => (
          <Ink key={l.text} at={l.at - 2} dur={22} out={promptOut} style={{ left: 92, top: y(172) + i * 104, whiteSpace: "nowrap", ...headline(96) }}>
            {l.text}
          </Ink>
        ))}

        {/* ── The endpoint, and what it answers ── */}
        <Ink at={appAt - 10} dur={16} style={{ left: X0 - 24, top: nameY, whiteSpace: "nowrap", height: 60 }}>
          <span style={{ display: "inline-block", opacity: swapP, transform: `translateY(${(1 - swapP) * 22}px)` }}>
            <MonoLine size={nameSize}>{ENDPOINTS[which]}</MonoLine>
          </span>
        </Ink>
        {SAMPLE.slice(0, 3).map((p, i) => (
          <Ink key={p.id} at={listAt + i * 6} dur={14} out={promptOut} style={{ left: X0 - 24, top: y(600) + i * 46, whiteSpace: "nowrap" }}>
            <MonoLine size={25} color={INK_SOFT}>{`{ "id": ${p.id}, "status": "${p.status}" }`}</MonoLine>
          </Ink>
        ))}
        <Ink at={listAt + 18} dur={14} out={promptOut} style={{ left: X0 - 24, top: y(600) + 3 * 46, whiteSpace: "nowrap" }}>
          <MonoLine size={25} color={INK_SOFT}>
            …
          </MonoLine>
        </Ink>

        <Spot
          id={HERO.id}
          at={from + 6}
          left={lerp(1090, X0 - 24, move)}
          top={lerp(y(420), y(480), move)}
          width={houndW}
          height={houndH}
        />

        {/* ── Ten causes, ten fixes ── */}
        <Headline lead="Ten causes," turn="each with a fix." at={tenAt - 2} turnAt={eachAt - 2} out={anyAt - 6} size={72} top={150} />
        <Headline lead="The same ten," turn="for any endpoint." at={anyAt + 4} turnAt={sameAt} size={72} top={150} />
        {CAUSES.map((c, i) => {
          const at = tenAt + 2 + i * 3;
          const fixAt = eachAt - 2 + i * 2.4;
          const top = listTop + i * ROW_H;
          const lit = rowsLit(i);
          return (
            <React.Fragment key={c.cause}>
              <div
                style={{
                  position: "absolute",
                  left: LIST_X,
                  top: top + ROW_H,
                  width: (LIST_R - LIST_X) * ease(frame, at, 14),
                  height: 1,
                  background: HAIRLINE,
                  opacity: 0.3,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: LIST_X - 14,
                  top: top + 5,
                  width: LIST_R - LIST_X + 28,
                  height: ROW_H - 9,
                  background: HIGHLIGHT,
                  borderRadius: 4,
                  opacity: lit,
                }}
              />
              <Ink at={at} dur={12} style={{ left: LIST_X, top, height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap", opacity: 1 - 0.55 * gray }}>
                <span style={{ ...note(26, INK_SOFT), width: 52 }}>
                  <Num>{i + 1}</Num>
                </span>
                <span style={note(26, INK)}>{c.cause}</span>
              </Ink>
              <Ink at={fixAt} dur={12} style={{ left: FIX_X, top, height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap", opacity: 1 - 0.55 * gray }}>
                <span style={note(26, INK)}>{c.fix}</span>
              </Ink>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.55 * gray }}>
                <Arrow from={[FIX_X - 74, top + ROW_H / 2]} to={[FIX_X - 24, top + ROW_H / 2]} at={fixAt - 4} dur={8} />
              </div>
            </React.Fragment>
          );
        })}
        {/* What makes the third one tempting. */}
        {[
          { at: workAt, out: nextAt - 4, text: "An afternoon’s work" },
          { at: nextAt + 2, out: anyAt - 20, text: "A faster next load" },
        ].map((t) => (
          <Ink
            key={t.text}
            at={t.at}
            dur={14}
            out={t.out}
            style={{ left: 1536, top: listTop + 2 * ROW_H, height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}
          >
            <span style={note(26, INK)}>{t.text}</span>
          </Ink>
        ))}
      </Drift>
    </AbsoluteFill>
  );
};
