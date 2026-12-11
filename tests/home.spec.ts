import { expect, test, webkit } from "@playwright/test";

/*
 * The Ink home page (src/app/page.tsx): three colours only, no sideways
 * scroll at any width, films on desktop and stills on phones, headings
 * kept off their scenes, motion, the nav, the brief and the footer.
 */

const PAGES = ["/", "/not-a-page"];
const ALLOWED = [
  [244, 224, 198], // cream
  [13, 9, 7], // ink
  [227, 66, 34], // orange
];

function parse(c: string): number[] | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = "1"] = m[1].split(/[ ,/]+/).filter(Boolean);
  if (Number(a) === 0) return null;
  return [Number(r), Number(g), Number(b)];
}

for (const path of PAGES) {
  test(`${path}: only cream, ink and orange`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const colours: string[] = await page.evaluate(() => {
      const out = new Set<string>();
      const root = document.querySelector(".dm");
      if (!root) return [];
      for (const el of [root, ...root.querySelectorAll("*")]) {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        out.add(cs.color);
        out.add(cs.backgroundColor);
        if (parseFloat(cs.borderTopWidth) > 0) out.add(cs.borderTopColor);
        if (parseFloat(cs.borderBottomWidth) > 0) out.add(cs.borderBottomColor);
        if (el instanceof SVGElement && el.getAttribute("fill") && el.getAttribute("fill") !== "none") out.add(cs.fill);
      }
      return [...out];
    });
    const off = colours.map((c) => [c, parse(c)] as const).filter(([, rgb]) => rgb && !ALLOWED.some((a) => a.every((v, i) => Math.abs(v - rgb[i]) <= 1)));
    expect(off.map(([c]) => c)).toEqual([]);
  });

  for (const width of [360, 390, 768, 1024, 1440, 2560]) {
    test(`${path} at ${width}px: no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over).toBeLessThanOrEqual(0);
    });
  }
}

test("films: desktop plays the loop, every poster and still loads", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("load");
  await expect(page.locator('[data-film="table"] video')).toHaveCount(1);
  const broken = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll<HTMLImageElement>(".dm-film img")];
    for (const img of imgs) {
      img.loading = "eager";
      img.scrollIntoView();
    }
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => i.addEventListener("load", r, { once: true })))));
    return imgs.filter((i) => i.naturalWidth === 0).map((i) => i.currentSrc);
  });
  expect(broken).toEqual([]);
});

test("films: phones get the 6:5 still and no video", async () => {
  const browser = await webkit.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await page.goto(`${test.info().project.use.baseURL}/`);
  await page.waitForLoadState("load");
  expect(await page.locator(".dm video").count()).toBe(0);
  const src = await page.locator('[data-film="table"] img').evaluate((i: HTMLImageElement) => i.currentSrc);
  expect(src).toContain("table-phone.jpg");
  await browser.close();
});

test("home: the site's footer, in cream, with taps of 44px on phones", async () => {
  const browser = await webkit.launch();
  for (const width of [360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true });
    await page.goto(`${test.info().project.use.baseURL}/`);
    const footer = page.locator(".dm .ivf");
    await expect(footer).toHaveCount(1);
    await expect(footer.locator(".ivf-word")).toBeVisible();
    const hrefs = await footer.locator('nav[aria-labelledby="ivf-explore"] a').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs.every((h) => h?.startsWith("#d-"))).toBe(true);
    const small = await footer.locator("a, button").evaluateAll((els) =>
      els.filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()),
    );
    expect(small, `at ${width}px`).toEqual([]);
    const fills = await footer.locator("svg text, svg [fill]").evaluateAll((els) =>
      [...new Set(els.map((e) => getComputedStyle(e).fill))].filter((f) => f !== "none"),
    );
    expect(fills.filter((f) => !["rgb(244, 224, 198)", "rgb(13, 9, 7)", "rgb(227, 66, 34)"].includes(f))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.close();
  }
  await browser.close();
});

test("home: the hero and its Book a call fit the first screen", async ({ browser }) => {
  for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto("/");
    const box = await page.locator(".c-hero .c-under .dm-btn").boundingBox();
    expect(box!.y + box!.height, `at ${w}x${h}`).toBeLessThanOrEqual(h);
    await page.close();
  }
  const wk = await webkit.launch();
  for (const [w, h] of [[360, 740], [390, 844], [430, 932]]) {
    const page = await wk.newPage({ viewport: { width: w, height: h }, isMobile: true });
    await page.goto(`${test.info().project.use.baseURL}/`);
    const box = await page.locator(".c-hero .c-under .dm-btn").boundingBox();
    expect(box!.y + box!.height, `at ${w}x${h}`).toBeLessThanOrEqual(h);
    await page.close();
  }
  await wk.close();
});

test("home: one heading size; split title and scene headings stay off the scenes", async ({ page }) => {
  for (const [w, h] of [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const r = await page.evaluate(() => {
      const bad: string[] = [];
      const sizes = new Set([...document.querySelectorAll<HTMLElement>(".dm-c section > h2, .dm-c .c-scene h2, .dm-c .dm-wrap > h2")].map((e) => getComputedStyle(e).fontSize));
      // Hero: the table is 38% of the covering film's width, centred.
      const stage = document.querySelector(".c-stage")!.getBoundingClientRect();
      const half = Math.max(stage.width, (stage.height * 16) / 9) * 0.19;
      const mid = stage.left + stage.width / 2;
      const l = document.querySelector(".c-l")!.getBoundingClientRect();
      const rr = document.querySelector(".c-r")!.getBoundingClientRect();
      if (l.right > mid - half || l.left < stage.left) bad.push("hero left");
      if (rr.left < mid + half || rr.right > stage.right) bad.push("hero right");
      for (const scene of document.querySelectorAll<HTMLElement>(".c-scene")) {
        const box = scene.getBoundingClientRect();
        const sl = box.left + (box.width * parseFloat(scene.style.getPropertyValue("--sl"))) / 100;
        const sr = box.left + (box.width * parseFloat(scene.style.getPropertyValue("--sr"))) / 100;
        const hb = scene.querySelector("h2")!.getBoundingClientRect();
        const side = scene.dataset.side;
        if (side === "right" && hb.right > sl) bad.push(`${scene.querySelector("h2")!.id} meets its scene`);
        if (side === "left" && hb.left < sr) bad.push(`${scene.querySelector("h2")!.id} meets its scene`);
        if (hb.top < box.top || hb.bottom > box.bottom) bad.push(`${scene.querySelector("h2")!.id} leaves its scene`);
      }
      return { bad, sizes: [...sizes] };
    });
    expect(r.bad, `at ${w}x${h}`).toEqual([]);
    expect(r.sizes, `at ${w}x${h}`).toHaveLength(1);
  }
});

test("home motion: every block shows after scrolling, figures end on their values, all six reviews", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("html[data-ink-motion]")).toHaveCount(1);
  await expect(page.locator(".c-rot .sr-only li")).toHaveCount(6);
  await expect(page.locator(".c-names button")).toHaveCount(6);
  for (let y = 0; y < 12; y++) {
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1600);
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".dm-c [data-rv]")]
      .filter((el) => !el.hasAttribute("data-in") || Number(getComputedStyle(el).opacity) < 1)
      .map((el) => el.className || el.tagName),
  );
  expect(hidden).toEqual([]);
  const words = await page.evaluate(() => [...document.querySelectorAll(".dm-c .rv-wi")].filter((w) => getComputedStyle(w).transform !== "none").length);
  expect(words).toBe(0);
  const counts = await page.locator("[data-count]").evaluateAll((els) => els.map((e) => [e.textContent, (e as HTMLElement).dataset.count]));
  for (const [shown, value] of counts) expect(shown).toBe(value);
  await page.locator(".c-names button").nth(2).click();
  await expect(page.locator(".c-quote-in")).toContainText("seamless");
});

test("home motion: reduced motion shows everything at once, nothing hidden", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("html[data-ink-motion]")).toHaveCount(0);
  const anim = await page.evaluate(() =>
    [...document.querySelectorAll(".dm-c *")]
      .filter((e) => getComputedStyle(e).display !== "none" && getComputedStyle(e).animationName !== "none")
      .map((e) => e.className),
  );
  expect(anim).toEqual([]);
  const faded = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".dm-c [data-rv]")].filter((e) => Number(getComputedStyle(e).opacity) < 1).length);
  expect(faded).toBe(0);
  await ctx.close();
});

test("home nav: pill past the hero, hides going down, back going up, tone and active link follow the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.locator(".cn");
  await expect(nav).not.toHaveAttribute("data-pill", "");
  await page.evaluate(() => window.scrollTo(0, document.getElementById("d-read")!.offsetTop + 200));
  await page.mouse.wheel(0, 200);
  await expect(nav).toHaveAttribute("data-pill", "");
  await expect(nav).toHaveAttribute("data-hidden", "");
  await page.mouse.wheel(0, -150);
  await expect(nav).not.toHaveAttribute("data-hidden", "");
  await expect(nav).toHaveAttribute("data-tone", "ink");
  await page.evaluate(() => window.scrollTo(0, document.getElementById("d-work")!.offsetTop + 100));
  await expect(nav).toHaveAttribute("data-tone", "cream");
  await expect(page.locator('.cn-links a[aria-current="location"]')).toHaveText("Work");
  await page.evaluate(() => window.scrollTo(0, document.getElementById("d-services")!.offsetTop + 100));
  await expect(page.locator('.cn-links a[aria-current="location"]')).toHaveText("Services");
});

test("home nav: the phone menu opens, traps nothing it should not, closes on Escape and on a link", async () => {
  const browser = await webkit.launch();
  for (const width of [360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(`${test.info().project.use.baseURL}/`);
    await expect(page.locator(".cn-links")).toBeHidden();
    const menu = page.locator(".cn .cn-menu");
    const box = await menu.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await menu.click();
    const panel = page.locator("#cn-panel");
    await expect(panel).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await menu.click();
    await panel.getByRole("link", { name: "Services" }).click();
    await expect(panel).toBeHidden();
    await expect(page).toHaveURL(/#d-services$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.close();
  }
  await browser.close();
});

test("home brief: the site's form, six steps, in the Ink colours, sends a mailto brief", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const brief = page.locator(".c-brief");
  await brief.scrollIntoViewIfNeeded();
  await expect(brief.locator(".ivq-tag")).toHaveCount(6);
  const next = brief.locator(".ivq-next");
  await next.click();
  await expect(brief.locator(".ivq-error")).toBeVisible();
  await brief.locator('input[name="store"]').fill("oatleaf.example");
  await next.click();
  await brief.locator('input[name="sells"]').fill("Oat milk");
  await next.click();
  await brief.locator(".ivq-chip", { hasText: "Retention" }).click();
  await next.click();
  await brief.locator(".ivq-chip", { hasText: "500–2k" }).click();
  await next.click();
  await next.click();
  await brief.locator('input[name="email"]').fill("me@oatleaf.example");
  await page.evaluate(() => {
    // Keep the test page here: the mail app is not opened under test.
    window.addEventListener("beforeunload", (e) => e.preventDefault());
  });
  await next.click();
  const done = brief.locator(".ivq-done");
  await expect(done).toBeVisible();
  expect(await done.getAttribute("data-mailto")).toMatch(/^mailto:.*subject=Brief%3A%20oatleaf\.example/);
});

test("home brief: cream, ink and orange only, no green pebble, 44px taps on phones", async () => {
  const browser = await webkit.launch();
  for (const width of [360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true });
    await page.goto(`${test.info().project.use.baseURL}/`);
    const brief = page.locator(".c-brief");
    const fills = await brief.locator("svg [fill], svg [stroke]").evaluateAll((els) =>
      [...new Set(els.flatMap((e) => [getComputedStyle(e).fill, getComputedStyle(e).stroke]))].filter((f) => f !== "none"),
    );
    expect(fills.filter((f) => !["rgb(244, 224, 198)", "rgb(13, 9, 7)", "rgb(227, 66, 34)"].includes(f))).toEqual([]);
    const small = await brief.locator("button, a, input:not([type=checkbox]):not([type=radio]), .ivq-chip span").evaluateAll((els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height < 44; }).map((e) => e.outerHTML.slice(0, 60)),
    );
    expect(small, `at ${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.close();
  }
  await browser.close();
});

