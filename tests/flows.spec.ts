import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { Content, Extras } from "../src/content/schema";

const content = JSON.parse(readFileSync("src/content/content.json", "utf8")) as Content;

const count = (page: Page) => page.getByRole("status").filter({ hasText: /problems$/ });

test.describe("search", () => {
  test("finds words, numbers and accents, and marks them", async ({ page }) => {
    await page.goto("/problems");
    await expect(count(page)).toHaveText("250 problems");

    await page.getByLabel("Search", { exact: true }).fill("wastage");
    await expect(page.locator("mark").first()).toHaveText(/wastage/i);
    await expect(page.locator(".problem-row").first()).toContainText("Food is wasted and the cost is never recorded.");

    await page.getByLabel("Search", { exact: true }).fill("1.3.2");
    await expect(count(page)).toHaveText("1 of 250 problems");
    await page.getByLabel("Search", { exact: true }).fill("cafes");
    await expect(count(page)).toHaveText("25 of 250 problems");
  });

  test("filters live in the address and come back after leaving", async ({ page }) => {
    await page.goto("/problems");
    await page.getByLabel("Industry").selectOption("Travel and tourism");
    await page.getByLabel("Search", { exact: true }).fill("trip");
    await expect(page).toHaveURL("/problems?q=trip&industry=travel");
    await expect(count(page)).toHaveText(/^\d+ of 250 problems$/);
    const text = (await count(page).textContent()) ?? "";
    await expect(page.locator(".problem-row")).toHaveCount(Number.parseInt(text));
    expect(Number.parseInt(text)).toBeGreaterThan(0);

    const row = page.locator(".problem-row").filter({ hasText: "Supplier advances" });
    await row.locator("summary").click();
    await expect(row.getByText("Simple tool", { exact: true })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "Travel and tourism" }).click();
    await expect(page).toHaveURL("/travel");
    await page.goBack();
    await expect(page.getByLabel("Search", { exact: true })).toHaveValue("trip");
    await expect(page.getByLabel("Industry")).toHaveValue("travel");
    await expect(count(page)).toHaveText(text);

    await page.reload();
    await expect(count(page)).toHaveText(text);
  });

  test("keeps what was chosen before the page finished loading", async ({ page }) => {
    await page.route("**/*.js", async (route) => {
      await new Promise((done) => setTimeout(done, 1500));
      await route.continue();
    });
    await page.goto("/problems", { waitUntil: "commit" });
    await page.getByLabel("Industry").selectOption("Travel and tourism");
    await page.getByLabel("Search", { exact: true }).fill("trip");
    await expect(page).toHaveURL("/problems?q=trip&industry=travel");
    await expect(page.getByLabel("Industry")).toHaveValue("travel");
    await expect(page.getByLabel("Search", { exact: true })).toHaveValue("trip");
    await expect(count(page)).toHaveText(/^\d+ of 250 problems$/);
  });

  test("going back returns to the same place", async ({ page }) => {
    await page.goto("/problems?q=whatsapp");
    await expect(count(page)).toHaveText(/^\d+ of 250 problems$/);
    const shown = (await count(page).textContent()) ?? "";
    const link = page.getByRole("main").getByRole("heading", { level: 2 }).getByRole("link").nth(6);
    await link.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await link.click();
    await expect(page).not.toHaveURL(/problems/);
    // Long enough for a glide to have started, too short for it to have ended.
    await page.waitForTimeout(150);
    await page.goBack();
    await expect(count(page)).toHaveText(shown);
    await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(60);
  });

  test("no results offers a way out", async ({ page }) => {
    await page.goto("/problems?q=zebra");
    await expect(page.getByRole("heading", { name: "No problems match" })).toBeVisible();
    await page.getByRole("button", { name: "Clear search" }).last().click();
    await expect(count(page)).toHaveText("250 problems");
    await expect(page).toHaveURL("/problems");
    await expect(page.getByLabel("Search", { exact: true })).toBeFocused();
  });

  test("opens from the header", async ({ page, isMobile }) => {
    await page.goto(isMobile ? "/problems" : "/restaurants");
    await page.locator(isMobile ? "#search" : "#header-search").fill("invoice");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/problems?q=invoice");
    await expect(page.getByLabel("Search", { exact: true })).toHaveValue("invoice");
  });
});

