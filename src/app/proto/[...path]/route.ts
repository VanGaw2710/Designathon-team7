/**
 * Phục vụ prototype trong repo: /proto/{x} → DEMOS_DIR/{x} (root.ts · luật prototype: modules/prototype/CLAUDE.md).
 * Cùng origin với workspace ở cả local lẫn live → mode Comment (UI Annotate) / Dev selection đọc được DOM iframe.
 * Lên live: file đóng gói qua outputFileTracingIncludes (next.config.ts). Mẫu: DMX-AI-UI src/app/proto/[...path]/route.ts
 * `.html` nhúng UI Annotate (`public/ui-annotate/bundle.js`, dựng bằng scripts/build-annotate.mjs) trước </body> → mở thẳng prototype
 * ngoài workspace vẫn ghi chú được (Alt+Shift+H bật overlay). 2026-11-25: chung kho `uia::` với workspace + mode Comment → 1 danh sách
 * ghi chú, 1 file .md. Trong iframe (mode Comment) bản nhúng tự đứng ngoài — workspace bơm engine riêng (src/lib/ui-annotate.ts).
 *
 * 2026-11-24 (back-port DMX-AI-UI — tăng tốc prototype): mọi link tương đối `.js` / `.css` trong `.html` (và @import / url() trong `.css`)
 * gắn `?v=<băm nội dung>` (version.ts); link có `?v=` cache 1 năm `immutable` → lần sau 0 request.
 * Link không `?v=`: dev `no-cache` + ETag (băm nội dung trả về); production thêm `CDN-Cache-Control` (trừ .html) → Vercel CDN giữ tới lần deploy sau.
 */
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { abs, DEMOS_DIR } from '@/lib/store/root';
import { readCached, versionRefs } from './version';

export const dynamic = 'force-dynamic';

const ROOT = abs(DEMOS_DIR);
// + hộp thư QC (skill /qc) — chỉ next dev: đồng bộ ghi chú Annotate về /api/qc-inbox (2026-11-25)
const ANNOTATE_SRCS = ['/ui-annotate/bundle.js'].concat(process.env.NODE_ENV === 'development' ? ['/ui-annotate/qc-inbox.js'] : []);
// Mặc định TẮT (2026-12-09): chỉ nạp khi cờ localStorage `ws::annotate` = 1 (cùng origin với workspace; `?annotate=1|0` bật / tắt)
const ANNOTATE_TAG =
  '<script>try{var q=new URLSearchParams(location.search).get("annotate");' +
  'if(q==="1")localStorage.setItem("ws::annotate","1");else if(q==="0")localStorage.removeItem("ws::annotate");' +
  'if(localStorage.getItem("ws::annotate")==="1")' +
  JSON.stringify(ANNOTATE_SRCS) +
  '.forEach(function(u){var s=document.createElement("script");s.src=u;s.defer=true;document.body.appendChild(s)});' +
  'else addEventListener("keydown",function(e){if(e.altKey&&e.shiftKey&&e.code==="KeyH"){localStorage.setItem("ws::annotate","1");location.reload()}})}catch(e){}</script>';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

const notFound = () => new Response('Not found', { status: 404 });
const IMMUTABLE = 'public, max-age=31536000, immutable';
const PROD = process.env.NODE_ENV === 'production';

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = path.posix.normalize((await params).path.map(decodeURIComponent).join('/'));
  const file = path.join(ROOT, rel);
  if (rel.startsWith('..') || !file.startsWith(ROOT + path.sep)) return notFound();
  try {
    const st = await stat(file);
    if (!st.isFile()) return notFound();
    const ext = path.extname(file).toLowerCase();
    const versioned = new URL(req.url).searchParams.has('v');
    let text = '';
    let etag: string;
    const rewrite = ext === '.html' || ext === '.css';
    if (rewrite) {
      // .html / .css đã gắn `?v=` theo file khác (+ thẻ nhúng Annotate ở .html) → ETag theo nội dung trả về, không theo giờ sửa của riêng file này
      text = await versionRefs(file, (await readCached(file))!.toString('utf8'));
      if (ext === '.html') text = text.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${ANNOTATE_TAG}</body>`);
      etag = `W/"${createHash('sha1').update(text).digest('hex').slice(0, 16)}"`;
    } else {
      etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    }
    // Sửa prototype → reload là thấy (file là nguồn sự thật): link không `?v=` dùng `no-cache` = lần nào cũng hỏi lại server (304 nếu không đổi).
    const headers: Record<string, string> = versioned
      ? { ETag: etag, 'Cache-Control': IMMUTABLE }
      : { ETag: etag, 'Cache-Control': PROD ? 'public, max-age=0, must-revalidate' : 'no-cache', ...(PROD && ext !== '.html' ? { 'CDN-Cache-Control': 'max-age=31536000' } : {}) };
    if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
    const body = rewrite ? text : await readFile(file);
    return new Response(body, { headers: { ...headers, 'Content-Type': MIME[ext] ?? 'application/octet-stream' } });
  } catch {
    return notFound();
  }
}
