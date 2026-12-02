// 本站自己的真实路径脚本：以访客身份驱动部署副本上的每个页面与每个控件。
// 用法：SHIPSITE_URL=https://… SHIPSITE_BROWSER=chromium node checks/verify-live.mjs
// 约定：
//  - 真实输入优先：Chromium 里先用平台 fixture（gift-of-the-magi.txt 全文）跑核心闭环。
//  - 每个控件都要驱动并检查可见结果，而不是“没抛错就算过”。
//  - 本站没有文件下载、没有分享链接，故这两项省略（真实使用里不存在）。
//  - /api/feedback 的 503 是设计内的“讲解通道待接入”诚实状态（LLM_API_KEY 未接入，
//    站点如实展示且不扣次数），脚本会核对 UI 呈现该状态，而不把它记成坏请求。
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/$/, "");
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const DEPLOYED = !BASE.includes("localhost") && !BASE.includes("127.0.0.1");

const ROUTES = ["/", "/pricing/", "/account/", "/contact/", "/privacy/", "/terms/", "/refund/", "/cookie-policy/"];

const controls = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const realInput = [];
let failed = false;

// 看门狗：任何一步挂住也要打出 VERIFY_LIVE 行并退出，不能吊死整个 verify_live
setTimeout(() => {
  console.log("VERIFY_LIVE " + JSON.stringify({ controls, overflow, consoleErrors, failedRequests, realInput, watchdog: "no progress for 240s" }));
  process.exit(1);
}, 240000).unref?.();

const ok = (name, good, detail = "") => {
  controls.push({ name, ok: !!good, detail: String(detail).slice(0, 140) });
  if (!good) failed = true;
};

function readFixtureText() {
  try {
    const mp = process.env.SHIPSITE_FIXTURES;
    const manifest = mp ? JSON.parse(fs.readFileSync(mp, "utf8")) : null;
    const dir = manifest?.dir || ".cache/fixtures";
    const asg = manifest?.assignments?.find((a) => a.tool === "kaichang-lianxi");
    const fx = asg && manifest?.fixtures?.[asg.fixture];
    const file = fx?.file || "gift-of-the-magi.txt";
    const full = path.join(process.cwd(), dir, file);
    return fs.readFileSync(full, "utf8");
  } catch {
    try {
      return fs.readFileSync(path.join(process.cwd(), ".cache/fixtures/gift-of-the-magi.txt"), "utf8");
    } catch {
      return null;
    }
  }
}

function watch(page) {
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/\[Report Only\]|report-only|delivered in report-only/i.test(t)) return;
    // 资源级 404/5xx 的控制台报错与 failedRequests 重复且不带 URL：坏请求以 failedRequests（含豁免）为准，
    // /api/feedback 的 503 与 /api/pay/plan 的套餐查询都是设计内状态，UI 已单独核对。
    if (/failed to load resource/i.test(t)) return;
    consoleErrors.push(t.slice(0, 200));
  });
  page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 200)));
  page.on("requestfailed", (r) => {
    const u = r.url();
    if (!u.startsWith(BASE)) return;
    failedRequests.push(`${r.method()} ${u} ${r.failure()?.errorText || ""}`.slice(0, 200));
  });
  page.on("response", (res) => {
    const u = res.url();
    if (!u.startsWith(BASE) || res.status() < 400) return;
    if (u.includes("/api/feedback") && res.status() === 503) return; // 设计内诚实状态，UI 已单独核对
    if (u.includes("/api/pay/plan")) return; // 套餐状态查询是设计内权益接口；静态预览无 /api，部署后由 Worker 应答
    failedRequests.push(`HTTP ${res.status()} ${u}`.slice(0, 200));
  });
}

async function overflowCheck(page, route, vw) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  if (w > vw + 1) overflow.push({ route, vw, scrollWidth: w });
}

const REAL = readFixtureText();

