/**
 * Ảnh của 1 Design System (plan-modules P4): /ds-assets/<ds>/<path> → modules/design-system/<ds>/assets/<path> (readDsAsset · store/ds-assets.ts).
 * `/zen/…` (link ảnh demo trong docs ZEN) rewrite sang /ds-assets/zen-kaiz/… (next.config.ts) — URL cũ giữ nguyên.
 * Tên có mã băm (≥ 8 ký tự hex) → cache 1 năm `immutable`; còn lại 1 giờ + ETag / 304.
 * Xin x.png / x.jpg mà chỉ còn x.webp → 308 sang .webp (plan-modules P5).
 * Lên live: file đóng gói qua outputFileTracingIncludes `/ds-assets/**` (next.config.ts).
 */
import { readDsAsset } from '@/lib/store/ds-assets';

export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', avif: 'image/avif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm',
};
/** Đuôi raster đã bị luật ảnh đổi sang webp (src/lib/store/img-rules.ts) */
const RASTER = /\.(?:png|jpe?g|gif|bmp|tiff?|avif|heic)$/i;
const HASHED = /(?:^|[-_.])[0-9a-f]{8,}(?:[-_.]|$)/i;

export async function GET(req: Request, { params }: { params: Promise<{ ds: string; path: string[] }> }) {
  const { ds, path } = await params;
  const parts = path.map(decodeURIComponent);
  const file = await readDsAsset(decodeURIComponent(ds), parts);
  if (!file) {
    // Ảnh raster cũ đã đổi sang .webp (plan-modules P5): x.png / x.jpg không còn mà có x.webp → 308, giữ link cũ đang nhúng nơi khác
    const last = parts[parts.length - 1];
    if (RASTER.test(last) && (await readDsAsset(decodeURIComponent(ds), [...parts.slice(0, -1), last.replace(RASTER, '.webp')]))) {
      const url = new URL(req.url);
      url.pathname = url.pathname.replace(RASTER, '.webp');
      return new Response(null, { status: 308, headers: { Location: url.pathname + url.search, 'Cache-Control': 'public, max-age=86400' } });
    }
    return new Response('Not found', { status: 404 });
  }
  const name = parts[parts.length - 1];
  const ext = name.split('.').pop()!.toLowerCase();
  const headers: Record<string, string> = {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    // SVG mở thẳng trên tab: không chạy script nhúng
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  };
  if (HASHED.test(name)) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  } else {
    const etag = `W/"${file.size.toString(16)}-${Math.floor(file.mtimeMs).toString(16)}"`;
    headers['Cache-Control'] = 'public, max-age=3600';
    headers.ETag = etag;
    if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  }
  return new Response(new Uint8Array(file.body), { headers });
}
