/**
 * Kho ảnh: /assets/<hash>-<cỡ>.webp · /assets/<hash>.svg → STORE_FILES_DIR (root.ts · PROPOSAL §4.3).
 * Tên = hash nội dung → không bao giờ đổi → cache 1 năm `immutable` (ảnh nhúng ở nhiều nơi: demo khác, Figma, tài liệu).
 * Mở khỏi cổng mật khẩu (src/middleware.ts) để nhúng được. Lên live: file đóng gói qua outputFileTracingIncludes (next.config.ts).
 * Link cũ `/assets/<from>` (ảnh dời vào kho bằng `assets-add --base`) → 308 sang link kho theo `from` trong manifest.
 * Repo có cổng mật khẩu (middleware) → nhớ mở /assets khỏi cổng. Mẫu: DMX-AI-UI (Phase 3, 2026-11-22)
 */
import { legacyAssetSrc, readAssetFile } from '@/lib/store/assets';

export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = { webp: 'image/webp', svg: 'image/svg+xml' };

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path.map(decodeURIComponent);
  if (parts.length === 1) {
    const body = await readAssetFile(parts[0]);
    if (body) {
      return new Response(new Uint8Array(body), {
        headers: {
          'Content-Type': MIME[parts[0].split('.').pop()!],
          'Cache-Control': 'public, max-age=31536000, immutable',
          // SVG mở thẳng trên tab: không chạy script nhúng
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
        },
      });
    }
  }
  const src = await legacyAssetSrc(parts.join('/'));
  if (src) {
    return new Response(null, {
      status: 308,
      headers: { Location: src, 'Cache-Control': 'public, max-age=86400' },
    });
  }
  return new Response('Not found', { status: 404 });
}
