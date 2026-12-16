import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const outputDirectory = new URL("../docs/screens/", import.meta.url);
await mkdir(outputDirectory, { recursive: true });

const captures = [
  ...["success", "loading", "empty", "error"].flatMap((state) =>
    [375, 768, 1440].map((width) => ({
      screen: "home",
      state,
      width,
      path: state === "success" ? "/" : `/?state=${state}`,
    })),
  ),
  ...[
    { state: "ready", path: "/symptoms" },
    { state: "error", path: "/symptoms?state=error" },
    { state: "success", path: "/symptoms?state=success" },
  ].map(({ state, path }) => ({ screen: "symptoms", state, width: 375, path })),
  ...[768, 1440].map((width) => ({
    screen: "symptoms",
    state: "success",
    width,
    path: "/symptoms?state=success",
  })),
];
const screenFilter = process.env.SCREEN_FILTER;
const selectedCaptures = screenFilter
  ? captures.filter(({ screen }) => screen === screenFilter)
  : captures;

const browser = await chromium.launch({ headless: true });
try {
  for (const capture of selectedCaptures) {
    const page = await browser.newPage({
      viewport: { width: capture.width, height: 900 },
      deviceScaleFactor: 1,
    });
    await page.goto(new URL(capture.path, baseUrl).toString(), {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    if (dimensions.content > dimensions.viewport) {
      throw new Error(
        `Horizontal overflow on ${capture.path} at ${capture.width}px: ${JSON.stringify(dimensions)}`,
      );
    }
    const fileName = `${capture.screen}-${capture.state}-${capture.width}.png`;
    await page.screenshot({
      path: new URL(fileName, outputDirectory).pathname,
      fullPage: true,
      animations: "disabled",
    });
    console.log(`Saved ${fileName}`);
    await page.close();
  }
} finally {
  await browser.close();
}
