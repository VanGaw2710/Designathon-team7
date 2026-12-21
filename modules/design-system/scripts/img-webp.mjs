#!/usr/bin/env node
/**
 * img-webp — giữ luật ảnh của repo (plan-modules P5). Luật + danh sách file: src/lib/store/img-rules.ts (dùng chung với hook, ws_check).
 *   node modules/design-system/scripts/img-webp.mjs [--check]                 liệt kê vi phạm, thoát mã 1 nếu có lỗi
 *   node modules/design-system/scripts/img-webp.mjs --apply [--scope <thư mục>] [--ds <id>]
 *   thêm --json: in JSON cho máy đọc (agent `img-webp`)
 * --apply:
 *   L2 (raster trong DS)  → `a.png` thành `a.webp` cạnh đó (giữ kích thước, quality 82, effort 5, GIF động giữ động),
 *                           mở lại kiểm được + > 0 byte rồi mới xoá bản gốc
 *   L1 (ảnh ngoài DS)     → DS đích: bảng cố định (public/zen/ → zen-kaiz) · `--ds` · mặc định DS_DEFAULT_ID (ds-dmx)
 *                           ds-dmx → kho băm (modules/design-system/scripts/lib/asset-store.mjs, link /assets/<hash>-<cỡ>.webp) · DS khác → <ds>/assets/<đường cũ>.webp
 *   Sửa tham chiếu trong file chữ (md · json · html · css · ts · tsx · js · mjs · yaml): đường trong repo · URL gốc site (/zen/… · /ds-assets/…)
 *   · đường tương đối. Tham chiếu tới DS còn đuôi raster (kể cả `${i}.jpg` trong template) → `.webp`. Không giải được → báo, không đoán.
 *   KHÔNG sửa: plan/ · knowledge/ (sổ kế hoạch / lịch sử) · manifest kho (`from` = đường cũ) · vùng ngoại lệ của luật.
 * Chạy lại lần 2 không đổi gì.
 */
import fs from 'node:fs';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
process.env.WORKSPACE_ROOT ||= ROOT;
const { DS_DEFAULT_ID, dsAssetsDir, STORE_DIR } = await import('../../../src/lib/store/root.ts');
const { checkImages, listRepoFiles, extOf, dsOf, RASTER_EXT, IMG_EXCLUDE } = await import('../../../src/lib/store/img-rules.ts');

/* ---------- tham số ---------- */
const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const APPLY = argv.includes('--apply');
const JSON_OUT = argv.includes('--json');
const scopeArg = opt('--scope');
const SCOPE = scopeArg ? path.relative(ROOT, path.resolve(ROOT, scopeArg)).split(path.sep).join('/') : undefined;
const DS = opt('--ds');
if (DS && !/^[a-z0-9-]+$/.test(DS)) die(`--ds không hợp lệ: ${DS}`);

/** Nguồn → DS cố định (repo dự án chưa nâng còn ảnh demo ZEN ở public/zen/) */
const FIXED = [{ prefix: 'public/zen/', ds: 'zen-kaiz', url: '/zen/' }];
const TEXT_EXT = new Set(['md', 'json', 'html', 'css', 'ts', 'tsx', 'js', 'mjs', 'yaml', 'yml']);
/** manifest kho: `from` giữ đường CŨ (route /assets 308 theo nó) — không được đổi */
const NO_REWRITE = [...IMG_EXCLUDE, 'plan/', 'knowledge/', 'package-lock.json', `${STORE_DIR}/manifest.json`];
const RASTER_RE = RASTER_EXT.join('|');
/** Token đường dẫn ảnh raster trong file chữ — cho phép `${…}` (template literal) và … – (chữ mô tả dãy số) */
const TOKEN = new RegExp(`(?:[\\w\\-./~%@…–]|\\$\\{[^}\\n]*\\})+\\.(?:${RASTER_RE})(?![\\w])`, 'gi');

