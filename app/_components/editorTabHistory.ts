"use client";

/**
 * Undo that belongs to a tab rather than to the editor.
 *
 * The playgrounds show every tab in one CodeMirror view and swap the text on
 * a tab switch. With a plain `history()` the swap is itself an undoable edit,
 * so Ctrl+Z on the second tab brought back the first tab's code, and the
 * change listener then saved it over the second tab's.
 */

import { history, historyField } from "@codemirror/commands";
import { Compartment, type Extension, type Text } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";

const slot = new Compartment();

interface TabHistories {
  /** The tab the view is showing, null until the first `showTab`. */
  current: string | null;
  /** The undo stack of every tab left behind, with the text it applies to. */
  saved: Map<string, { doc: Text; history: unknown }>;
}

const histories = new WeakMap<EditorView, TabHistories>();

/** Takes the place of `history()` in an editor whose tabs go through
 *  `showTab`. */
export function tabHistory(): Extension {
  return slot.of(history());
}

/** Show a tab's text, and make undo and redo step through that tab's own
 *  edits. */
export function showTab(view: EditorView, tabId: string, code: string): void {
  let tabs = histories.get(view);
  if (!tabs) {
    tabs = { current: null, saved: new Map() };
    histories.set(view, tabs);
  }
  const { doc } = view.state;
  const text = view.state.toText(code);
  const changes = doc.eq(text)
    ? undefined
    : { from: 0, to: doc.length, insert: text };

  // The tab already on screen, given new text: an edit like any other.
  if (tabs.current === tabId) {
    if (changes) view.dispatch({ changes, selection: { anchor: 0 } });
    return;
  }

  const past = view.state.field(historyField, false);
  if (tabs.current !== null && past !== undefined) {
    tabs.saved.set(tabs.current, { doc, history: past });
  }
  // A stack only fits the text it was recorded against. A tab whose code
  // changed while it was in the background starts a new one.
  const own = tabs.saved.get(tabId);
  const resume = own?.doc.eq(text) ? own.history : undefined;
  tabs.saved.delete(tabId);
  tabs.current = tabId;

  // Off for the swap, so that the swap is not in either tab's stack.
  view.dispatch({
    changes,
    selection: changes ? { anchor: 0 } : undefined,
    effects: slot.reconfigure([]),
  });
  view.dispatch({
    effects: slot.reconfigure([
      history(),
      resume === undefined ? [] : historyField.init(() => resume),
    ]),
  });
}
