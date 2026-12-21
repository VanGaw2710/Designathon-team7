#!/usr/bin/env node
/**
 * Chụp + rút data ô sản phẩm trên trang listing TGDĐ / ĐMX / TopZone (web thật).
 * Không cần cài gì: mở Google Chrome headless, điều khiển qua CDP bằng WebSocket có sẵn của Node ≥ 22.
 *
 *   node modules/research/scripts/mwg-cards.mjs <slug> <viewport> <n> <platform>:<nhãn>=<url> [...]
 *     viewport: mobile (375, dpr 2, UA iPhone) | desktop (1440, dpr 1.5)
 *     platform: tgdd | dmx | tz (MWG) · cps | fpt (đối thủ: CellphoneS, FPT Shop) · nhãn: tên trang, vd "Điện thoại"
 *   vd: node modules/research/scripts/mwg-cards.mjs product-card-mwg mobile 8 "tgdd:Điện thoại=https://www.thegioididong.com/dtdd" "dmx:Tivi=https://www.dienmayxanh.com/tivi"
 *
 * Ra:
 *   STORE_INBOX_DIR/research/<slug>/<platform>-<slugnhãn>-<viewport>-NN.webp   ảnh từng ô (chỗ chờ, gitignore)
 *   → chạy modules/design-system/scripts/assets-add.mjs --base STORE_INBOX_DIR, ghi link /assets/<hash>-<cỡ>.webp vào `image`, rồi xoá thư mục chờ
 *   RESEARCH_DIR/<slug>.json — tạo mới (category baseline) hoặc thay đúng section cùng tên; data thô từng ô
 *   (giá, giá gạch, % giảm, sao, đã bán, mọi dòng chữ) lưu ở field `crawl` theo tên section.
 *   Sau đó: sửa title/subtitle/tags nếu mục mới, chạy `node scripts/ws.ts ws_check` (trang tự render từ JSON, tab Research).
 *
 * Nhận diện ô: từ ô giá (text dạng "1.234.000đ") đi ngược lên tới khối cao > 200px có ảnh,
 * mà khối cha chứa ≥ 4 khối anh em cùng kiểu (= lưới listing). Không phụ thuộc class CSS,
 * nên site đổi class vẫn chạy. Mỗi trang tải tuần tự, nghỉ 3s (luật WAF từ DMX-AI-UI).
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [slug, viewport = "mobile", nArg = "8", ...targets] = process.argv.slice(2);
if (!slug || !targets.length) {
  console.error("Cách dùng: node modules/research/scripts/mwg-cards.mjs <slug> <mobile|desktop> <n> <platform>=<url> ...");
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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "mwg-cards-"));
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
const FIND_CARDS = `(() => {
  const MONEY = /^\\s*[\\d.]{4,}\\s*[₫đ]\\s*$/;
  const leaves = [...document.querySelectorAll("body *")].filter((e) => !e.children.length && MONEY.test(e.textContent));
  const sig = (e) => e.tagName + "|" + [...e.classList].sort().join(".");
  const cards = new Set();
  for (const leaf of leaves) {
    let c = leaf;
    while (c && c !== document.body) {
      const p = c.parentElement;
      const r = c.getBoundingClientRect();
      if (p && r.height > 200 && c.querySelector("img")) {
        const same = [...p.children].filter((x) => sig(x) === sig(c));
        if (same.length >= 4) { cards.add(c); break; }
      }
      c = p;
    }
  }
  // nhiều nhóm (slider "nổi bật" + lưới listing): ưu tiên lưới (không cuộn ngang), rồi tới nhóm đông nhất
  const groups = new Map();
  for (const c of cards) { const k = c.parentElement; groups.set(k, [...(groups.get(k) || []), c]); }
  const isSlider = (p) => p.scrollWidth > p.clientWidth * 1.2;
  const best = [...groups.entries()]
    .sort(([pa, a], [pb, b]) => (isSlider(pa) - isSlider(pb)) || (b.length - a.length))[0]?.[1] || [];
  best.forEach((c, i) => c.setAttribute("data-mwg-card", i));
  return best.length;
})()`;
const LAYOUT = `(() => { const p = document.querySelector('[data-mwg-card="0"]').parentElement;
  return p.scrollWidth > p.clientWidth * 1.2 ? "slider" : "lưới"; })()`;

const READ_CARD = (i) => `(() => {
  const c = document.querySelector('[data-mwg-card="${i}"]');
  const vis = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0; };
  const lines = [];
  const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode.textContent.replace(/\\s+/g, " ").trim();
    const el = walker.currentNode.parentElement;
    if (t && vis(el)) lines.push(t);
  }
  const money = [...c.querySelectorAll("*")].filter((e) => !e.children.length && /^\\s*[\\d.]{4,}\\s*[₫đ]\\s*$/.test(e.textContent) && vis(e));
  const struck = money.filter((e) => getComputedStyle(e).textDecorationLine.includes("line-through") || getComputedStyle(e.parentElement).textDecorationLine.includes("line-through"));
  const link = c.querySelector("a[href]");
  const img = [...c.querySelectorAll("img")].find(vis);
  const nameEl = c.querySelector("a[title]") || c.querySelector("h3, [class*=line-clamp]");
  return {
    name: (nameEl?.getAttribute("title") || nameEl?.textContent || img?.alt || "").trim(),
    url: link ? new URL(link.getAttribute("href"), location.href).href : location.href,
    price: (money.find((e) => !struck.includes(e))?.textContent || "").trim(),
    oldPrice: (struck[0]?.textContent || "").trim(),
    discount: ((lines.join(" ").match(/-\\s*\\d{1,2}\\s*%/) || [""])[0]).replace(/\\s+/g, ""),
    sold: ((lines.join(" ").match(/Đã bán\\s*[\\d.,]+k?/i) || [""])[0]),
    rating: (lines.find((t) => /^[1-5](\\.\\d)?$/.test(t)) || ""),
    imagesInCard: [...c.querySelectorAll("img")].filter(vis).map((x) => x.alt || x.getAttribute("aria-label") || "").filter(Boolean),
    swatches: c.querySelectorAll('[style*="background-color"]').length,
    lines,
  };
})()`;

const HIDE_OVERLAYS = `(() => {
  for (const e of document.querySelectorAll("body *")) {
    const p = getComputedStyle(e).position;
    if ((p === "fixed" || p === "sticky") && !e.closest("[data-mwg-card]")) e.style.setProperty("display", "none", "important");
  }
  // Widget trong closed shadow root (vd bong bóng «Trợ lý» TGDĐ: <div id="chatbot-tgdd">) — thẻ chủ static, cao 0px
  // nên lọt bộ lọc trên. Dò lưới điểm trên màn: điểm nào trúng phần tử ngoài ô mà kích thước 0 → đó là shadow host, ẩn.
  for (const e of document.querySelectorAll('[id^="chatbot-"]')) e.style.setProperty("display", "none", "important");
  for (let x = 10; x < innerWidth; x += 40) for (let y = 10; y < innerHeight; y += 40) {
    const e = document.elementFromPoint(x, y);
    if (!e || e === document.body || e.closest("[data-mwg-card]")) continue;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) e.style.setProperty("display", "none", "important");
  }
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
  // cuộn từ từ cho ảnh lazy + ô load thêm
  for (let y = 0; y < 6; y++) { await evaluate(`window.scrollBy(0, ${VP.height})`); await sleep(500); }
  await evaluate("window.scrollTo(0, 0)"); await sleep(800);
  const count = await evaluate(FIND_CARDS);
  log(`  thấy ${count} ô`);
  if (!count) { results.push({ platform, url, error: "không nhận ra ô sản phẩm nào" }); continue; }
  const cards = [];
  for (let i = 0; i < Math.min(N, count); i++) {
    await evaluate(`document.querySelector('[data-mwg-card="${i}"]').scrollIntoView({block: "center"})`);
    await sleep(700);
    await evaluate(HIDE_OVERLAYS);
    const box = await evaluate(`(() => { const r = document.querySelector('[data-mwg-card="${i}"]').getBoundingClientRect();
      return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; })()`);
    const pad = 6;
    const shot = await send("Page.captureScreenshot", { format: "webp", quality: 90, captureBeyondViewport: true,
      clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2, scale: 1 } });
    const file = `${platform}-${labelSlug}-${viewport}-${String(i + 1).padStart(2, "0")}.webp`;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(shot.data, "base64"));
    const data = await evaluate(READ_CARD(i));
    cards.push({ file, box: { width: Math.round(box.width), height: Math.round(box.height) }, ...data });
  }
  results.push({ platform, label, url, viewport, layout: await evaluate(LAYOUT), capturedAt: new Date().toISOString(), totalOnPage: count, cards });
  log(`  đã chụp ${cards.length} ô`);
  await sleep(3000);
}


// ---------- đưa ảnh vào kho ảnh của repo (modules/design-system/scripts/assets-add.mjs) ----------
// Chrome đã xong việc → đóng trước, để lỗi assets-add không bỏ rơi tiến trình.
ws.close();
await new Promise((r) => { chrome.once("exit", r); chrome.kill(); });
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
const linkOf = new Map(); // tên file ảnh chụp -> /assets/<hash>-<cỡ>.webp
if (results.some((r) => r.cards)) {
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
const SITE = { tgdd: "TGDĐ", dmx: "ĐMX", tz: "TopZone", cps: "CellphoneS", fpt: "FPT Shop" };
const dataPath = path.join(ROOT, RESEARCH_DIR, `${slug}.json`);
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
const data = fs.existsSync(dataPath) ? JSON.parse(fs.readFileSync(dataPath, "utf8")) : {
  slug, date: today, category: "baseline", tags: ["ô sản phẩm"],
  title: "Hiện trạng: <đặt tên>", subtitle: "", sections: [], crawl: {},
};
data.date = today;
data.crawl ||= {};
for (const r of results.filter((r) => r.cards)) {
  const name = `${SITE[r.platform] || r.platform} — ${r.label} · ${viewport === "mobile" ? "mobile 375px" : "desktop 1440px"} (${r.cards.length})`;
  const section = { name, layout: "grid", items: r.cards.map((c) => ({
    app: c.name, platform: r.platform, image: linkOf.get(c.file) || (log("LỖI thiếu link ảnh", c.file), process.exit(1)), url: c.url, alt: c.lines.join(" · "),
  })) };
  const at = data.sections.findIndex((s) => s.name.replace(/\s*\(\d+\)$/, "") === name.replace(/\s*\(\d+\)$/, ""));
  for (const k of Object.keys(data.crawl)) if (k.replace(/\s*\(\d+\)$/, "") === name.replace(/\s*\(\d+\)$/, "")) delete data.crawl[k];
  if (at >= 0) data.sections[at] = section; else data.sections.push(section);
  data.crawl[name] = { url: r.url, viewport, layout: r.layout, capturedAt: r.capturedAt, totalOnPage: r.totalOnPage,
    cards: r.cards.map(({ file, box, name, price, oldPrice, discount, rating, sold, swatches, imagesInCard, lines }) =>
      ({ file, box, name, price, oldPrice, discount, rating, sold, swatches, imagesInCard, lines })) };
}
for (const r of results.filter((r) => r.error)) log("LỖI", r.platform, r.url, r.error);
fs.mkdirSync(path.dirname(dataPath), { recursive: true });
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");
log("ghi", path.relative(ROOT, dataPath), `— ${data.sections.length} section`);