const absOf = (rel) => path.join(ROOT, rel);
const exists = (rel) => fs.existsSync(absOf(rel));
const toPosix = (p) => p.split(path.sep).join('/');
const swapExt = (s, ext = 'webp') => s.replace(/\.[^./]+$/, `.${ext}`);
function die(msg) {
  console.error(`img-webp: ${msg}`);
  process.exit(2);
}

const violations = checkImages({ root: ROOT, scope: SCOPE, exists });
const errors = violations.filter((v) => v.level === 'error');

if (!APPLY) {
  if (JSON_OUT) console.log(JSON.stringify({ ok: !errors.length, violations }, null, 2));
  else if (!violations.length) console.log(`img-webp: sạch${SCOPE ? ` (${SCOPE})` : ''}`);
  else {
    for (const v of violations) console.log(`${v.level === 'error' ? 'LỖI' : 'nhắc'} ${v.rule}  ${v.file} — ${v.message}`);
    console.log(`img-webp: ${errors.length} lỗi · ${violations.length - errors.length} nhắc → node modules/design-system/scripts/img-webp.mjs --apply`);
  }
  process.exit(errors.length ? 1 : 0);
}

/* ---------- --apply: chuyển / dời ảnh ---------- */
const report = { images: 0, bytesBefore: 0, bytesAfter: 0, moved: [], refsFixed: [], unresolved: [], errors: [] };
/** đường cũ (repo) → { rel: đường mới trong repo } (đổi đuôi tại chỗ) | { url } (link thay hẳn) */
const moves = new Map();
let store = null;

async function toWebp(buf) {
  const animated = ((await sharp(buf, { animated: true }).metadata()).pages ?? 1) > 1;
  return sharp(buf, { animated }).webp({ quality: 82, effort: 5 }).toBuffer();
}
/** Ghi webp rồi đọc lại kiểm (mở được, > 0 byte) — lỗi thì xoá bản hỏng, ném lỗi */
async function writeChecked(rel, body) {
  await mkdir(path.dirname(absOf(rel)), { recursive: true });
  await writeFile(absOf(rel), body);
  const meta = await sharp(absOf(rel)).metadata().catch(() => null);
  if (!body.length || !meta?.width) {
    await unlink(absOf(rel)).catch(() => {});
    throw new Error(`webp ghi ra không mở được: ${rel}`);
  }
}

for (const v of errors) {
  const ext = extOf(v.file);
  try {
    if (ext === 'ico') throw new Error('.ico — xử lý tay (đổi favicon về src/app/ hoặc bỏ)');
    const buf = await readFile(absOf(v.file));
    const isVector = ext === 'svg';
    let body = buf;
    if (!isVector && ext !== 'webp') {
      body = await toWebp(buf).catch((e) => {
        throw new Error(`không đọc được ảnh .${ext} (${e.message.split('\n')[0]}) — để nguyên, xử lý tay`);
      });
    }
    let entry;
    if (v.rule === 'L2') {
      const out = swapExt(v.file);
      if (exists(out)) throw new Error(`đã có ${out} — trùng tên, xử lý tay`);
      await writeChecked(out, body);
      entry = { rel: out };
    } else {
      const fixed = FIXED.find((f) => v.file.startsWith(f.prefix));
      const ds = fixed?.ds ?? DS ?? DS_DEFAULT_ID;
      if (!fixed && ds === DS_DEFAULT_ID) {
        store ??= await (await import('./lib/asset-store.mjs')).openStore();
        const e = await store.add(buf, v.file, { svg: isVector });
        entry = { url: e.src, rel: `${dsAssetsDir(DS_DEFAULT_ID)}/store/${path.posix.basename(e.src)}` };
        body = fs.readFileSync(absOf(entry.rel));
      } else {
        const sub = fixed ? v.file.slice(fixed.prefix.length) : v.file;
        const subOut = isVector || ext === 'webp' ? sub : swapExt(sub);
        const rel = `${dsAssetsDir(ds)}/${subOut}`;
        if (exists(rel)) throw new Error(`đã có ${rel} — trùng tên, xử lý tay`);
        await writeChecked(rel, body);
        entry = { rel, url: fixed ? `${fixed.url}${subOut}` : `/ds-assets/${ds}/${subOut}` };
      }
    }
    await unlink(absOf(v.file));
    moves.set(v.file, entry);
    report.images++;
    report.bytesBefore += buf.length;
    report.bytesAfter += body.length;
    report.moved.push({ from: v.file, to: entry.url ?? entry.rel });
  } catch (e) {
    report.errors.push({ file: v.file, message: e.message });
  }
}
if (store) await store.save();

