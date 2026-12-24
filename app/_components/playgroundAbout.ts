/** The "About this playground" dialog is server-rendered by the route's
 *  layout (`app/playground/_components/PlaygroundRoute.tsx`), so its text and
 *  links are in the page's HTML. The playground's own menu opens it by id. */
import { CircleQuestionMark } from "lucide-react";
import type { MoreMenuItem } from "./PlaygroundHeaderControls";
import { PLAYGROUND_ABOUT_ID } from "./playgrounds";
import { useIsFramed } from "./useIsFramed";

export function openPlaygroundAbout() {
  const dialog = document.getElementById(PLAYGROUND_ABOUT_ID);
  if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
  // The menu this came from is closing behind the dialog, so the browser has
  // nowhere to return focus to. Give it back to the button that opened it.
  const opener = document.querySelector<HTMLElement>("[data-popup-open]");
  if (opener) dialog.addEventListener("close", () => opener.focus(), { once: true });
  dialog.showModal();
}

const ITEMS: MoreMenuItem[] = [
  {
    key: "about",
    label: "About this playground",
    icon: CircleQuestionMark,
    onSelect: openPlaygroundAbout,
  },
];
const NO_ITEMS: MoreMenuItem[] = [];

/** The ⋯ menu's entry for it. None when the playground is embedded in the
 *  home page, where the dialog's links would open inside the frame. */
export function useAboutPlaygroundItems(): MoreMenuItem[] {
  return useIsFramed() ? NO_ITEMS : ITEMS;
}
