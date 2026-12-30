import { expect, test, type Page } from "@playwright/test";

test("without JavaScript everything is visible", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3100/restaurants");
  await expect(page.locator(".problem-row:visible")).toHaveCount(25);
  await context.close();
});

test("an industry page opens without its name moving", async ({ page }) => {
  await page.goto("/");
  await page.locator("#industries").getByRole("link", { name: /Travel and tourism/ }).click();
  await expect(page).toHaveURL("/travel");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Travel and tourism");
  expect(await page.evaluate(() => document.getAnimations().some((item) => item.effect instanceof KeyframeEffect && item.effect.pseudoElement?.includes("view-transition")))).toBe(false);
});

test.describe("the phone sheet", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phone only");
    await page.goto("/restaurants");
    await page.getByRole("button", { name: "Change industry" }).click();
    await expect(page.getByRole("dialog").getByRole("listitem")).toHaveCount(10);
    await page.waitForTimeout(400);
  });

  const drag = async (page: Page, by: number, steps = 8) => {
    const box = await page.getByRole("dialog").getByRole("heading").boundingBox();
    if (!box) throw new Error("The sheet has no heading");
    const y = box.y + box.height / 2;
    await page.mouse.move(120, y);
    await page.mouse.down();
    for (let step = 1; step <= steps; step++) {
      await page.mouse.move(120, y + (by * step) / steps);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(120);
  };
  const shift = (page: Page) =>
    page.evaluate(() => (document.querySelector("dialog[open]")?.getBoundingClientRect().bottom ?? 0) - window.innerHeight);

  test("resists being pulled up and springs back", async ({ page }) => {
    await drag(page, -200);
    const pulled = await shift(page);
    expect(pulled).toBeLessThan(-15);
    expect(pulled).toBeGreaterThan(-90);
    await page.mouse.up();
    await expect.poll(async () => Math.abs(await shift(page))).toBeLessThan(1);
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("a short pull down springs back, a long one closes", async ({ page }) => {
    await drag(page, 40);
    expect(Math.abs((await shift(page)) - 40)).toBeLessThan(2);
    await page.mouse.up();
    await expect.poll(async () => Math.abs(await shift(page))).toBeLessThan(1);
    await drag(page, 250, 3);
    await page.mouse.up();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("button", { name: "Change industry" })).toBeFocused();
  });

  test("the page takes taps while the sheet is still closing", async ({ page }) => {
    await page.keyboard.press("Escape");
    const target = await page.evaluate(() => {
      const bar = document.querySelector('nav[aria-label="Main"] a[href="/problems"]');
      const box = bar?.getBoundingClientRect();
      const moving = document.querySelector("dialog")?.getAnimations().length;
      return { moving, hit: box && bar?.contains(document.elementFromPoint(box.left + 20, box.top + 20)) };
    });
    expect(target.moving).toBeGreaterThan(0);
    expect(target.hit).toBe(true);
    await expect(page.locator("dialog").first()).toBeHidden();
    await expect(page.locator("dialog li")).toHaveCount(0);
  });
});

test.describe("with less motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("nothing moves and everything still works", async ({ page }) => {
    await page.goto("/restaurants");
    await page.getByRole("button", { name: "Change industry" }).click();
    const moved = await page.evaluate(() =>
      document.querySelector("dialog")?.getAnimations().map((item) => (item instanceof CSSTransition ? item.transitionProperty : "")),
    );
    expect(moved).not.toContain("scale");
    expect(moved).not.toContain("translate");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog").first()).toBeHidden();
  });
});

test("the header leaves on the way down and returns on the way up", async ({ page }) => {
  await page.goto("/restaurants");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const header = page.getByRole("banner");
  const bottom = async () => {
    const box = await header.boundingBox();
    return box ? box.y + box.height : 0;
  };
  await expect.poll(bottom).toBeGreaterThan(50);
  await page.mouse.move(150, 400);
  await page.mouse.wheel(0, 900);
  await expect.poll(bottom).toBeLessThanOrEqual(0);
  await page.mouse.wheel(0, -200);
  await expect.poll(bottom).toBeGreaterThan(50);
  await page.mouse.wheel(0, 900);
  await expect.poll(bottom).toBeLessThanOrEqual(0);
  await header.getByRole("link").last().focus();
  await page.keyboard.press("Shift+Tab");
  await expect.poll(bottom).toBeGreaterThan(50);
});

