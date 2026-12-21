#!/usr/bin/env node
/**
 * Chụp hiện trạng trang chi tiết sản phẩm (PDP) TGDĐ / ĐMX / TopZone / đối thủ VN — theo từng MÀN:
 * cuộn đúng 1 chiều cao viewport mỗi lần, chụp đúng cái khách thấy (giữ thanh mua dính, header dính).
 * Cùng cách mở Chrome headless + CDP như modules/research/scripts/mwg-cards.mjs (Node ≥ 22, không cài thêm).
 *
 *   node modules/research/scripts/mwg-pdp.mjs <slug> <viewport> <số màn> <platform>:<nhãn>=<url> [...]
 *     viewport: mobile (375×812, dpr 2) | desktop (1440×900, dpr 1.5) · platform: tgdd | dmx | tz | cps | fpt | shopee
 *   vd: node modules/research/scripts/mwg-pdp.mjs pdp-mwg mobile 4 "tgdd:iPhone 18 Pro Max=https://www.thegioididong.com/dtdd/iphone-18-pro-max"
 *
 * Ra: STORE_INBOX_DIR/research/<slug>/<platform>-<slugnhãn>-<viewport>-NN.webp (màn 1 = đầu trang; chỗ chờ, gitignore)
 *     → assets-add.mjs --base STORE_INBOX_DIR → link /assets/<hash>-<cỡ>.webp vào `image`, rồi xoá thư mục chờ
 *     RESEARCH_DIR/<slug>.json (category baseline) — mỗi trang × viewport 1 section; chữ thấy được trong từng màn ở `crawl`.
 * Popup / bong bóng chat: ẩn phần tử fixed nhỏ hơn 1/2 màn và không dính mép trên/dưới (giữ header + thanh mua).
 * Tải tuần tự, nghỉ 3s giữa các trang (luật WAF).
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [slug, viewport = "mobile", nArg = "4", ...targets] = process.argv.slice(2);
if (!slug || !targets.length) {
  console.error("Cách dùng: node modules/research/scripts/mwg-pdp.mjs <slug> <mobile|desktop> <số màn> <platform>=<url> ...");
  process.exit(2);
}
const N = Number(nArg);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".."); // gốc repo (file nằm ở modules/research/scripts/)
process.env.WORKSPACE_ROOT ||= ROOT;
const { RESEARCH_DIR, STORE_INBOX_DIR } = await import("../../../src/lib/store/root.ts");
const OUT = path.join(ROOT, STORE_INBOX_DIR, "research", slug); // chỗ chờ (gitignore), xong thì vào kho ảnh
fs.mkdirSync(OUT, { recursive: true });
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const VP = viewport === "desktop"
  ? { width: 1440, height: 900, deviceScaleFactor: 1.5, mobile: false,
      ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36" }
  : { width: 375, height: 812, deviceScaleFactor: 2, mobile: true,
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a);

// ---------- Chrome + CDP ----------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "mwg-pdp-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((res, rej) => {
  let buf = "";
  chrome.stderr.on("data", (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); });
  setTimeout(() => rej(new Error("Chrome không mở được cổng debug trong 15s")), 15000);
});
const port = new URL(wsUrl).port;
const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
const waiters = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  } else if (msg.method) {
    for (const w of waiters.splice(0)) w.method === msg.method ? w.res(msg.params) : waiters.push(w);
  }
});
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const once = (method, ms = 30000) => Promise.race([
  new Promise((res) => waiters.push({ method, res })), sleep(ms).then(() => null)]);
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: VP.width, height: VP.height, deviceScaleFactor: VP.deviceScaleFactor, mobile: VP.mobile });
await send("Emulation.setUserAgentOverride", { userAgent: VP.ua, acceptLanguage: "vi-VN,vi;q=0.9" });
if (VP.mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

// ---------- chạy trong trang ----------
const HIDE_POPUPS = `(() => {
  const H = innerHeight, W = innerWidth;
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e);
    if (s.position !== "fixed") continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const bar = r.width >= W * 0.9 && (r.top <= 1 || r.bottom >= H - 1) && r.height < H * 0.3; // header / thanh mua
    if (!bar) e.style.setProperty("display", "none", "important");
  }
  document.documentElement.style.overflow = ""; document.body.style.overflow = "";
})()`;
// phần màn bị thanh dính che (trên / dưới) → bước cuộn chỉ bằng phần nhìn thấy, không hụt nội dung
const OCCLUDED = `(() => {
  const H = innerHeight; let top = 0, bottom = 0;
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e);
    if (s.position !== "fixed" && s.position !== "sticky") continue;
    const r = e.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || !r.height || r.height > H * 0.4) continue;
    if (r.top <= 1 && r.bottom > 0) top = Math.max(top, r.bottom);
    if (r.bottom >= H - 1 && r.top < H) bottom = Math.max(bottom, H - r.top);
  }
  return { top: Math.round(top), bottom: Math.round(bottom) };
})()`;
const READ_SCREEN = `(() => {
  const H = innerHeight, lines = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode.textContent.replace(/\\s+/g, " ").trim();
    const el = walker.currentNode.parentElement;
    if (!t || !el) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || !r.width || r.bottom <= 0 || r.top >= H) continue;
    if (lines[lines.length - 1] !== t) lines.push(t);
  }
  return { scrollY: Math.round(scrollY), lines };
})()`;

const results = [];
for (const t of targets) {
  const [head, url] = t.split(/=(.*)/s);
  const [platform, label = platform] = head.split(":");
  const labelSlug = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  log(platform, viewport, url);
  const loaded = once("Page.loadEventFired", 45000);
  await send("Page.navigate", { url });
  await loaded;
  await sleep(2500);
  for (let y = 0; y < N + 2; y++) { await evaluate(`window.scrollBy(0, ${VP.height})`); await sleep(500); }
  await evaluate("window.scrollTo(0, 0)"); await sleep(1200);
  const pageH = await evaluate("document.documentElement.scrollHeight");
  const title = await evaluate("document.title");
  const screens = [];
  let y = 0;
  for (let i = 0; i < N; i++) {
    if (i) {
      await evaluate(`window.scrollTo(0, ${y + VP.height})`); await sleep(600); // để header dính hiện ra rồi đo
      const occ = await evaluate(OCCLUDED);
      y += Math.max(VP.height * 0.3, VP.height - occ.top - occ.bottom - 80);
      if (y >= pageH - VP.height / 3) break;
    }
    await evaluate(`window.scrollTo(0, ${Math.round(y)})`); await sleep(900);
    await evaluate(HIDE_POPUPS); await sleep(200);
    const shot = await send("Page.captureScreenshot", { format: "webp", quality: 88 });
    const file = `${platform}-${labelSlug}-${viewport}-${String(i + 1).padStart(2, "0")}.webp`;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(shot.data, "base64"));
    screens.push({ file, ...(await evaluate(READ_SCREEN)) });
  }
  if (!screens.length) { results.push({ platform, url, error: "không chụp được màn nào" }); continue; }
  results.push({ platform, label, url, title, pageHeight: pageH, capturedAt: new Date().toISOString(), screens });
  log(`  đã chụp ${screens.length} màn (trang cao ${pageH}px)`);
  await sleep(3000);
}


// ---------- đưa ảnh vào kho ảnh của repo (modules/design-system/scripts/assets-add.mjs) ----------
// Chrome đã xong việc → đóng trước, để lỗi assets-add không bỏ rơi tiến trình.
ws.close();
await new Promise((r) => { chrome.once("exit", r); chrome.kill(); });
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
const linkOf = new Map(); // tên file ảnh chụp -> /assets/<hash>-<cỡ>.webp
if (results.some((r) => r.screens)) {
  const add = spawnSync(process.execPath, ["modules/design-system/scripts/assets-add.mjs", OUT, "--base", STORE_INBOX_DIR], { cwd: ROOT, encoding: "utf8" });
  if (add.status !== 0) {
    console.error(add.stderr || add.error?.message || "assets-add lỗi không rõ");
    console.error(`Ảnh chụp vẫn nằm ở ${path.relative(ROOT, OUT)} — chưa ghi ${RESEARCH_DIR}/${slug}.json.`);
    process.exit(add.status || 1);
  }
  for (const line of add.stdout.split("\n")) {
    const [link, from] = line.split("\t");
    if (link && from) linkOf.set(path.basename(from), link);
  }
  fs.rmSync(OUT, { recursive: true, force: true }); // ảnh đã vào kho → xoá chỗ chờ
}

// ---------- ghi RESEARCH_DIR/<slug>.json (src/lib/store/root.ts) ----------
const SITE = { tgdd: "TGDĐ", dmx: "ĐMX", tz: "TopZone", cps: "CellphoneS", fpt: "FPT Shop", shopee: "Shopee" };
const dataPath = path.join(ROOT, RESEARCH_DIR, `${slug}.json`);
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
const data = fs.existsSync(dataPath) ? JSON.parse(fs.readFileSync(dataPath, "utf8")) : {
  slug, date: today, category: "baseline", tags: ["chi tiết sản phẩm"],
  title: "Hiện trạng: <đặt tên>", subtitle: "", sections: [], crawl: {},
};
data.date = today;
data.crawl ||= {};
const base = (s) => s.replace(/\s*\(\d+\)$/, "");
for (const r of results.filter((r) => r.screens)) {
  const name = `${SITE[r.platform] || r.platform} — ${r.label} · ${viewport === "mobile" ? "mobile 375px" : "desktop 1440px"} (${r.screens.length})`;
  const section = { name, layout: "grid", items: r.screens.map((s, i) => ({
    app: `${SITE[r.platform] || r.platform} · ${r.label} — màn ${i + 1}`, platform: r.platform,
    image: linkOf.get(s.file) || (log("LỖI thiếu link ảnh", s.file), process.exit(1)), url: r.url, alt: s.lines.slice(0, 40).join(" · "),
  })) };
  const at = data.sections.findIndex((s) => base(s.name) === base(name));
  for (const k of Object.keys(data.crawl)) if (base(k) === base(name)) delete data.crawl[k];
  if (at >= 0) data.sections[at] = section; else data.sections.push(section);
  data.crawl[name] = { url: r.url, viewport, title: r.title, pageHeight: r.pageHeight, capturedAt: r.capturedAt, screens: r.screens };
}
for (const r of results.filter((r) => r.error)) log("LỖI", r.platform, r.url, r.error);
fs.mkdirSync(path.dirname(dataPath), { recursive: true });
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");
log("ghi", path.relative(ROOT, dataPath), `— ${data.sections.length} section`);