test.describe("search suggestions", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "Phones have the Search tab, which filters while typing");
    await page.goto("/restaurants");
  });
  const field = (page: Page) => page.getByRole("combobox", { name: "Search problems" });
  const options = (page: Page) => page.getByRole("option");

  test("industries come first, then problems, then all results", async ({ page }) => {
    await field(page).pressSequentially("res");
    await expect(options(page).first()).toHaveText("Restaurants and cafés");
    await expect(options(page)).toHaveCount(7);
    await expect(options(page).last()).toHaveText("See all results");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((item) => item.id)).toEqual([]);

    await field(page).fill("passport");
    await options(page).first().click();
    await expect(page).toHaveURL(/\/travel#3\.3\.\d$/);
    await expect(field(page)).toHaveValue("");
    await expect(options(page)).toHaveCount(0);
  });

  test("works with the keyboard", async ({ page }) => {
    await field(page).pressSequentially("clinic");
    await expect(options(page).first()).toHaveText("Clinics and healthcare");
    await page.keyboard.press("Escape");
    await expect(options(page)).toHaveCount(0);
    await expect(field(page)).toHaveValue("clinic");
    await field(page).pressSequentially("s");
    await page.keyboard.press("ArrowDown");
    await expect(options(page).first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/clinics");
  });

  test("opens a problem on the page that is already open", async ({ page }) => {
    for (const [word, id] of [["wastage", "1.3.2"], ["shift plan", "1.5.1"]] as const) {
      await field(page).fill(word);
      await options(page).filter({ hasText: "Restaurants and cafés" }).first().click();
      await expect(page).toHaveURL(`/restaurants#${id}`);
      await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
      await expect(page.locator(`[id="${id}"] details`)).toHaveAttribute("open", "");
    }
  });

  test("says when nothing matches, and all results opens the full page", async ({ page }) => {
    await field(page).fill("zebra");
    await expect(page.getByText("No problems match").first()).toBeVisible();
    await field(page).fill("invoice");
    await options(page).last().click();
    await expect(page).toHaveURL("/problems?q=invoice");
  });
});

test("the header stays on one line on the smallest phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phone only");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/about");
  expect((await page.getByRole("banner").boundingBox())?.height).toBeLessThan(64);
});

test("reusable tools say how many industries they suit, and open to show their problems", async ({ page }) => {
  await page.goto("/tools");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Build once, use again");
  await expect(page.getByRole("main").getByRole("button")).toHaveCount(content.sharedTools.length);
  const quotes = content.industries.filter((industry) =>
    industry.areas.some((area) => area.problems.some((problem) => problem.sharedTool === "quote-builder")),
  );
  const button = page.getByRole("button", { name: /^Quote builder/ });
  await expect(button).toContainText(`Suits ${quotes.length} industries`);
  await button.click();
  await expect(page).toHaveURL("/tools#quote-builder");
  const expected = content.industries
    .flatMap((industry) => industry.areas.flatMap((area) => area.problems))
    .filter((problem) => problem.sharedTool === "quote-builder");
  await expect(page.locator(".problem-link")).toHaveText(expected.map((problem) => problem.problem + problem.solution));
  await page.locator(".problem-link").first().click();
  await expect(page).toHaveURL(/#\d+\.\d\.\d$/);

  await page.goto("/restaurants");
  await page.locator('[id="1.3.1"]').locator("summary").click();
  await page.getByRole("link", { name: /Stock alerts/ }).first().click();
  await expect(page).toHaveURL("/tools#stock-alerts");
  await expect(page.getByRole("button", { name: /^Stock alerts/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: /^Stock alerts/ })).toBeInViewport();
});

test("the AI page groups every AI fix, and shows questions an owner can ask", async ({ page }) => {
  const extras = JSON.parse(readFileSync("src/content/extras.json", "utf8")) as Extras;
  const texts = new Map(content.industries.flatMap((industry) => industry.areas.flatMap((area) => area.problems)).map((item) => [item.id, item.problem + item.solution]));
  await page.goto("/ai");
  const main = page.getByRole("main");
  await expect(main.getByRole("button")).toHaveCount(extras.aiUses.length + 1);
  await main.getByRole("button", { name: /^Answer questions/ }).click();
  await expect(page).toHaveURL("/ai#ask");
  for (const question of Object.values(extras.aiQuestions)) await expect(main.getByText(question ?? "")).toBeVisible();
  for (const use of extras.aiUses) {
    await main.getByRole("button", { name: new RegExp(`^${use.name}`) }).click();
    const shown = await page.locator(".problem-link").allTextContents();
    expect(shown.toSorted()).toEqual(use.problems.map((id) => texts.get(id)).toSorted());
  }
  await page.locator(".problem-link").first().click();
  await expect(page).toHaveURL(/#\d+\.\d\.\d$/);
});

test("the about page shows the basis, the rules, contact details and no phone number", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText(content.meta.basis)).toBeVisible();
  for (const rule of content.rules) await expect(page.getByText(rule.text)).toBeVisible();
  await expect(page.getByText(content.facts[0]?.text ?? "")).toHaveCount(0);
  await expect(page.getByRole("link", { name: content.meta.author.email })).toBeVisible();
  expect(await page.content()).not.toMatch(/\+91|tel:/);
});
