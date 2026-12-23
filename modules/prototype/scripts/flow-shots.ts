/**
 * Chụp ảnh Tổng quan cho Flow viewer (v2, 2026-11-23 — mỗi luồng 1 trang Tổng quan = ảnh tĩnh, không iframe):
 *   node modules/prototype/scripts/flow-shots.ts [flow…] [--state a,b] [--bp 375,1440] [--force] [--jobs 3]
 *   flow = id thư mục hoặc phần đầu (vd thanh-toan · 01 khi thư mục đánh số). Bỏ trống = mọi flow.
 * Cần: dev server đang chạy (npm run dev — port đọc từ package.json) · Google Chrome trên máy (playwright-core, channel chrome) · sharp.
 * Mỗi state × breakpoint (khổ thiết bị như khung Flow viewer, DPR 2, prefers-reduced-motion):
 *   1. mở prototype trong context MỚI (khách lần đầu; repo có cổng mật khẩu src/auth/siteGate.ts thì tự đặt cookie) → chờ nạp + chờ phần tử focus.
 *      Trang lỗi JS / không thấy focus → chụp lại 1 lần
 *   2. cuộn qua vùng chụp cho ảnh lazy / hiệu ứng theo cuộn chạy, về đầu trang, chờ ảnh trong vùng nạp xong
 *   3. ẩn lớp nổi = mọi phần tử position: fixed không chứa focus (thanh mua dính đáy, nút chat nổi, banner cookie…) · dừng video ·
 *      lớp sticky dính đáy trả về chỗ gốc ·
 *      animation / transition: Playwright `animations: 'disabled'` (hữu hạn → nhảy tới cuối, vô hạn → về đầu)
 *   4. chụp DẢI đủ bề ngang màn, cao = vùng `focus` (+PAD trên dưới): nhiều data-id = gộp vùng; 1 data-id khớp nhiều chỗ
 *      (vd 1 khối bị tách thành nhiều khúc ở mobile) = cụm đầu tiên, các khúc cách nhau ≤ 1 màn. Không focus = cả trang. Tối đa MAX_H
 *   5. WebP 2x + thumb 0.5x → modules/design-system/ds-dmx/assets/shots/{flow}/ + manifest.json (ghi qua src/lib/store/shots.ts)
 * Bỏ qua cặp có băm đầu vào không đổi (store/shots.ts shotInput — cây file prototype: script · CSS · `<dc-import>` nếu có).
 * Data prototype nạp lúc chạy (fetch json) KHÔNG nằm trong băm → đổi data thì chạy lại với --force.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type BrowserContext, type Page } from 'playwright-core';
import sharp from 'sharp';
import type { ShotsManifest } from '../../../src/lib/store/shots.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
process.env.WORKSPACE_ROOT ||= ROOT;
const { getFlows } = await import('../../../src/lib/store/flows.ts');
const shots = await import('../../../src/lib/store/shots.ts');
const { deviceHeight, shotBreakpoint } = await import('../../../src/lib/device.ts');
/** Cổng mật khẩu — TUỲ CHỌN: repo có src/auth/siteGate.ts thì đặt cookie cho trình duyệt chụp, không có thì bỏ qua.
 *  Đường dẫn để trong biến → tsc không đòi file có thật (template không có cổng — PLAN D12) */
type SiteGate = { gateToken: (password: string) => Promise<string>; SITE_PASSWORD: string; GATE_COOKIE: string };
const GATE_MODULE = '../../../src/auth/siteGate.ts';
const gate = (await import(GATE_MODULE).catch((e: NodeJS.ErrnoException) => (e.code === 'ERR_MODULE_NOT_FOUND' ? null : Promise.reject(e)))) as SiteGate | null;

type Flow = Awaited<ReturnType<typeof getFlows>>[number];
type State = Flow['states'][number];

/** Chừa trên / dưới vùng focus · trần chiều cao dải (px CSS) · chất lượng WebP */
const PAD = 16;
const MAX_H = 4000;
const Q = { full: 80, thumb: 75 };

/* ---------- tham số ---------- */
const argv = process.argv.slice(2);
const take = (name: string) => {
  const i = argv.indexOf(name);
  if (i < 0) return undefined;
  const [, v] = argv.splice(i, 2);
  return v ?? '';
};
const flag = (name: string) => {
  const i = argv.indexOf(name);
  if (i >= 0) argv.splice(i, 1);
  return i >= 0;
};
const force = flag('--force');
const onlyStates = take('--state')?.split(',').filter(Boolean);
const onlyBps = take('--bp')?.split(',').map(Number);
const jobs = Math.max(1, Number(take('--jobs') ?? 3));
const wanted = argv;

