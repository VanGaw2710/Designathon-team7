/**
 * Verify nhanh sau khi sửa QC (2026-11-25, back-port từ DMX-AI-UI) — 1 lệnh thay ~15 thao tác Browser pane (mở trang · đổi khổ · chụp · đọc console).
 *   node scripts/qc-verify.ts <url> [--id <data-id>]… [--sel <css>]… [--click <css>]… [--bp 375,1280] [--out <thư mục>]
 *   url: đầy đủ (http…) hoặc phần sau host ("/proto/thanh-toan/xac-nhan.html" · "/flow/thanh-toan/xac-nhan"). Host mặc định = dev (port trong package.json)
 *   --id / --sel: phần tử cần soi (lặp được) → chụp quanh phần tử + in hộp + style chính. Không có → chụp màn hình đầu
 *   --click: bấm lần lượt trước khi chụp (mở popup / bottom sheet)
 * Mỗi breakpoint 1 context MỚI như modules/prototype/scripts/flow-shots.ts: khổ thiết bị (src/lib/device.ts), DPR 2, repo có cổng mật khẩu thì đặt cookie.
 * In innerWidth thật (bẫy headless 375 dựng ~500px — CLAUDE.md › Bẫy), lỗi console / pageerror / request lỗi, đường dẫn ảnh PNG → Claude mở bằng Read.
 * Cần: dev server đang chạy · Google Chrome trên máy (playwright-core, channel chrome).
 */
import { mkdir, readFile } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { deviceHeight } = await import('../src/lib/device.ts');
/** Cổng mật khẩu — TUỲ CHỌN như modules/prototype/scripts/flow-shots.ts: repo có src/auth/siteGate.ts thì đặt cookie, không có thì bỏ qua */
type SiteGate = { gateToken: (password: string) => Promise<string>; SITE_PASSWORD: string; GATE_COOKIE: string };
const GATE_MODULE = '../src/auth/siteGate.ts';
const gate = (await import(GATE_MODULE).catch((e: NodeJS.ErrnoException) => (e.code === 'ERR_MODULE_NOT_FOUND' ? null : Promise.reject(e)))) as SiteGate | null;

/* ---------- tham số ---------- */
const argv = process.argv.slice(2);
const takeAll = (name: string) => {
  const out: string[] = [];
  for (let i = argv.indexOf(name); i >= 0; i = argv.indexOf(name)) out.push(argv.splice(i, 2)[1] ?? '');
  return out;
};
const ids = takeAll('--id');
const sels = [...ids.map((id) => `[data-id="${id}"]`), ...takeAll('--sel')];
const clicks = takeAll('--click');
const bps = (takeAll('--bp')[0] ?? '375,1280').split(',').map(Number).filter(Boolean);
const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
const outDir = takeAll('--out')[0] ?? path.join(os.tmpdir(), 'qc-verify', stamp);
const target = argv[0];
if (!target) {
  console.error('Thiếu url — node scripts/qc-verify.ts <url> [--id …] [--sel …] [--click …] [--bp 375,1280]');
  process.exit(1);
}
const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as { scripts?: Record<string, string> };
// 2026-12-09: repo gộp nhiều server có `dev` chạy script riêng (không có -p) → đọc thêm `dev:next`
const PORT = /-p\s+(\d+)/.exec(`${pkg.scripts?.dev ?? ''} ${pkg.scripts?.['dev:next'] ?? ''}`)?.[1];
if (!PORT) {
  console.error('Không đọc được port của dev trong package.json (scripts.dev hoặc scripts["dev:next"] cần `-p <port>`)');
  process.exit(1);
}
const BASE = `http://localhost:${PORT}`;
// Kiểm dev bằng node:http, KHÔNG fetch — fetch của Node (undici) chặn "bad port" của chuẩn Fetch, có 4190 của template (2026-11-26)
if (!/^https?:/.test(target) && !(await new Promise<boolean>((ok) => http.get(BASE, (r) => (r.resume(), ok(true))).on('error', () => ok(false))))) {
  console.error(`Không gọi được ${BASE} — chạy dev server trước (npm run dev)`);
  process.exit(1);
}
const url = /^https?:/.test(target) ? target : BASE + (target.startsWith('/') ? '' : '/') + target;
await mkdir(outDir, { recursive: true });

