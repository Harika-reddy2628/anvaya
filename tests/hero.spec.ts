import { expect, test, type Page } from "@playwright/test";

const stage = (page: Page) => page.locator("[data-hero-motion]");

// Counts WebGL draw calls so tests can assert that the scene loop actually
// stops, rather than relying on timing or pixels.
async function countDraws(page: Page) {
  await page.addInitScript(() => {
    const state = window as unknown as { heroDraws: number };
    state.heroDraws = 0;
    for (const proto of [
      WebGLRenderingContext.prototype,
      WebGL2RenderingContext.prototype,
    ]) {
      for (const method of ["drawElements", "drawArrays"] as const) {
        const original = proto[method] as (...args: unknown[]) => void;
        (proto as unknown as Record<string, unknown>)[method] = function (
          this: unknown,
          ...args: unknown[]
        ) {
          state.heroDraws += 1;
          return original.apply(this, args);
        };
      }
    }
  });
}

const draws = (page: Page) =>
  page.evaluate(() => (window as unknown as { heroDraws: number }).heroDraws);

async function expectStill(page: Page) {
  const before = await draws(page);
  await page.waitForTimeout(400);
  expect(await draws(page)).toBe(before);
}

async function expectMoving(page: Page) {
  const before = await draws(page);
  await expect.poll(() => draws(page)).toBeGreaterThan(before);
}

test("hero content and poster are immediate, with no legacy artwork", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  const legacy: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (/lotus|palash|water/i.test(request.url())) legacy.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("[data-studio-intro]")).toHaveCount(0);
  await expect(page.locator("#hero-heading")).toHaveText(
    "Ambitious ideas. Connected engineering. Working products.",
  );
  const hero = page.locator("[data-cinematic-hero]");
  await expect(hero).toContainText("founders and CTOs");
  const mobile = testInfo.project.name.includes("mobile");
  await expect(page.locator("[data-hero-poster] img")).toHaveJSProperty(
    "naturalWidth",
    mobile ? 720 : 1600,
  );
  const box = await stage(page).boundingBox();
  // 16:10 (4:5 on mobile), capped on short desktop screens so the stage
  // never demands a tall fixed viewport.
  const ratio = box!.width / box!.height;
  if (mobile) expect(ratio).toBeCloseTo(0.8, 1);
  else expect(ratio).toBeGreaterThanOrEqual(1.55);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath("hero.png") });
  await hero.getByRole("link", { name: "Explore our work", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  expect(legacy).toEqual([]);
  expect(errors).toEqual([]);
});

test("live scene reveals after its first frame and pauses on request", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === "reduced-motion",
    "Reduced motion receives the poster",
  );
  await countDraws(page);
  await page.goto("/");
  await expect(stage(page)).toHaveAttribute("data-state", "ready", {
    timeout: 15_000,
  });
  const canvas = page.locator("[data-hero-canvas]");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("[data-hero-poster]")).toBeHidden();
  await expectMoving(page);

  const control = page.getByRole("button", { name: "Pause motion" });
  await control.click();
  await expect(page.getByRole("button", { name: "Resume motion" })).toBeFocused();
  await expectStill(page);
  await page.getByRole("button", { name: "Resume motion" }).click();
  await expectMoving(page);
  await page.screenshot({ path: testInfo.outputPath("hero-live.png") });
});

test("scene suspends offscreen and is torn down on navigation", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop covers lifecycle");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await countDraws(page);
  await page.goto("/");
  await expect(stage(page)).toHaveAttribute("data-state", "ready");
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await expectStill(page);
  await page.evaluate(() => scrollTo(0, 0));
  await expectMoving(page);

  await page.locator("header").getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
  await page.goBack();
  await expect(stage(page)).toHaveAttribute("data-state", "ready");
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("missing WebGL keeps the poster and project actions", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop covers graphics failure");
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      options?: unknown,
    ) {
      if (kind.startsWith("webgl")) return null;
      return original.call(this, kind, options);
    } as typeof original;
  });
  await page.goto("/");
  await expect(stage(page)).toHaveAttribute("data-state", "failed");
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
  await expect(page.locator("[data-hero-poster] img")).toBeVisible();
  await expect(page.locator("[data-hero-motion-control]")).toHaveCount(0);
  await page
    .locator("[data-cinematic-hero]")
    .getByRole("link", { name: "Start a project", exact: true })
    .click();
  await expect(page).toHaveURL(/\/project$/);
});

test("context loss returns to the poster without retrying", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop covers context loss");
  await page.goto("/");
  await expect(stage(page)).toHaveAttribute("data-state", "ready");
  await page.locator("[data-hero-canvas]").evaluate((canvas) => {
    const context =
      (canvas as HTMLCanvasElement).getContext("webgl2") ??
      (canvas as HTMLCanvasElement).getContext("webgl");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(stage(page)).toHaveAttribute("data-state", "failed");
  await expect(page.locator("[data-hero-poster] img")).toBeVisible();
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
  await page.waitForTimeout(500);
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
});

test("reduced motion shows the poster, including changes mid-session", async ({
  page,
}, testInfo) => {
  test.skip(
    !["desktop", "reduced-motion"].includes(testInfo.project.name),
    "Chromium desktop projects cover preference changes",
  );
  await page.goto("/");
  if (testInfo.project.name === "reduced-motion") {
    await expect(stage(page)).toHaveAttribute("data-state", "poster");
    await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
    await expect(page.locator("[data-hero-motion-control]")).toHaveCount(0);
    await expect(page.locator("[data-hero-poster] img")).toBeVisible();
    return;
  }
  await expect(stage(page)).toHaveAttribute("data-state", "ready");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage(page)).toHaveAttribute("data-state", "poster");
  await expect(page.locator("[data-hero-canvas]")).toHaveCount(0);
  await expect(page.locator("[data-hero-poster] img")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(stage(page)).toHaveAttribute("data-state", "ready");
});
