/**
 * The tabs of a playground share one editor. Undo has to stay inside the tab
 * it is pressed in: it used to undo the tab switch itself, which put the
 * previous tab's code into this one and saved it there.
 */

import { describe, expect, it } from "vitest";
import { redo, undo } from "@codemirror/commands";
import { EditorState, Transaction } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import { showTab, tabHistory } from "../app/_components/editorTabHistory";

let view: EditorView;

/** An editor's state without its DOM, which is all undo needs. */
function open(): void {
  const editor = {
    state: EditorState.create({ doc: "placeholder", extensions: [tabHistory()] }),
    dispatch(spec: Parameters<EditorState["update"]>[0] | Transaction) {
      const tr = spec instanceof Transaction ? spec : editor.state.update(spec);
      editor.state = tr.state;
    },
  };
  view = editor as unknown as EditorView;
}
const text = () => view.state.doc.toString();
const type = (insert: string) =>
  view.dispatch({
    changes: { from: view.state.doc.length, insert },
    userEvent: "input.type",
  });

describe("showTab", () => {
  it("does not undo into the previous tab's code", () => {
    open();
    showTab(view, "a", "print('a')");
    type(" # edited");
    showTab(view, "b", "print('b')");
    expect(undo(view)).toBe(false);
    expect(text()).toBe("print('b')");
  });

  it("does not undo into what the editor held before the first tab", () => {
    open();
    showTab(view, "a", "print('a')");
    expect(undo(view)).toBe(false);
    expect(text()).toBe("print('a')");
  });

  it("gives each tab its own edits back", () => {
    open();
    showTab(view, "a", "a");
    type("1");
    showTab(view, "b", "b");
    type("2");
    showTab(view, "a", "a1");
    expect(undo(view)).toBe(true);
    expect(text()).toBe("a");
    expect(undo(view)).toBe(false);
    showTab(view, "b", "b2");
    expect(undo(view)).toBe(true);
    expect(text()).toBe("b");
    showTab(view, "a", "a");
    expect(redo(view)).toBe(true);
    expect(text()).toBe("a1");
  });

  it("drops a tab's edits when its code changed in the background", () => {
    open();
    showTab(view, "a", "a");
    type("1");
    showTab(view, "b", "b");
    showTab(view, "a", "something else");
    expect(undo(view)).toBe(false);
    expect(text()).toBe("something else");
  });

  it("keeps two tabs with the same code apart", () => {
    open();
    showTab(view, "a", "");
    type("x");
    undo(view);
    showTab(view, "b", "");
    expect(redo(view)).toBe(false);
    expect(text()).toBe("");
  });

  it("treats new text for the tab on screen as an edit", () => {
    open();
    showTab(view, "a", "mine");
    showTab(view, "a", "an example");
    expect(undo(view)).toBe(true);
    expect(text()).toBe("mine");
  });
});