test("the header slides and never turns see-through", async ({ page }) => {
  await page.goto("/restaurants");
  const time = await page.getByRole("banner").evaluate((item) => getComputedStyle(item).transitionDuration);
  expect(parseFloat(time)).toBe(0.3);
  await page.evaluate(() => (document.documentElement.dataset.header = "away"));
  await page.waitForTimeout(120);
  await expect(page.getByRole("banner")).toHaveCSS("opacity", "1");
});

test("a short page does not shift when a dialog opens", async ({ page }) => {
  await page.goto("/restaurants");
  const left = () => page.locator("h1").evaluate((item) => item.getBoundingClientRect().left);
  const before = await left();
  await page.getByRole("button", { name: "Change industry" }).click();
  await page.waitForTimeout(400);
  expect(await left()).toBe(before);
});

test("a mouse wheel scrolls smoothly, and not behind an open dialog", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones keep their own scrolling");
  await page.goto("/restaurants");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(700, 300);
  await page.mouse.wheel(0, 500);
  const early = await page.evaluate(() => window.scrollY);
  expect(early).toBeLessThan(450);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

  const left = () => page.locator("h1").evaluate((item) => item.getBoundingClientRect().left);
  const before = await left();
  await page.getByRole("button", { name: "Change industry" }).click();
  await page.waitForTimeout(400);
  expect(await left()).toBe(before);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe("the phone menu", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phone only");
    await page.goto("/restaurants");
  });
  const top = (page: Page) => page.locator("h1").evaluate((item) => item.getBoundingClientRect().top);

  test("pushes the page down, and closes from the button, the page and Escape", async ({ page }) => {
    const button = page.getByRole("button", { name: "Menu" });
    const panel = page.getByRole("navigation", { name: "Menu" });
    const before = await top(page);
    const expectClosed = async () => {
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toBeHidden();
      await expect.poll(() => top(page)).toBe(before);
    };
    const open = async () => {
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect.poll(async () => Math.round((await top(page)) - before)).toBe(120);
      await expect(panel.getByRole("link")).toHaveCount(2);
    };

    await open();
    await button.click();
    await expectClosed();
    await open();
    await page.mouse.click(180, 500);
    await expectClosed();
    await open();
    await page.keyboard.press("Escape");
    await expectClosed();
    await expect(button).toBeFocused();
    await open();
    await panel.getByRole("link", { name: "What AI can do" }).click();
    await expect(page).toHaveURL("/ai");
    await expect(panel).toBeHidden();
  });

  test("closes when the page is scrolled, and one fast flick hides the header too", async ({ page }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
    await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
    await expect.poll(() => page.locator(".site-header").evaluate((item) => item.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
  });
});

test("a loading bar shows only while a page is slow", async ({ page }) => {
  await page.goto("/");
  const travel = page.locator("#industries").getByRole("link", { name: "Travel and tourism" });
  await page.evaluate(() => {
    const seen = window as { bars?: number };
    seen.bars = 0;
    new MutationObserver(() => (seen.bars! += document.querySelectorAll("[data-loading-bar]").length)).observe(document.body, { childList: true, subtree: true });
  });
  await page.waitForLoadState("networkidle");
  await travel.click();
  await expect(page).toHaveURL("/travel");
  expect(await page.evaluate(() => (window as { bars?: number }).bars)).toBe(0);

  await page.route(/_rsc=/, async (route) => {
    await new Promise((done) => setTimeout(done, 1200));
    await route.continue().catch(() => {});
  });
  await page.goto("/about");
  await page.getByRole("link", { name: /^Unstuck/ }).click();
  await expect(page.locator("[data-loading-bar]")).toBeVisible();
  await expect(page).toHaveURL("/");
  await expect(page.locator("[data-loading-bar]")).toHaveCount(0);
});

test("the home icons draw themselves the first time and on refresh, not on every return", async ({ page, isMobile }) => {
  test.skip(isMobile, "Uses the wide menu");
  await page.addInitScript(() => {
    const counter = window as unknown as { drawn: number };
    counter.drawn = 0;
    document.addEventListener("animationend", (event) => event.animationName === "draw" && counter.drawn++, true);
  });
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
  const menu = page.getByRole("navigation", { name: "Main" });

  await page.goto("/about");
  await menu.getByRole("link", { name: "Industries" }).click();
  await expect.poll(drawn).toBe(10);

  await menu.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/about/);
  await menu.getByRole("link", { name: "Industries" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("250");
  await page.waitForTimeout(1400);
  expect(await drawn()).toBe(10);

  await page.reload();
  await expect.poll(drawn).toBe(10);
});
