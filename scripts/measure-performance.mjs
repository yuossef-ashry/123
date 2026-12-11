import { chromium } from "@playwright/test";

const baseURL = process.env.PHAROS_TEST_URL ?? "http://127.0.0.1:3437";
const width = Number(process.env.PHAROS_PERF_WIDTH ?? 390);
const repetitions = Number(process.env.PHAROS_PERF_RUNS ?? 3);
const paths = process.argv.length > 2
  ? process.argv.slice(2)
  : ["/en", "/ar/cars", "/en/configure/bmw/3-series", "/ar/finance"];

if (!Number.isSafeInteger(width) || width < 240 || !Number.isSafeInteger(repetitions) || repetitions < 1 || repetitions > 10) {
  throw new Error("Set PHAROS_PERF_WIDTH to an integer of at least 240 and PHAROS_PERF_RUNS to 1 through 10.");
}

function installObservers() {
  const supported = PerformanceObserver.supportedEntryTypes;
  const measure = (type, callback, options = {}) => {
    if (supported.includes(type)) {
      new PerformanceObserver((list) => list.getEntries().forEach(callback))
        .observe({ type, buffered: true, ...options });
    }
  };

  const state = {
    lcp: null,
    cls: 0,
    interactions: new Map(),
    themeClickToNextFrameMs: null,
    supported: supported.filter((type) => ["largest-contentful-paint", "layout-shift", "event"].includes(type)),
  };
  window.pharosLab = state;

  measure("largest-contentful-paint", (entry) => {
    state.lcp = {
      startTime: entry.startTime,
      element: entry.element?.tagName ?? null,
      image: entry.url ? new URL(entry.url).pathname : null,
    };
  });

  let sessionStart = 0;
  let previousShift = 0;
  let sum = 0;
  measure("layout-shift", (entry) => {
    if (entry.hadRecentInput) return;
    const time = entry.startTime;
    if (sum === 0 || time - previousShift > 1000 || time - sessionStart > 5000) {
      sessionStart = time;
      sum = 0;
    }
    sum += entry.value;
    previousShift = time;
    state.cls = Math.max(state.cls, sum);
  });

  measure("event", (entry) => {
    if (entry.interactionId) {
      const previous = state.interactions.get(entry.interactionId) ?? 0;
      state.interactions.set(entry.interactionId, Math.max(previous, entry.duration));
    }
  }, { durationThreshold: 16 });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(".themeToggle")) return;
    const start = performance.now();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      state.themeClickToNextFrameMs = performance.now() - start;
    }));
  }, { capture: true });
}

async function sample(browser, path) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  try {
    const page = await context.newPage();
    const failures = [];
    page.on("requestfailed", (request) => {
      if (request.failure()?.errorText !== "net::ERR_ABORTED") {
        failures.push({ path: new URL(request.url()).pathname, error: request.failure()?.errorText });
      }
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        failures.push({ path: new URL(response.url()).pathname, status: response.status() });
      }
    });
    page.on("pageerror", (error) => failures.push({ pageError: error.message }));
    await page.addInitScript(installObservers);
    const response = await page.goto(new URL(path, baseURL).href, { waitUntil: "load", timeout: 20_000 });
    await page.evaluate(() => document.fonts.ready);
    // Use a fixed observation window so the initial image and reveal timing settle before the test click.
    await page.waitForTimeout(1000);
    const before = await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      const resources = performance.getEntriesByType("resource");
      const buckets = { script: [], css: [], image: [], font: [], other: [] };
      for (const resource of resources) {
        const name = new URL(resource.name).pathname;
        const type = /\.js$/.test(name) ? "script"
          : /\.css$/.test(name) ? "css"
            : /\.(woff2?|ttf)$/.test(name) ? "font"
              : resource.initiatorType === "img" || /\.(avif|jpe?g|png|svg|webp)$/.test(name) ? "image"
                : "other";
        buckets[type].push(resource);
      }
      return {
        ttfbMs: navigation?.responseStart ?? null,
        domContentLoadedMs: navigation?.domContentLoadedEventEnd ?? null,
        lcp: window.pharosLab.lcp,
        cls: window.pharosLab.supported.includes("layout-shift") ? window.pharosLab.cls : null,
        requestCount: resources.length,
        resources: Object.fromEntries(Object.entries(buckets).map(([type, entries]) => [type, {
          count: entries.length,
          transferBytes: entries.reduce((total, entry) => total + entry.transferSize, 0),
          encodedBodyBytes: entries.reduce((total, entry) => total + entry.encodedBodySize, 0),
          decodedBodyBytes: entries.reduce((total, entry) => total + entry.decodedBodySize, 0),
        }])),
      };
    });

    const toggle = page.locator("button.themeToggle");
    if (await toggle.isVisible()) {
      await toggle.click();
      await page.waitForFunction(() => window.pharosLab.themeClickToNextFrameMs !== null);
    }
    const interaction = await page.evaluate(() => {
      const { interactions, themeClickToNextFrameMs, supported } = window.pharosLab;
      return {
        themeClickToNextFrameMs,
        eventTimingSupported: supported.includes("event"),
        // Chromium rounds the duration and omits events below its reporting threshold.
        longestRecordedInteractionMs: interactions.size ? Math.max(...interactions.values()) : null,
        recordedInteractions: interactions.size,
      };
    });

    return { httpStatus: response?.status() ?? null, ...before, interaction, failures };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ channel: process.env.PHAROS_BROWSER_CHANNEL ?? "chrome" });
try {
  const routes = [];
  for (const path of paths) {
    const samples = [];
    for (let run = 0; run < repetitions; run += 1) samples.push(await sample(browser, path));
    routes.push({ path, samples });
  }
  console.log(JSON.stringify({
    baseURL,
    chromiumVersion: browser.version(),
    viewport: { width, height: 900 },
    methodology: "Cold browser context per sample, no artificial throttling, page load plus 1000 ms before snapshot, one theme toggle after snapshot. Event timing is a lab proxy, not field INP.",
    routes,
  }, null, 2));
} finally {
  await browser.close();
}