/* ---------- sửa tham chiếu ---------- */
/** Token → các đường trong repo nó có thể trỏ tới */
function candidates(token, fromFile) {
  const t = token.split(/[?#]/)[0];
  if (t.startsWith('/zen/')) return [`${dsAssetsDir('zen-kaiz')}/${t.slice(5)}`, `public${t}`];
  const m = /^\/ds-assets\/([a-z0-9-]+)\/(.+)$/.exec(t);
  if (m) return [`${dsAssetsDir(m[1])}/${m[2]}`];
  if (t.startsWith('/')) return [`public${t}`];
  const rel = toPosix(path.relative(ROOT, path.resolve(path.dirname(absOf(fromFile)), t)));
  return t.startsWith('.') ? [rel] : [t.replace(/^\.\//, ''), rel];
}
const movedNames = new Set([...moves.keys()].map((k) => path.posix.basename(k)));

function rewrite(text, file) {
  return text.replace(TOKEN, (token) => {
    const cands = candidates(token, file);
    for (const c of cands) {
      const mv = moves.get(c);
      if (mv) return mv.url ?? swapExt(token);
    }
    // Tham chiếu tới thư mục ảnh DS mà file raster không còn (đã chuyển webp, kể cả `${i}.jpg`) → đổi đuôi
    for (const c of cands) {
      if (!dsOf(c) || exists(c)) continue;
      const dir = c.includes('${') ? c.slice(0, c.indexOf('${')).replace(/[^/]*$/, '') : path.posix.dirname(c) + '/';
      if (fs.existsSync(absOf(dir))) return swapExt(token);
    }
    if (movedNames.has(path.posix.basename(token))) report.unresolved.push({ file, ref: token });
    return token;
  });
}

for (const file of listRepoFiles(ROOT)) {
  if (!TEXT_EXT.has(extOf(file)) || NO_REWRITE.some((p) => file.startsWith(p)) || !exists(file)) continue;
  const text = await readFile(absOf(file), 'utf8');
  if (!TOKEN.test(text)) continue;
  TOKEN.lastIndex = 0;
  const out = rewrite(text, file);
  if (out !== text) {
    await writeFile(absOf(file), out);
    report.refsFixed.push(file);
  }
}

/* ---------- báo cáo ---------- */
const left = checkImages({ root: ROOT, scope: SCOPE, exists }).filter((v) => v.level === 'error');
const ok = !report.errors.length && !left.length;
if (JSON_OUT) console.log(JSON.stringify({ ok, ...report, remaining: left }, null, 2));
else {
  const kb = (n) => `${(n / 1024).toFixed(0)}KB`;
  console.log(`img-webp: ${report.images} ảnh · ${kb(report.bytesBefore)} → ${kb(report.bytesAfter)} · sửa tham chiếu ${report.refsFixed.length} file`);
  for (const f of report.refsFixed) console.log(`  ref  ${f}`);
  for (const u of report.unresolved) console.log(`  ?    ${u.file}: "${u.ref}" — không giải được, soát tay`);
  for (const e of report.errors) console.log(`  LỖI  ${e.file}: ${e.message}`);
  if (left.length) console.log(`  còn ${left.length} vi phạm — node modules/design-system/scripts/img-webp.mjs --check`);
}
process.exit(ok ? 0 : 1);