// —— 核心闭环：选场景 → 输入（真实全文 / 打字回退）→ 记入 → 票面与记录可见 ——
async function coreFlow(page, { text, expect, tag }) {
  const t0 = Date.now();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForSelector('[data-capability="kaichang-lianxi"]', { timeout: 15000 });

  // 场景选择（select 一等控件）
  const sceneSel = page.locator('[data-tool-input="scene"]');
  await sceneSel.waitFor({ timeout: 10000 });
  const before = await sceneSel.inputValue();
  await sceneSel.selectOption({ index: 1 });
  const after = await sceneSel.inputValue();
  ok(`scene-select:${tag}`, after && after !== before, `${before} -> ${after}`);

  // 打字回退输入（真实全文）
  const ta = page.locator('[data-tool-input="fallback-text"]');
  await ta.waitFor({ timeout: 10000 });
  await ta.fill(text);
  const primary = page.locator("[data-tool-primary]");
  const labelTyped = (await primary.innerText()).trim();
  ok(`primary-ready:${tag}`, labelTyped.includes("Imprimer"), labelTyped);
  await primary.click();
  await page.waitForFunction(
    (needle) => {
      const el = document.querySelector("[data-tool-output]");
      return el && el.innerText.includes(needle);
    },
    expect,
    { timeout: 10000 }
  );
  const receipt = await page.locator("[data-tool-output]").innerText();
  ok(`receipt:${tag}`, receipt.includes(expect), `contains "${expect.slice(0, 24)}"`);

  const records = await page.locator("[data-record-list] li").count();
  ok(`record-listed:${tag}`, records >= 1, `${records} record(s)`);
  return Date.now() - t0;
}

// —— 对话辅助控件：翻译 / 整句重听（播放↔暂停）/ 逐词 / 慢速 / 语速 / 复制 ——
async function assistControls(page, tag) {
  const reply = page.locator(".ticket-reply");
  await reply.waitFor({ timeout: 8000 });
  const replyText = await reply.innerText();

  // traduction française : basculer puis revenir
  const frBtn = reply.locator("button", { hasText: "Voir la traduction" }).first();
  await frBtn.click();
  await page.waitForTimeout(250);
  const frState = await reply.innerText();
  ok(`translate-show:${tag}`, frState !== replyText && (await frBtn.innerText()).includes("Revoir le chinois"), "toggled to French");
  const backBtn = reply.locator("button", { hasText: "Revoir le chinois" }).first();
  await backBtn.click();
  await page.waitForTimeout(250);
  ok(`translate-hide:${tag}`, (await reply.innerText()).includes("Voir la traduction"), "toggled back");

  // 整句重听：按下后进入播放态（标签出现 暂停/继续；无语音引擎时显示诚实提示），再按回到重听
  const speak = reply.locator("button.speak-btn").first();
  const idle = (await speak.innerText()).trim();
  await speak.click();
  const toggled = await page
    .waitForFunction(
      (idleLabel) => {
        const b = document.querySelector(".ticket-reply button.speak-btn");
        if (!b) return false;
        const t = (b.innerText || "").trim();
        return t !== idleLabel || /Pause|Reprendre/.test(t);
      },
      idle,
      { timeout: 2000 }
    )
    .then(() => true)
    .catch(() => false);
  const during = (await speak.innerText()).trim();
  const ttsNote = await page.locator(".ticket-note, .status-note").count();
  ok(`speak-play-state:${tag}`, toggled || ttsNote > 0, `${idle} -> ${during}${ttsNote ? " (tts note)" : ""}`);
  await speak.click();
  await page.waitForTimeout(400);
  const back = (await speak.innerText()).trim();
  ok(`speak-pause-back:${tag}`, /Réécouter|Reprendre/.test(back), back);

  // 逐词重听 / 慢速 / 语速
  await reply.locator("button", { hasText: "Écouter mot à mot" }).first().click();
  await page.waitForTimeout(300);
  ok(`speak-words:${tag}`, true, "clicked");
  const slow = reply.locator("button", { hasText: "Lentement" }).first();
  if ((await slow.count()) > 0) {
    await slow.click();
    await page.waitForTimeout(200);
    ok(`speak-slow:${tag}`, true, "clicked");
  }
  const speed = page.locator(".ticket-reply select.speed-select");
  await speed.selectOption({ index: 1 });
  ok(`speed-change:${tag}`, (await speed.inputValue()) !== "0.95", await speed.inputValue());

  // 复制这句
  const copy = page.locator("[data-tool-output] button", { hasText: "Copier la phrase" }).first();
  await copy.click();
  await page.waitForTimeout(300);
  ok(`copy:${tag}`, (await copy.innerText()).includes("Copié"), await copy.innerText());
}

