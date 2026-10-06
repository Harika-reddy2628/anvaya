import { expect, test } from "@playwright/test";

const commercialCopy = /[$₹]\s*\d|\bpricing\b|\bindicative investment\b|\b(?:50|100)%\b|\bfinal payment\b/i;

test("homepage omits prices through service selection and local brief preparation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#pricing, #brief-budget, .service-price, .estimate, .estimate-assumptions")).toHaveCount(0);
  expect(await page.locator("main").innerText()).not.toMatch(commercialCopy);
  const tabs = page.getByRole("tablist", { name: "Choose your project goal" }).getByRole("tab");
  for (let index = 0; index < 4; index++) {
    await tabs.nth(index).click();
    expect(await page.locator("main").innerText()).not.toMatch(commercialCopy);
  }
  for (const summary of await page.locator(".faq-item summary").all()) await summary.click();
  await page.getByLabel("Your name", { exact: false }).fill("Studio Client");
  await page.getByLabel("Email", { exact: false }).fill("client@example.com");
  await page.getByLabel("What would success look like?", { exact: false }).fill("Improve the usability and performance of our existing product.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Prepare brief" }).click();
  const result = page.getByRole("region", { name: "Prepared project brief" });
  await expect(result).toContainText("It has not been submitted or sent.");
  expect(await page.locator("main").innerText()).not.toMatch(commercialCopy);
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download brief" }).click();
  const download = await downloadEvent;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const text = Buffer.concat(chunks).toString("utf8");
  expect(text).toContain("Engagement: Monthly engineering retainer");
  expect(text).not.toMatch(commercialCopy);
});

test("service and project routes retain commercial scope and terms", async ({ page }) => {
  await page.goto("/services/product");
  await expect(page.locator("main")).toContainText("$3,500");
  await page.goto("/project?service=automation");
  await expect(page.locator("#brief-budget")).toBeVisible();
  await expect(page.locator(".brief-summary")).toContainText("$1,500–$3,500");
  await page.goto("/terms");
  await expect(page.locator("main")).toContainText("50%");
});
