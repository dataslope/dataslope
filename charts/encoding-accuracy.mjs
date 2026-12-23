/**
 * Cleveland and McGill's ranking of graphical encodings, which is the reason
 * this course keeps saying "use position, then length, and only then
 * anything else".
 *
 * Their experiments asked people to judge the same ratios shown different ways
 * and recorded how far off the answers were. Position came out most accurate,
 * then length, then angle, then area. Color wasn't in those experiments: the
 * 1984 paper places it last by argument.
 *
 * So this figure draws the order and nothing more. A bar's length is its rank,
 * the axis has no numbers, and the caption says so: the size of the gap
 * between two encodings changes with the experiment and with the ratio judged.
 */
import { Plot, plot, HALO, MUTED, PRIMARY } from "./_theme.mjs";

export const title =
  "Five graphical encodings in order of how accurately people judge them. Position on a common scale is the most accurate, then length, angle and area, with color saturation last.";

export const caption =
  "Five ways to show the same number, the most accurately judged first. Position and length are what a bar chart uses; angle is what a pie chart uses. The first four were measured in experiments; color is placed last by argument. Bar lengths show the order only.";

export const sources = [
  {
    text: "Cleveland & McGill, *Graphical Perception* (Journal of the American Statistical Association, 1984)",
    href: "https://doi.org/10.1080/01621459.1984.10478080",
  },
  {
    text: "Cleveland & McGill, *An experiment in graphical perception* (International Journal of Man-Machine Studies, 1986)",
    href: "https://doi.org/10.1016/s0020-7373(86)80019-0",
  },
];

// Most accurate first. A bar's length is its place in this list.
const ENCODINGS = [
  { key: "Position\non a common scale", example: "scatter, dot plot" },
  { key: "Length", example: "bar chart" },
  { key: "Angle", example: "pie chart" },
  { key: "Area", example: "bubble chart" },
  { key: "Color saturation", example: "heatmap" },
].map((e, i) => ({ ...e, rank: i + 1 }));

export function render() {
  return plot({
    height: 340,
    marginTop: 26,
    marginLeft: 148,
    marginRight: 128,
    marginBottom: 46,
    ariaLabel: title,
    x: {
      label: "Larger judgment error →",
      labelAnchor: "center",
      labelArrow: "none",
      domain: [0, 5.4],
      ticks: [],
    },
    y: { label: null, domain: ENCODINGS.map((e) => e.key), padding: 0.34, grid: false },
    marks: [
      Plot.barX(ENCODINGS, {
        x: "rank",
        y: "key",
        fill: (d) => (d.rank === 1 ? PRIMARY : MUTED),
        fillOpacity: (d) => (d.rank === 1 ? 0.6 : 0.4),
      }),
      Plot.text(ENCODINGS, {
        x: "rank",
        y: "key",
        text: "example",
        fill: MUTED,
        fontSize: 11.5,
        textAnchor: "start",
        dx: 10,
        ...HALO,
      }),
    ],
  });
}
