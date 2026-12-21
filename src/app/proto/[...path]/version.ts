/**
 * 2026-11-24 (back-port DMX-AI-UI — tăng tốc prototype): phiên bản theo NỘI DUNG từng file prototype → link `?v=<băm>` cache 1 năm `immutable`.
 * Sửa file → băm đổi → link đổi → trình duyệt tải bản mới (vẫn "sửa xong reload là thấy").
 * `.html` / `.css` trả về đã gắn `?v=` cho link bên trong → phiên bản của chúng = băm NỘI DUNG ĐÃ GẮN (đổi 1 file `.js` / `.css` dùng chung thì
 * mọi màn nhắc tới nó cũng đổi link — không kẹt bản cũ trong cache). Nội dung gốc giữ trong RAM theo cỡ + giờ sửa (dev: chỉ `stat`; Vercel: cố định theo deploy).
 */
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const hash = (b: string | Buffer) => createHash('sha1').update(b).digest('hex').slice(0, 10);
const raw = new Map<string, { key: string; buf: Buffer; v: string }>();

async function load(abs: string) {
  const st = await stat(abs);
  if (!st.isFile()) return null;
  const key = `${st.size}-${st.mtimeMs}`;
  const hit = raw.get(abs);
  if (hit && hit.key === key) return hit;
  const buf = await readFile(abs);
  const e = { key, buf, v: hash(buf) };
  raw.set(abs, e);
  return e;
}

async function replaceAsync(s: string, re: RegExp, fn: (...m: string[]) => Promise<string>) {
  const jobs: Promise<string>[] = [];
  s.replace(re, (...m) => (jobs.push(fn(...(m as string[]))), ''));
  const out = await Promise.all(jobs);
  let i = 0;
  return s.replace(re, () => out[i++]);
}

const HTML_REF = /(\s(?:src|href)=")((?:\.{1,2}\/|[\w%-])[^"?#:{}]*?\.(?:js|css))"/g;
const CSS_REF = /(@import\s+(?:url\()?\s*["']?|url\(\s*["']?)((?:\.{1,2}\/|[\w%-])[^"')?#:{}]*?\.(?:css|svg|png|jpe?g|webp|gif|woff2?|ttf|otf))(?=["')])/g;

/** Gắn `?v=` cho link tương đối trong `.html` (src / href .js .css) và `.css` (@import, url()). */
export async function versionRefs(abs: string, text: string, depth = 0): Promise<string> {
  const ext = path.extname(abs).toLowerCase();
  const re = ext === '.html' ? HTML_REF : ext === '.css' ? CSS_REF : null;
  if (!re || depth > 4) return text;
  const dir = path.dirname(abs);
  return replaceAsync(text, re, async (m, pre, ref) => {
    let rel = ref;
    try { rel = decodeURIComponent(ref); } catch {}
    const v = await refVersion(path.join(dir, rel), depth + 1);
    return v ? `${pre}${ref}?v=${v}` + (ext === '.html' ? '"' : '') : m;
  });
}

/** Băm 10 ký tự: `.html` / `.css` = nội dung đã gắn `?v=`, file khác = nội dung gốc. null nếu không phải file. */
export async function refVersion(abs: string, depth = 0): Promise<string | null> {
  try {
    const e = await load(abs);
    if (!e) return null;
    const ext = path.extname(abs).toLowerCase();
    if (ext !== '.html' && ext !== '.css') return e.v;
    return hash(await versionRefs(abs, e.buf.toString('utf8'), depth));
  } catch {
    return null;
  }
}

/** Nội dung gốc (dùng cache RAM). */
export async function readCached(abs: string) {
  return (await load(abs))?.buf ?? null;
}
