// The opening figure loads at once; every other figure stays lazy.
import { describe, expect, it } from "vitest";
import type { Root } from "mdast";
import { remarkOpeningFigure } from "../lib/remarkOpeningFigure";

const figure = (slug: string) => ({
  type: "mdxJsxFlowElement",
  name: "Figure",
  attributes: [{ type: "mdxJsxAttribute", name: "slug", value: slug }],
});
const paragraph = { type: "paragraph", children: [] };
const heading = { type: "heading", depth: 2, children: [] };

function prioritized(children: object[]): string[] {
  remarkOpeningFigure()({ type: "root", children } as unknown as Root);
  return (children as ReturnType<typeof figure>[])
    .filter((n) => n.name === "Figure" && n.attributes.some((a) => a.name === "priority"))
    .map((n) => n.attributes[0].value);
}

describe("remarkOpeningFigure", () => {
  it("marks the first figure before the first heading", () => {
    expect(prioritized([paragraph, figure("a"), figure("b"), heading, figure("c")])).toEqual(["a"]);
  });

  it("leaves a lesson that opens without a figure alone", () => {
    expect(prioritized([paragraph, heading, figure("a")])).toEqual([]);
  });
});
