import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Content } from "../src/content/schema";

const content = JSON.parse(readFileSync("src/content/content.json", "utf8")) as Content;

test("choose an industry from the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(content.meta.title);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(10);
  await page.locator("#industries").getByRole("link", { name: /Restaurants and cafés/ }).click();
  await expect(page).toHaveURL("/restaurants");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Restaurants and cafés");
});

test("industry pages show the text of content.json exactly", async ({ page }) => {
  for (const industry of content.industries) {
    await page.goto(`/${industry.slug}`);
    await expect(page.locator("h1")).toHaveText(industry.name);
    await expect(page.getByText(industry.lead, { exact: true })).toBeVisible();
    const rows = await page.locator(".problem-row").evaluateAll((items) =>
      items.map((item) => [item.id, item.querySelector("h3")?.textContent, item.querySelector(".fix")?.textContent]),
    );
    expect(rows).toEqual(
      industry.areas.flatMap((area) => area.problems.map((problem) => [problem.id, problem.problem, problem.solution])),
    );
  }
});

test("a problem link scrolls to its row and highlights it", async ({ page }) => {
  await page.goto("/restaurants#1.5.3");
  const row = page.locator('[id="1.5.3"]');
  await expect(row).toHaveAttribute("data-highlight", "");
  await expect(row.locator("details")).toHaveAttribute("open", "");
  await expect(row).toBeInViewport();
  await expect(row).not.toHaveAttribute("data-highlight", "", { timeout: 4000 });
});

test("nothing talks about buying ready-made tools, and removed pages stay gone", async ({ request }) => {
  const paths = ["/", "/problems", "/tools", "/ai", "/about", ...content.industries.map(({ slug }) => `/${slug}`)];
  for (const path of paths) expect(await (await request.get(path)).text(), path).not.toMatch(/ready-made|my list/i);
  for (const path of ["/list", "/overview"]) expect((await request.get(path)).status(), path).toBe(404);
});

test("unknown addresses show the 404 page", async ({ page }) => {
  const response = await page.goto("/not-an-industry");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Looks like you’re stuck");
  await expect(page.locator('[aria-current="page"]')).toHaveCount(0);
  await page.getByRole("link", { name: "Search problems" }).click();
  await expect(page).toHaveURL("/problems");
  await page.goto("/not-an-industry");
  await page.getByRole("link", { name: "Go to home" }).click();
  await expect(page).toHaveURL("/");
});

for (const path of ["/", "/restaurants", "/textile", "/problems", "/tools", "/tools#quote-builder", "/ai", "/ai#ask", "/ai#predict", "/about", "/not-an-industry"]) {
  test(`no accessibility problems on ${path}`, async ({ page }) => {
    await page.goto(path);
    // The header may still be leaving after a jump to a problem.
    await page.waitForTimeout(200);
    await page.evaluate(() => Promise.allSettled(document.getAnimations().map((item) => item.finished)));
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((item) => `${item.id}: ${item.nodes[0]?.html}`)).toEqual([]);
  });
}

test("no sideways scrolling at any width", async ({ page, isMobile }) => {
  test.skip(isMobile, "Widths are set here");
  for (const path of ["/", "/restaurants", "/manufacturing", "/problems", "/tools#quote-builder", "/ai#ask", "/ai#predict", "/about"]) {
    await page.goto(path);
    for (const width of [320, 360, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560, 3840]) {
      await page.setViewportSize({ width, height: 800 });
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

const extras = JSON.parse(readFileSync("src/content/extras.json", "utf8")) as { needs: Record<string, string[]> };

test("an industry shows all 25 problems at once, closed until pressed", async ({ page }) => {
  await page.goto("/restaurants");
  await expect(page.locator(".problem-row:visible")).toHaveCount(25);
  await expect(page.locator("details[open]")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("button")).toHaveText(["Change industry"]);
  const row = page.locator('[id="1.3.1"]');
  await row.locator("summary").click();
  await expect(row.locator("li")).toHaveText(extras.needs["1.3.1"] ?? []);
  await row.getByRole("link").click();
  await expect(page).toHaveURL(/tools/);
  await page.goBack();
  await expect(row).toBeInViewport();
});

test("a tool's problem opens on its industry page", async ({ page }) => {
  await page.goto("/tools#stock-alerts");
  await page.locator('a[href="/restaurants#1.3.1"]').first().click();
  await expect(page).toHaveURL("/restaurants#1.3.1");
  await expect(page.locator('[id="1.3.1"]')).toBeInViewport();
  await expect(page.locator('[id="1.3.1"]')).toBeFocused();
});

test("another industry can be chosen without going home", async ({ page }) => {
  await page.goto("/restaurants");
  await page.getByRole("button", { name: "Change industry" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Clinics and healthcare" }).click();
  await expect(page).toHaveURL("/clinics");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clinics and healthcare");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("the main places are always one press away", async ({ page, isMobile }) => {
  await page.goto("/about");
  const main = page.getByRole("navigation", { name: "Main" });
  await expect(main.getByRole("link")).toHaveText(isMobile ? ["Industries", "Search", "Reusable tools"] : ["Industries", "Reusable tools", "What AI can do", "About"]);
  await main.getByRole("link", { name: "Reusable tools" }).click();
  await expect(page).toHaveURL("/tools");
  await expect(main.getByRole("link", { name: "Reusable tools" })).toHaveAttribute("aria-current", "page");
  if (isMobile) {
    await main.getByRole("link", { name: "Search" }).click();
    await expect(page).toHaveURL("/problems");
  }
  await main.getByRole("link", { name: "Industries" }).click();
  await expect(page).toHaveURL("/");
  if (!isMobile) {
    for (const [name, path] of [["What AI can do", "/ai"], ["About", "/about"]] as const) {
      await main.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
    }
    return;
  }
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "What AI can do", exact: true }).click();
  await expect(page).toHaveURL("/ai");
});

test("a tap on a slow connection shows the next page's outline", async ({ page }) => {
  await page.route(/_rsc=/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue().catch(() => {});
  });
  await page.goto("/");
  await page.locator("#industries").getByRole("link", { name: "Travel and tourism" }).click();
  await expect(page.locator("[data-opening]")).toBeVisible();
  await expect(page.locator("[data-opening]")).toContainText("Travel and tourism");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Travel and tourism");
  await expect(page.locator("[data-opening]")).toHaveCount(0);
});

test("the name stays at the bottom of the screen on short pages", async ({ page, isMobile }) => {
  for (const path of ["/ai", "/not-an-industry"]) {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const box = await page.getByRole("contentinfo").boundingBox();
    const height = page.viewportSize()?.height ?? 0;
    expect((box?.y ?? 0) + (box?.height ?? 0), path).toBeGreaterThanOrEqual(height - 1);
    const text = await page.getByRole("contentinfo").getByText("Nandalal M").boundingBox();
    if (isMobile) expect((text?.y ?? 0) + (text?.height ?? 0), path).toBeLessThan((await page.getByRole("navigation", { name: "Main" }).boundingBox())?.y ?? 0);
  }
});

test("the header's colour reaches both edges of wide screens", async ({ page, isMobile }) => {
  test.skip(isMobile, "Widths are set here");
  await page.goto("/");
  for (const width of [1024, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    const [bar, screen] = await page.evaluate(() => [document.querySelector(".header-bar")?.getBoundingClientRect().width, document.documentElement.clientWidth]);
    expect(bar, `${width}px`).toBe(screen);
  }
});