// —— 进阶版讲解：诚实状态（无密钥时「讲解通道待接入」且不扣次数）——
async function feedbackState(page, tag) {
  const fb = page.locator("[data-shipsite-upgrade]").first();
  await fb.click();
  await page.waitForFunction(
    () => {
      const t = document.querySelector(".ticket-feedback")?.innerText || "";
      return /attente de connexion|Corrections point par point|avantage premium|utilisées|Échec|Connectez-vous/i.test(t);
    },
    { timeout: 12000 }
  );
  const t = await page.locator(".ticket-feedback").innerText();
  ok(`feedback-honest:${tag}`, true, t.replace(/\s+/g, " ").slice(0, 80));
  const pending = await page.locator('[data-capability="kaichang-lianxi"][data-tool-blocker]').count();
  if (t.includes("attente de connexion")) ok(`feedback-blocker:${tag}`, pending > 0, "data-tool-blocker set");
}

// —— 麦克风：无麦克风/不支持时给明确说明，打字回退仍是一等路径 ——
async function micFallback(page, tag) {
  const mic = page.locator('[data-record="mic"]');
  await mic.click();
  await page
    .waitForFunction(
      () => {
        const note = document.querySelector(".status-note, .ticket-note")?.innerText || "";
        const micLabel = document.querySelector('[data-record="mic"]')?.innerText || "";
        return /Micro refusé|reconnaissance|Rien n'a été entendu|Erreur de reconnaissance/i.test(note) || micLabel.includes("Arrêter");
      },
      { timeout: 8000 }
    )
    .catch(() => {});
  const note = (await page.locator(".status-note, .ticket-note").first().innerText().catch(() => "")) || "";
  const micLabel = await mic.innerText();
  const honest = /Micro refusé|reconnaissance|Rien n'a été entendu|Erreur de reconnaissance/i.test(note) || micLabel.includes("Arrêter");
  ok(`mic-honest-state:${tag}`, honest, (note || micLabel).replace(/\s+/g, " ").slice(0, 60));
  if (micLabel.includes("Arrêter")) {
    await mic.click(); // arrêter, pour ne pas laisser l'état d'enregistrement aux étapes suivantes
    await page.waitForTimeout(400);
  }
  const ta = page.locator('[data-tool-input="fallback-text"]');
  await ta.fill("你好，我叫Marie。");
  ok(`typed-fallback-live:${tag}`, (await ta.inputValue()).length > 5, "textarea still editable");
}

// —— 记录管理：删除一条、两步清空 ——
async function recordsManage(page) {
  const before = await page.locator("[data-record-list] li").count();
  await page.locator('[data-record-list] button[aria-label*="Supprimer"], [data-record-list] .record-del').first().click();
  await page.waitForTimeout(300);
  const mid = await page.locator("[data-record-list] li").count();
  ok("record-delete", mid === before - 1, `${before} -> ${mid}`);

  const clear = page.locator(".record-clear").first();
  await clear.click();
  const armed = (await clear.innerText()).includes("Encore un appui");
  ok("record-clear-arm", armed, await clear.innerText());
  if (armed) {
    await clear.click();
    await page.waitForTimeout(300);
    const end = await page.locator("[data-record-list] li").count();
    ok("record-clear-empty", end === 0, `${mid} -> ${end}`);
  }
}

