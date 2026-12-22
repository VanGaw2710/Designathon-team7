/**
 * Ảnh minh hoạ của app Việc Nhanh: /showcase/… → viecnhanh-prototype/public/showcase/… (app gọi ảnh theo public/ của nó — dời đi là vỡ app chạy riêng).
 * Chỉ SVG. Lên live: file đóng gói qua outputFileTracingIncludes (next.config.ts › '/showcase/**').
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.join(process.cwd(), 'viecnhanh-prototype', 'public', 'showcase');

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path.map(decodeURIComponent);
  const file = path.join(ROOT, ...parts);
  if (!file.startsWith(ROOT + path.sep) || !file.endsWith('.svg')) return new Response('Not found', { status: 404 });
  try {
    const body = await readFile(file);
    return new Response(new Uint8Array(body), {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