const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as { scripts?: Record<string, string> };
// 2026-12-09: repo gộp nhiều server có `dev` chạy script riêng (không có -p) → đọc thêm `dev:next`
const PORT = `${pkg.scripts?.dev ?? ''} ${pkg.scripts?.['dev:next'] ?? ''}`.match(/-p\s+(\d+)/)?.[1] ?? '3000';
const BASE = `http://localhost:${PORT}`;
// Kiểm dev bằng node:http, KHÔNG fetch: fetch của Node (undici) chặn "bad port" của chuẩn Fetch — có 4190 của template (2026-11-26,
// lỗi "fetch failed: bad port"). Chrome thì mở 4190 bình thường
const alive = await new Promise<boolean>((ok) =>
  http.get(BASE, (r) => (r.resume(), ok(true))).on('error', () => ok(false)),
);
if (!alive) {
  console.error(`Không gọi được ${BASE} — chạy dev server trước (npm run dev)`);
  process.exit(1);
}

/* ---------- việc cần chụp ---------- */
type Job = { flow: Flow; state: State; bp: number; input: string };
const queue: Job[] = [];
const manifests = new Map<string, ShotsManifest>();
let skipped = 0;
const flows = (await getFlows()).filter((f) => !wanted.length || wanted.some((w) => f.id === w || f.id.startsWith(w)));
if (!flows.length) {
  console.error(`Không có flow khớp "${wanted.join(' ')}"`);
  process.exit(1);
}
for (const flow of flows) {
  const old = await shots.getShots(flow.id);
  const m = old?.rev === shots.SHOT_REV ? old : { rev: shots.SHOT_REV, shots: old?.shots ?? {} };
  manifests.set(flow.id, m);
  const keep = new Set<string>();
  for (const state of flow.states) {
    if (!state.inspectable) {
      console.warn(`bỏ qua ${flow.id}/${state.id}: URL ngoài`);
      continue;
    }
    for (const bp of state.breakpoints.filter(shotBreakpoint)) {
      keep.add(shots.shotKey(state.id, bp));
      if ((onlyStates && !onlyStates.includes(state.id)) || (onlyBps && !onlyBps.includes(bp))) continue;
      const input = await shots.shotInput(state, bp);
      if (!force && m.shots[shots.shotKey(state.id, bp)]?.input === input) skipped++;
      else queue.push({ flow, state, bp, input });
    }
  }
  if (!onlyStates && !onlyBps) {
    const gone = await shots.pruneShots(flow.id, m, keep);
    if (gone.length) console.log(`${flow.id}: xoá ảnh không còn khai — ${gone.join(', ')}`);
  }
}
console.log(`${queue.length} ảnh cần chụp · ${skipped} không đổi · ${jobs} luồng song song · ${BASE}`);

/* ---------- chạy trong trang (truyền vào page.evaluate — không dùng biến ngoài) ---------- */

/** Vùng chụp theo toạ độ trang. Mỗi data-id: cụm đầu tiên (các phần tử khớp cách nhau ≤ 1 màn); nhiều id = gộp */
const REGION = (focus: string[]) => {
  const docH = document.scrollingElement!.scrollHeight;
  let top = Infinity;
  let bottom = -Infinity;
  let matched = 0;
  for (const id of focus) {
    const boxes = [...document.querySelectorAll(`[data-id="${id}"]`)]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => ({ t: r.top + scrollY, b: r.bottom + scrollY }))
      .sort((a, b) => a.t - b.t);
    if (!boxes.length) continue;
    let { t, b } = boxes[0];
    for (const x of boxes.slice(1)) {
      if (x.t - b > innerHeight) break;
      b = Math.max(b, x.b);
    }
    top = Math.min(top, t);
    bottom = Math.max(bottom, b);
    matched++;
  }
  return matched ? { top: Math.floor(top), bottom: Math.ceil(bottom), docH, matched } : { top: 0, bottom: docH, docH, matched };
};

