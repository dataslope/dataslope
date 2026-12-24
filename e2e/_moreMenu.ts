import type { Locator, Page } from "@playwright/test";

// The playground's "More" menu holds what used to be header buttons of their
// own: Examples slides to a list inside the menu, Packages opens a drawer.

/** Open the menu and return it. */
export async function openMoreMenu(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "More", exact: true }).click();
  const menu = page.locator(".ph-more-menu");
  await menu.waitFor({ state: "visible", timeout: 10_000 });
  return menu;
}

/** An entry of the open menu. Its name carries a count ("Packages 24"). */
export function moreMenuItem(menu: Locator, label: string): Locator {
  return menu.getByRole("button", { name: new RegExp(`^${label}\\b`) });
}

/** Open the list of examples and return its items. */
export async function openExamples(page: Page): Promise<Locator> {
  const menu = await openMoreMenu(page);
  await moreMenuItem(menu, "Examples").click();
  const items = menu.locator(".example-item");
  await items.first().waitFor({ state: "visible", timeout: 10_000 });
  return items;
}
