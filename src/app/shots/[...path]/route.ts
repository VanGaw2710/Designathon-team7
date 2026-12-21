/**
 * Ảnh Tổng quan Flow viewer (v2, 2026-11-23): /shots/{flow}/{state}-{bp}[-thumb].webp → shotsDir(flow) (root.ts · store/shots.ts).
 * Repo có cổng mật khẩu thì ảnh nằm sau cổng như cả workspace. Link có `?v=<băm ảnh>` → cache 1 năm `private, immutable` (chụp lại = băm mới = link mới).
 * Lên live: ảnh đóng gói riêng cho route này qua outputFileTracingIncludes (next.config.ts).
 */
import { readShotFile } from '@/lib/store/shots';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path.map(decodeURIComponent);
  const body = parts.length === 2 ? await readShotFile(parts[0], parts[1]) : null;
  if (!body) return new Response('Not found', { status: 404 });
  const versioned = new URL(req.url).searchParams.has('v');
  return new Response(new Uint8Array(body), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': versioned ? 'private, max-age=31536000, immutable' : 'no-cache' },
  });
}