/** Cuộn qua vùng (ảnh lazy, IntersectionObserver) → về đầu trang → chờ ảnh trong vùng nạp xong (tối đa 8 s). Trả số ảnh chưa xong */
const SCROLL = async ({ top, bottom }: { top: number; bottom: number }) => {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (let y = Math.max(0, top - innerHeight / 2); y < bottom; y += innerHeight * 0.75) {
    scrollTo(0, y);
    await wait(150);
  }
  scrollTo(0, 0);
  // Ảnh lazy nằm ngoài bề ngang (khúc sau của rail cuộn ngang) không bao giờ nạp và cũng không hiện trong ảnh → không chờ
  // Khối dựng MUỘN (component nạp dần — vd lưới sản phẩm dựng sau khi tải data) xuất hiện sau khi đã cuộn qua → <img loading=lazy> ngoài màn
  // không bao giờ nạp, ảnh trống. Mỗi lượt kiểm ép eager cho ảnh lazy mới (2026-11-23)
  const pending = () => {
    for (const img of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) img.loading = 'eager';
    return [...document.images].filter((img) => {
      const r = img.getBoundingClientRect();
      return !img.complete && r.width > 0 && r.right > 0 && r.left < innerWidth && r.top + scrollY < bottom && r.bottom + scrollY > top;
    }).length;
  };
  const t0 = performance.now();
  while (pending() && performance.now() - t0 < 8000) await wait(100);
  await wait(300);
  return pending();
};

/** Ẩn lớp nổi (position: fixed, trừ cái chứa / nằm trong focus) · dừng video. Trả tên các lớp đã ẩn */
const FREEZE = (focus: string[]) => {
  for (const v of document.querySelectorAll('video')) v.pause();
  const keep = focus.flatMap((id) => [...document.querySelectorAll(`[data-id="${id}"]`)]);
  const hidden: string[] = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (!['fixed', 'sticky'].includes(cs.position) || keep.some((k) => el.contains(k) || k.contains(el))) continue;
    // Dính đáy (sticky bottom) trong ảnh cả trang sẽ nằm lơ lửng giữa ảnh → trả về chỗ gốc của nó (2026-12-24)
    if (cs.position === 'sticky') {
      if (cs.bottom !== 'auto') (el as HTMLElement).style.position = 'static';
      continue;
    }
    if (el.parentElement?.closest('[data-shot-hidden]')) continue; // nằm trong lớp đã ẩn
    el.setAttribute('data-shot-hidden', '');
    hidden.push(el.getAttribute('data-id') || el.tagName.toLowerCase());
  }
  const style = document.createElement('style');
  style.textContent = '[data-shot-hidden],[data-shot-hidden] *{visibility:hidden!important}';
  document.head.append(style);
  return hidden;
};

/* ---------- chụp ---------- */
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const token = gate ? await gate.gateToken(gate.SITE_PASSWORD) : null;

/**
 * Mỗi ảnh 1 context MỚI (khách lần đầu): prototype ghi localStorage (vd đã xem gợi ý) — dùng chung context thì ảnh phụ thuộc
 * thứ tự chụp; chung cache HTTP thì các tab song song cùng tải 1 file data lớn (vd catalog JSON 2MB) đôi khi nhận thân rỗng ("Unexpected end of JSON input").
 */
async function open(bp: number) {
  const ctx: BrowserContext = await browser.newContext({ viewport: { width: bp, height: deviceHeight(bp) }, deviceScaleFactor: 2, reducedMotion: 'reduce', timezoneId: 'Asia/Ho_Chi_Minh' });
  if (gate && token) await ctx.addCookies([{ name: gate.GATE_COOKIE, value: token, url: BASE }]);
  return { ctx, page: await ctx.newPage() };
}

async function shoot(page: Page, { state, bp }: Job) {
  await page.goto(BASE + state.src, { waitUntil: 'load', timeout: 60_000 });
  const sel = state.focus.map((id) => `[data-id="${id}"]`).join(',');
  const found = !sel || (await page.waitForSelector(sel, { state: 'visible', timeout: 20_000 }).then(() => true, () => false));
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // Chờ component nạp dần xong TRƯỚC khi cuộn — khối dựng muộn mới có ảnh để nạp (2026-11-23)
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  const pending = await page.evaluate(SCROLL, await page.evaluate(REGION, state.focus));
  // component nạp dần + ảnh — không chờ mãi trang có kết nối mở
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
  const hidden = await page.evaluate(FREEZE, state.focus);
  const r = await page.evaluate(REGION, state.focus);
  const top = Math.max(0, r.top - PAD);
  const full = Math.min(r.docH, r.bottom + PAD) - top;
  const h = Math.min(full, MAX_H);
  const png = await page.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: top, width: bp, height: h }, animations: 'disabled', caret: 'hide', timeout: 60_000 });
  return { png, h, cut: full > MAX_H, found, pending, hidden };
}