/* ---------- chụp ---------- */
const PAD = 24;
const MAX_H = 2400;
const STYLE_KEYS = ['display', 'font-size', 'line-height', 'font-weight', 'color', 'background-color', 'border-radius', 'padding', 'gap', 'opacity'];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const token = gate ? await gate.gateToken(gate.SITE_PASSWORD) : null;
let bad = 0;

async function inspect(page: Page, sel: string, bp: number, n: number) {
  const loc = page.locator(sel);
  const count = await loc.count();
  const el = loc.first();
  if (!count || !(await el.isVisible().catch(() => false))) {
    bad++;
    return console.log(`  ✗ ${sel} — ${count ? `${count} phần tử, không cái nào hiện` : 'không thấy'}`);
  }
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const info = await el.evaluate((node, keys) => {
    const r = node.getBoundingClientRect();
    const cs = getComputedStyle(node);
    return { x: r.x, y: r.y, w: r.width, h: r.height, top: r.y + scrollY, docH: document.documentElement.scrollHeight, style: keys.map((k) => `${k}:${cs.getPropertyValue(k)}`).join(' · '), text: (node.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80) };
  }, STYLE_KEYS);
  // Tọa độ theo trang (fullPage) → khối cao hơn màn hình vẫn chụp đủ, trần MAX_H
  const x = Math.max(0, info.x - PAD), y = Math.max(0, info.top - PAD);
  const clip = { x, y, width: Math.min(bp - x, info.w + PAD * 2), height: Math.max(1, Math.min(info.docH - y, info.h + PAD * 2, MAX_H)) };
  const file = path.join(outDir, `${bp}-${n}.png`);
  await page.screenshot({ path: file, clip, fullPage: true, animations: 'disabled', caret: 'hide' });
  console.log(`  ✓ ${sel}${count > 1 ? ` (${count} phần tử, lấy cái đầu)` : ''} — ${Math.round(info.w)}×${Math.round(info.h)} tại (${Math.round(info.x)},${Math.round(info.y)})`);
  console.log(`    ${info.style}`);
  if (info.text) console.log(`    text: "${info.text}"`);
  console.log(`    ảnh: ${file}`);
}

for (const bp of bps) {
  const ctx = await browser.newContext({ viewport: { width: bp, height: deviceHeight(bp) }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh' });
  if (gate && token) await ctx.addCookies([{ name: gate.GATE_COOKIE, value: token, url: BASE }]);
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) errs.push(`${r.status()} ${r.url().replace(BASE, '').slice(0, 160)}`); });
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  if (sels[0]) await page.waitForSelector(sels[0], { state: 'visible', timeout: 15_000 }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 6_000 }).catch(() => {});
  for (const c of clicks) {
    const ok = await page.locator(c).first().click({ timeout: 8_000 }).then(() => true, () => false);
    if (!ok) { bad++; console.log(`  ✗ không bấm được ${c}`); }
    await page.waitForTimeout(500);
  }
  const w = await page.evaluate(() => `${innerWidth}/${document.documentElement.clientWidth}`);
  console.log(`== ${bp}px · innerWidth/clientWidth ${w} · ${url.replace(BASE, '')}`);
  if (sels.length) for (const [i, s] of sels.entries()) await inspect(page, s, bp, i + 1);
  else {
    const file = path.join(outDir, `${bp}-man-dau.png`);
    await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
    console.log(`  ảnh màn đầu: ${file}`);
  }
  const uniq = [...new Set(errs)];
  if (uniq.length) bad++;
  console.log(uniq.length ? `  lỗi (${uniq.length}):\n    ${uniq.slice(0, 8).join('\n    ')}` : '  console sạch');
  await ctx.close();
}
await browser.close();
process.exit(bad ? 2 : 0);