test("home, phones: the hero is centred, its still centred on the table; heading words keep their spaces", async () => {
  const browser = await webkit.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await page.goto(`${test.info().project.use.baseURL}/`);
  const mid = 195;
  for (const sel of [".c-hero .c-h1", ".c-hero .dm-lede", ".c-hero .dm-btn"]) {
    const r = await page.locator(sel).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const b = range.getBoundingClientRect();
      return b.left + b.width / 2;
    });
    expect(Math.abs(r - mid), sel).toBeLessThan(6);
  }
  // Every phone still: its scene's objects centred within 2%.
  const off = await page.evaluate(async () => {
    const names = ["table", "grid", "tools", "mail-ink", "phone-ink", "desk", "tower"];
    const out: string[] = [];
    for (const n of names) {
      const img = new Image();
      img.src = `/media/${n}-phone.jpg`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = 240;
      c.height = 200;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0, 240, 200);
      const d = g.getImageData(0, 0, 240, 200).data;
      const ink = ["desk", "tower", "mail-ink", "phone-ink"].includes(n);
      const ground = ink ? [13, 9, 7] : [244, 224, 198];
      let lo = 240, hi = 0;
      for (let x = 4; x < 236; x++) {
        let hits = 0;
        for (let y = 3; y < 197; y++) {
          const k = (y * 240 + x) * 4;
          if (Math.max(Math.abs(d[k] - ground[0]), Math.abs(d[k + 1] - ground[1]), Math.abs(d[k + 2] - ground[2])) > 110) hits++;
        }
        if (hits > 1) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
      }
      const centre = (lo + hi + 1) / 2 / 240;
      if (Math.abs(centre - 0.5) > 0.02) out.push(`${n} ${centre.toFixed(3)}`);
    }
    return out;
  });
  expect(off).toEqual([]);
  await browser.close();
});

test("home: heading words keep their spaces (desktop and phone)", async ({ page }) => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const gaps = await page.evaluate(() =>
      [...document.querySelectorAll("h2")].flatMap((h2) => {
        const ws = [...h2.querySelectorAll(".rv-w")].map((e) => e.getBoundingClientRect());
        return ws.slice(1).filter((b, i) => Math.abs(b.top - ws[i].top) < 4 && b.left - ws[i].right < 4).map(() => h2.id);
      }),
    );
    expect(gaps, `at ${w}px`).toEqual([]);
  }
});

test("home, phones: a space between “We are” and “Pebblon.”", async () => {
  const browser = await webkit.launch();
  for (const width of [360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true });
    await page.goto(`${test.info().project.use.baseURL}/`);
    const gap = await page.evaluate(() => {
      const a = document.querySelector(".c-l .c-in")!.getBoundingClientRect();
      const b = document.querySelector(".c-r .c-in")!.getBoundingClientRect();
      return Math.abs(a.top - b.top) < 4 ? b.left - a.right : 99;
    });
    expect(gap, `at ${width}px`).toBeGreaterThan(6);
    await page.close();
  }
  await browser.close();
});
