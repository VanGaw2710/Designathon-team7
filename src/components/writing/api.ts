/** Gọi /api/writing từ màn hình tab UX Writing — lỗi trả về thành Error có câu chữ đọc được */
export async function post<T>(body: object): Promise<T> {
  const r = await fetch('/api/writing', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error ?? 'Lỗi không rõ');
  return d as T;
}

/** "19:26 13/12" — giờ chạy của nháp / research */
export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hour12: false });
