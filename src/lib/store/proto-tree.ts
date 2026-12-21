/**
 * Cây file của prototype trong DEMOS_DIR (root.ts, 2026-11-22, back-port từ DMX-AI-UI): đi từ file của state → `<script src>` trong repo
 * (+ `<link rel="stylesheet">` khi bật `styles`) + `<dc-import name="X">` (= X.dc.html cùng thư mục — định dạng prototype Claude Design,
 * không có thì vô hại). Tên ghép lúc chạy (`{{ … }}`) bỏ qua. Trả đường dẫn trong repo của file có thật, theo thứ tự gặp.
 * Dùng ở: store/shots.ts — băm cây để biết ảnh Tổng quan nào cần chụp lại.
 */
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { DEMOS_PREFIX } from './flows.ts';
import { ROOT } from './root.ts';

/**
 * Cây file của các prototype `entries` (path như khai trong flow.md — ?query #hash bỏ đi).
 * `styles` (2026-11-23, ảnh Tổng quan — modules/prototype/scripts/flow-shots.ts băm cây để biết màn nào cần chụp lại): đi thêm `<link rel="stylesheet" href>`.
 */
export async function protoTree(entries: string[], { styles = false } = {}): Promise<string[]> {
  const queue = entries.map((p) => p.replace(/^\.?\//, '').split(/[?#]/)[0]);
  const seen = new Set<string>();
  const found: string[] = [];
  while (queue.length) {
    const rel = queue.shift()!;
    if (seen.has(rel) || !rel.startsWith(DEMOS_PREFIX)) continue;
    seen.add(rel);
    const abs = path.join(ROOT, rel);
    if (!/\.html?$/.test(rel)) {
      if (await access(abs).then(() => true, () => false)) found.push(rel);
      continue;
    }
    let html: string;
    try {
      html = await readFile(abs, 'utf8');
    } catch {
      continue;
    }
    found.push(rel);
    const dir = path.posix.dirname(rel);
    for (const m of html.matchAll(/<dc-import\b[^>]*\bname="([^"{}]+)"/g)) queue.push(path.posix.join(dir, `${m[1]}.dc.html`));
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"{}]+)"/g)) if (!/^([a-z]+:|\/)/i.test(m[1])) queue.push(path.posix.join(dir, m[1]));
    if (styles)
      for (const m of html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)) {
        const href = m[0].match(/\bhref="([^"{}]+)"/)?.[1];
        if (href && !/^([a-z]+:|\/)/i.test(href)) queue.push(path.posix.join(dir, href));
      }
  }
  return found;
}
