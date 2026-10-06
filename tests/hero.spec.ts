import { expect, test } from "@playwright/test";

test("hero explains the offer and gives direct service and project paths", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const hero = page.getByRole("region", { name: "Engineering, connected." });
  await expect(hero).toBeVisible();
  await expect.poll(() => hero.locator("[data-hero-image]").evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(hero.getByRole("heading", { name: "Services & solutions" })).toBeVisible();
  await expect(hero.getByRole("heading", { name: "What to expect" })).toBeVisible();
  await expect(hero.getByRole("heading", { name: "Why choose Anvaya" })).toBeVisible();
  for (const id of ["product", "automation", "spatial", "interface"]) {
    await expect(hero.locator(`a[href="/services/${id}"]`)).toBeVisible();
  }
  await hero.getByRole("link", { name: "Start a project", exact: true }).click();
  await expect(page).toHaveURL(/\/project$/);
  await expect(page.getByRole("button", { name: "Prepare brief" })).toBeVisible();
});

test("homepage content does not depend on a graphics runtime", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.route("**/*", (route) => route.request().resourceType() === "image" ? route.abort() : route.continue());
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args) {
      if (String(args[0]).includes("webgl")) return null;
      return getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-water-canvas], [data-water-cursor], [data-studio-intro]")).toHaveCount(0);
  await page.getByRole("link", { name: "Explore our work", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator(".work-story .pin-spacer")).toHaveCount(0);
  expect(requests.filter((url) => /dreamy-lotus|water\.(?:vert|frag)|palash/i.test(url))).toEqual([]);
});

test("motion preference changes preserve immediate content and navigation", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Explore our work", exact: true }).click();
  await expect(page.locator("#work")).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("header").getByRole("link", { name: "Start a project", exact: true }).click();
  await expect(page).toHaveURL(/\/project$/);
});