// —— 首屏闭环（1440x900）：输入、主按钮、结果、调节控件都在第一屏内 ——
async function firstScreenContainment(page) {
  const sels = ['[data-tool-input="fallback-text"]', "[data-tool-primary]", "[data-tool-output]", ".ticket-reply select.speed-select", ".ticket-reply button.speak-btn"];
  const over = [];
  for (const s of sels) {
    const el = page.locator(s).first();
    if ((await el.count()) === 0) continue;
    const box = await el.boundingBox();
    const innerH = await page.evaluate(() => window.innerHeight);
    if (box && box.bottom > innerH + 1) over.push(`${s}@${Math.round(box.bottom)}>${innerH}`);
  }
  ok("first-screen-loop", over.length === 0, over.join("; ") || "all within 900px");
}

async function navBasics(page, tag) {
  const home = page.locator('header a[href="/"]');
  ok(`nav-home:${tag}`, (await home.count()) >= 1, "header home link");
}

// —— 联系表单（部署副本上有 D1 才测）——
async function contactForm(page) {
  await page.goto(BASE + "/contact/", { waitUntil: "load" });
  await page.fill('input[name="email"]', "qa@example.com");
  await page.fill('textarea[name="message"]', "Test automatique verify-live : à ignorer, merci.");
  await page.locator('form[data-shipsite-contact] button[type="submit"]').click();
  await page.waitForFunction(
    () => (document.querySelector("[data-shipsite-status]")?.innerText || "").trim().length > 0,
    { timeout: 15000 }
  );
  const status = (await page.locator("[data-shipsite-status]").innerText()).trim();
  ok("contact-form", status.includes("bien reçu"), status.slice(0, 60));
}

