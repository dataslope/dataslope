// "About this playground" is server-rendered, so it has two readers: a
// crawler, which gets it as HTML, and a person, who opens it from the menu.
import { expect, test, type Page } from "@playwright/test";

const dialog = (page: Page) => page.locator("#playground-about");

async function open(page: Page, id: string) {
  await page.goto(`/playground/${id}`);
  // The boot overlay covers the header until the runtime is ready.
  await expect(page.locator(".playground-header")).toBeAttached({ timeout: 60_000 });
  await expect(page.locator(".pyodide-loading")).toHaveCount(0, { timeout: 90_000 });
}

test("without JavaScript a playground still says what it is and links onward", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/playground/sqlite");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("SQLite Playground");
  await expect(dialog(page)).toContainText("Start from a sample database");
  await expect(dialog(page).locator('a[href="/courses/sqlite-for-beginners"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/playground\/sqlite$/);
  await context.close();
});

test("the menu opens it, and closing it returns focus to the menu button", async ({ page }) => {
  await open(page, "sqlite");
  const more = page.getByRole("button", { name: "More", exact: true });
  await more.click();
  await page.getByText("About this playground").click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(more).toBeFocused();
});

test("Git, which has no menu, opens it from its header", async ({ page }) => {
  await open(page, "git");
  const button = page.getByRole("button", { name: "About this playground" });
  await button.click();
  await expect(dialog(page)).toContainText("About the Git playground");
  await dialog(page).getByRole("button", { name: "Close" }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(button).toBeFocused();
});
