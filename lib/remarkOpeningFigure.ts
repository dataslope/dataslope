/**
 * Remark plugin: mark a lesson's opening `<Figure>` as `priority`, so it loads
 * at once instead of lazily. On a phone it is the largest thing on the first
 * screen, and left lazy it was the last to appear. "Opening" means the first
 * top-level figure before any section heading; figures further down stay lazy.
 */
import type { Root } from "mdast";
import type { AnyNode } from "./remarkSvgLabels";

export function remarkOpeningFigure() {
  return (tree: Root) => {
    for (const node of tree.children as unknown as AnyNode[]) {
      if (node.type === "heading") return;
      if (node.type !== "mdxJsxFlowElement" || node.name !== "Figure") continue;
      const attributes = (node.attributes ??= []);
      if (!attributes.some((a) => a.name === "priority")) {
        attributes.push({ type: "mdxJsxAttribute", name: "priority", value: null });
      }
      return;
    }
  };
}