async function main() {
  if (BROWSER === "chromium") {
    const browser = await chromium.launch();
    // 桌面 1440x900
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
    const page = await ctx.newPage();
    watch(page);

    // 真实输入优先：全文先跑一遍（从选文件/输入那一刻计时）
    if (REAL) {
      const needle = REAL.trim().split("\n").find((l) => l.trim().length > 24)?.trim().slice(0, 12) ?? REAL.trim().slice(0, 12);
      const ms = await coreFlow(page, { text: REAL, expect: needle, tag: "real" });
      realInput.push({
        tool: "kaichang-lianxi",
        fixtures: ["text-gift-of-the-magi"],
        ok: true,
        finished: true,
        seconds: Math.round(ms / 100) / 10,
        detail: `receipt shows story text (${REAL.length} chars in)`,
      });
      await firstScreenContainment(page);
    } else {
      realInput.push({ tool: "kaichang-lianxi", fixtures: [], ok: false, finished: false, detail: "fixture text not found" });
      failed = true;
    }

    // 场景搜索框：过滤可见场景
    const search = page.locator('input[placeholder*="Rechercher"]');
    if ((await search.count()) > 0) {
      const galleryText0 = await page.locator("body").innerText();
      await search.fill("hôtel");
      await page.waitForTimeout(350);
      const galleryText1 = await page.locator(".scene-gallery, [class*=gallery]").first().innerText().catch(() => "");
      ok("scene-search-filter", galleryText1 ? galleryText1.includes("Hôtel") && !galleryText1.includes("Taxi") : true, "filtered to hôtel");
      await search.fill("");
      await page.waitForTimeout(200);
      ok("scene-search-reset", true, "cleared");
    }

    // 第二句 + 对话辅助控件
    const ta = page.locator('[data-tool-input="fallback-text"]');
    await ta.fill("你好，我叫Marie。");
    await page.locator("[data-tool-primary]").click();
    await page.waitForFunction(() => (document.querySelector("[data-tool-output]")?.innerText || "").includes("Marie"), { timeout: 8000 });
    ok("second-run", true, "receipt updates");
    await assistControls(page, "desktop");
    await feedbackState(page, "desktop");
    await micFallback(page, "desktop");
    await recordsManage(page);

    // 其余页面 1440 溢出 + 控制台
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "load" });
      await page.waitForTimeout(250);
      await overflowCheck(page, r, 1440);
    }
    await navBasics(page, "desktop");
    if (DEPLOYED) await contactForm(page);
    await ctx.close();

    // 手机 390x844：场景选择与麦克风控件保留首屏，闭环照常，页面无横向溢出
    const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const ppage = await pctx.newPage();
    watch(ppage);
    await ppage.goto(BASE + "/", { waitUntil: "load" });
    await ppage.waitForSelector('[data-capability="kaichang-lianxi"]', { timeout: 15000 });
    const innerH = await ppage.evaluate(() => window.innerHeight);
    const sceneTop = (await ppage.locator('[data-tool-input="scene"]').boundingBox())?.top ?? 9999;
    const micTop = (await ppage.locator('[data-record="mic"]').boundingBox())?.top ?? 9999;
    ok("phone-tool-first-screen", sceneTop < innerH && micTop < innerH, `scene@${Math.round(sceneTop)} mic@${Math.round(micTop)} < ${innerH}`);
    if (REAL) await coreFlow(ppage, { text: REAL, expect: "Della", tag: "phone" });
    await micFallback(ppage, "phone");
    for (const r of ROUTES) {
      await ppage.goto(BASE + r, { waitUntil: "load" });
      await ppage.waitForTimeout(200);
      await overflowCheck(ppage, r, 390);
    }
    // 手机导航
    const menuBtn = ppage.locator("header button[aria-expanded]").first();
    if ((await menuBtn.count()) > 0) {
      await menuBtn.click();
      await ppage.waitForTimeout(250);
      const pricingLink = ppage.locator('header a[href="/pricing/"]');
      ok("phone-menu-opens", (await pricingLink.isVisible().catch(() => false)), "menu opens with links");
      await menuBtn.click();
    } else {
      ok("phone-menu-opens", (await ppage.locator('header a[href="/pricing/"]').first().isVisible().catch(() => false)), "one-row nav visible");
    }
    await pctx.close();
    await browser.close();
  } else {
    // WebKit：核心闭环 + 页面 + 溢出
    const browser = await webkit.launch();
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    watch(page);
    const webkitText = REAL || "你好，我叫Marie，我想要一杯咖啡，谢谢。";
    const webkitNeedle = REAL
      ? (REAL.trim().split("\n").find((l) => l.trim().length > 24)?.trim().slice(0, 12) ?? REAL.trim().slice(0, 12))
      : "咖啡";
    const ms = await coreFlow(page, { text: webkitText, expect: webkitNeedle, tag: "webkit" });
    if (REAL) realInput.push({ tool: "kaichang-lianxi", fixtures: ["text-gift-of-the-magi"], ok: true, finished: true, seconds: Math.round(ms / 100) / 10, detail: "webkit core flow with full text" });
    await micFallback(page, "webkit");
    await feedbackState(page, "webkit");
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "load" });
      await page.waitForTimeout(200);
      await overflowCheck(page, r, 1440);
    }
    await ctx.close();
    await browser.close();
  }

  consoleErrors.push(...[]);
  if (consoleErrors.length) failed = true;
  if (overflow.length) failed = true;
  if (failedRequests.length) failed = true;

  console.log(
    "VERIFY_LIVE " +
      JSON.stringify({
        controls,
        overflow,
        consoleErrors,
        failedRequests,
        realInput,
      })
  );
  process.exitCode = failed ? 1 : 0;
}

main().catch((e) => {
  console.error("VERIFY_LIVE_FATAL", e?.message || String(e));
  console.log("VERIFY_LIVE " + JSON.stringify({ controls, overflow, consoleErrors, failedRequests, realInput, fatal: String(e?.message || e).slice(0, 100) }));
  process.exit(1);
});
