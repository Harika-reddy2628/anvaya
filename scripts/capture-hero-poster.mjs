// Captures the hero posters from the live scene's composed first pose so the
// poster-to-canvas swap is not noticeable.
//
// Usage (with `npm run dev` or `npm run start` running):
//   node scripts/capture-hero-poster.mjs [baseUrl]
//
// Writes public/art/anvaya-connectors-desktop.webp (1600×1000) and
// public/art/anvaya-connectors-mobile.webp (720×900). Uses only the
// repository's Playwright Chromium; WebP encoding happens in the browser.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const baseUrl = process.argv[2] ?? "http://localhost:3000/";
const outputDir = fileURLToPath(new URL("../public/art/", import.meta.url));

const targets = [
  { name: "desktop", viewport: { width: 1440, height: 1000 }, size: [1600, 1000], quality: 0.86 },
  { name: "mobile", viewport: { width: 390, height: 844 }, size: [720, 900], quality: 0.84 },
];

const browser = await chromium.launch({
  // Prefer the GPU when present; Chromium falls back to software otherwise.
  args: ["--ignore-gpu-blocklist", "--enable-gpu"],
});

try {
  for (const { name, viewport, size, quality } of targets) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    const stage = page.locator("[data-hero-motion]");
    await stage.scrollIntoViewIfNeeded();
    await page.waitForSelector('[data-hero-motion][data-state="ready"]', { timeout: 30_000 });
    // Freeze within a frame of the composed pose and hide overlay controls.
    await page.locator("[data-hero-motion-control]").click();
    await page.addStyleTag({
      content:
        "[data-hero-motion-control], nextjs-portal { visibility: hidden !important; }",
    });
    // Capture the canvas alone over the stage background, never a previous poster.
    await page.locator("[data-hero-poster]").evaluate((poster) => poster.remove());
    await page.waitForTimeout(300);
    const png = await stage.screenshot({ type: "png" });

    const encoded = await page.evaluate(
      async ({ data, width, height, quality }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.imageSmoothingQuality = "high";
        // Cover-fit the stage capture into the poster's art-directed size.
        const scale = Math.max(width / image.width, height / image.height);
        const drawWidth = image.width * scale;
        const drawHeight = image.height * scale;
        context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
        return canvas.toDataURL("image/webp", quality).split(",")[1];
      },
      { data: png.toString("base64"), width: size[0], height: size[1], quality },
    );

    const file = `${outputDir}anvaya-connectors-${name}.webp`;
    const buffer = Buffer.from(encoded, "base64");
    await writeFile(file, buffer);
    console.log(`${name}: ${size[0]}×${size[1]}, ${(buffer.length / 1024).toFixed(1)} KB → ${file}`);
    await page.close();
  }
} finally {
  await browser.close();
}
