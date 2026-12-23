import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, INK, INK_SOFT } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { WHO } from "./data";
import { Customers, DotAxes, dotScale, Drift, Headline, Line, SLOW_FROM, Svg, Twenty, type DotGeo } from "./parts";

const STRIP_X = 770;

/**
 * The picture of the case, with the page to itself: every customer a dot,
 * response time against parcels, asked the first question again. All 400 come
 * in along one low band, where they were before the release. Then the release
 * reaches them: the people, a parcel or two each, barely lift; the shops, with
 * hundreds, go up a straight climb to four seconds. The slowest one in twenty
 * turn red before the voice says who they are, and there is nobody among them
 * but shops. Two strips give what that means: a shop is one customer in ten
 * and nineteen parcels in twenty.
 */
export const WhoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("who").from;
  const mostAt = n.word("who", "Most people");
  const costAt = n.word("who", "That cost them");
  const tenAt = n.word("who", "about ten milliseconds");
  const shopsAt = n.word("who", "Shops have hundreds");
  const redAt = n.beat("who").to - 8;
  const slowAt = n.word("who-turn", "the slowest one in twenty");
  const wasAt = n.word("who-turn", "Every one of them was a shop");
  const areAt = n.word("who-turn", "one customer in ten");
  const sendAt = n.word("who-turn", "they send");
  const nineteenAt = n.word("who-turn", "nineteen parcels in twenty");
  const livesAt = n.word("who-turn", "It was slow for the customers");
  const end = n.beat("who-turn").to;

  const g: DotGeo = { x0: 170, x1: 1810, top: y(214), base: y(850) };
  const { sx, sy } = dotScale(g);
  const cutP = ease(frame, redAt + 6, 20);

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={from + 2} level={-34} />
      <Sfx name="el-whoosh" at={shopsAt - 2} level={-36} />
      <Sfx name="el-pencil" at={redAt + 6} level={-34} />
      <Sfx name="el-pop" at={wasAt + 30} level={-32} />
      <Sfx name="el-tap" at={areAt} level={-34} />
      <Sfx name="el-tap" at={nineteenAt} level={-34} />

      <Drift from={from} to={end + 30} scale={0.02} origin="50% 60%">
        <Headline lead="Slow for whom?" turn="The shops." at={from - 4} turnAt={wasAt + 28} size={76} top={112} />

        <DotAxes geo={g} at={from - 6} />
        <Line x={96} y={g.top + 4} at={from + 4} size={22} color={INK_SOFT}>
          Response time
        </Line>

        {/* Where the slowest one in twenty begin. */}
        <Svg>
          <line
            x1={g.x1 - (g.x1 - g.x0) * cutP}
            x2={g.x1}
            y1={sy(SLOW_FROM * 0.985)}
            y2={sy(SLOW_FROM * 0.985)}
            stroke={ACCENT}
            strokeWidth={2.4}
            strokeDasharray="10 8"
          />
        </Svg>
        <Line x={STRIP_X} y={sy(SLOW_FROM) - 46} at={slowAt - 4} size={28} color={ACCENT_INK}>
          The slowest one in twenty
        </Line>

        <Customers geo={g} at={from + 2} people={costAt} shops={shopsAt - 4} red={redAt} r={6} swell={wasAt} dimPeople={livesAt} />

        <Line x={sx(0.56)} y={sy(138) - 92} at={mostAt} size={28}>
          Most people: a parcel or two
        </Line>
        <Line x={sx(0.56)} y={sy(138) - 52} at={tenAt - 6} size={24} color={INK_SOFT}>
          About 10 ms slower
        </Line>
        <Line x={1810} y={sy(1100) + 26} at={shopsAt + 4} size={28} align="right">
          Shops: hundreds each
        </Line>

        {/* ── One in ten, nineteen in twenty ── */}
        <Line x={STRIP_X} y={sy(1000) + 26} at={areAt - 6} size={28}>
          Shops are one customer in ten
        </Line>
        <Twenty x={STRIP_X} y={sy(1000) + 76} on={Math.round((WHO.shops / WHO.customers) * 20)} at={areAt - 6} onAt={areAt + 4} size={20} gap={6} color={INK} />
        <Line x={STRIP_X} y={sy(1000) + 140} at={sendAt} size={28}>
          They send nineteen parcels in twenty
        </Line>
        <Twenty x={STRIP_X} y={sy(1000) + 190} on={Math.round(WHO.shopShareOfParcels * 20)} at={sendAt} onAt={nineteenAt} size={20} gap={6} color={INK} />
      </Drift>
    </AbsoluteFill>
  );
};
