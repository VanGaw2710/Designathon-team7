/** Đọc chữ trên 1 trang web chủ SP đưa — để AI thấy trang đang nói thế nào. Chỉ lấy chữ có sẵn trong HTML (trang dựng bằng JavaScript thì báo không đọc được). */
export type Page = { title: string; url: string; text: string };

const MAX_HTML = 3_000_000;
const MAX_TEXT = 7_000;
const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] !== '#') return ENTITY[e.toLowerCase()] ?? m;
    const n = Number(/^#x/i.test(e) ? `0x${e.slice(2)}` : e.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
  });

export async function readPage(raw: string): Promise<Page> {
  const url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  const r = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; page-reader)', 'accept-language': 'vi,en;q=0.8' } });
  if (!r.ok) throw new Error(`trang trả mã ${r.status}`);
  if (!/html|text/.test(r.headers.get('content-type') ?? 'text/html')) throw new Error('link không phải trang web');
  const html = (await r.text()).slice(0, MAX_HTML);
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim().slice(0, 120) || url.hostname;
  const body = html
    .replace(/<(script|style|noscript|svg|template|head)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|section|article|header|footer|main|nav|tr|td|th|br|button|a|label|option)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  // trang bán hàng lặp 1 nhãn hàng chục lần (Xem thêm, Mua ngay…) → mỗi dòng giữ 1 lần
  const lines = [...new Set(decode(body).normalize('NFC').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 1))];
  const text = lines.join('\n').slice(0, MAX_TEXT);
  if (text.length < 200) throw new Error('trang dựng bằng JavaScript, máy không đọc được chữ — dán vài câu chữ của trang vào ô bên dưới thay thế');
  return { title, url: url.href, text };
}