/** Trang lỗi JS / không thấy focus → chụp lại 1 lần (context mới); lần 2 vẫn vậy thì giữ ảnh, ghi `warn` */
async function capture(job: Job) {
  for (let attempt = 1; ; attempt++) {
    const { ctx, page } = await open(job.bp);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      const shot = await shoot(page, job);
      if ((errors.length || !shot.found) && attempt < 2) continue;
      const warn = [
        !shot.found && `không thấy ${job.state.focus.join(', ')} — chụp cả trang`,
        shot.pending && `${shot.pending} ảnh chưa nạp xong`,
        errors.length && `lỗi JS: ${errors[0].slice(0, 120)}`,
      ].filter(Boolean).join(' · ');
      return { ...shot, warn: warn || undefined, attempt };
    } finally {
      await ctx.close();
    }
  }
}

const t0 = Date.now();
const done: { job: Job; ms: number; full: number; thumb: number }[] = [];
const failed: string[] = [];
const hiddenSeen = new Set<string>();
let saving = Promise.resolve();
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(jobs, queue.length) }, async () => {
    while (next < queue.length) {
      const job = queue[next++];
      const { flow, state, bp } = job;
      const name = `${flow.id}/${state.id}@${bp}`;
      const t = Date.now();
      try {
        const shot = await capture(job);
        shot.hidden.forEach((x) => hiddenSeen.add(x));
        const full = await sharp(shot.png).webp({ quality: Q.full, effort: 4 }).toBuffer();
        const thumb = await sharp(shot.png).resize({ width: Math.round(bp / 2) }).webp({ quality: Q.thumb, effort: 4 }).toBuffer();
        await shots.writeShotFiles(flow.id, state.id, bp, full, thumb);
        const m = manifests.get(flow.id)!;
        m.shots[shots.shotKey(state.id, bp)] = {
          input: job.input,
          v: createHash('sha256').update(full).digest('hex').slice(0, 10),
          w: bp,
          h: shot.h,
          focus: state.focus,
          ...(shot.cut ? { cut: true } : {}),
          ...(shot.warn ? { warn: shot.warn } : {}),
          at: new Date().toISOString(),
          bytes: { full: full.length, thumb: thumb.length },
        };
        saving = saving.then(() => shots.saveShots(flow.id, m));
        await saving;
        const ms = Date.now() - t;
        done.push({ job, ms, full: full.length, thumb: thumb.length });
        console.log(`ok   ${name}  ${bp}×${shot.h}  ${(ms / 1000).toFixed(1)}s${shot.attempt > 1 ? ' (chụp lại)' : ''}  ${Math.round(full.length / 1024)}+${Math.round(thumb.length / 1024)}KB${shot.warn ? `  ! ${shot.warn}` : ''}`);
      } catch (e) {
        failed.push(name);
        console.error(`LỖI ${name}: ${(e as Error).message.split('\n')[0]}`);
      }
    }
  }),
);
await browser.close();
// Flow không có ảnh nào cần chụp nhưng vừa xoá ảnh thừa / đổi rev → vẫn ghi manifest
for (const [id, m] of manifests) await shots.saveShots(id, m);

const kb = (n: number) => `${(n / 1024 / 1024).toFixed(1)}MB`;
const sum = (k: 'full' | 'thumb') => done.reduce((n, d) => n + d[k], 0);
const secs = (Date.now() - t0) / 1000;
console.log(
  `\nXong ${done.length} ảnh trong ${secs.toFixed(0)}s (${done.length ? (secs / done.length).toFixed(1) : 0}s/ảnh tính cả song song · trung bình 1 ảnh ${done.length ? (done.reduce((n, d) => n + d.ms, 0) / done.length / 1000).toFixed(1) : 0}s)` +
    ` · 2x ${kb(sum('full'))} + thumb ${kb(sum('thumb'))}` +
    (hiddenSeen.size ? ` · lớp nổi đã ẩn: ${[...hiddenSeen].join(', ')}` : '') +
    (failed.length ? `\nLỖI ${failed.length}: ${failed.join(', ')}` : ''),
);
if (failed.length) process.exit(1);
