/** Bỏ khác biệt hoa thường, dấu tiếng Việt, chữ rộng / hẹp của bàn phím Nhật. */
export const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();

const exact = (s: string) => s.normalize("NFKC").toLowerCase();
/** Mọi từ gõ vào đều phải có mặt, không cần đúng thứ tự. Từ có dấu thì khớp đúng dấu ("hàn" không ra "Handa"), từ không dấu thì bỏ qua dấu ("tien" ra "Tiện"). */
export function matchesQuery(text: string, query: string) {
  const raw = exact(text), plain = norm(text);
  return query.trim().split(/\s+/).every((w) => (exact(w) === norm(w) ? plain.includes(norm(w)) : raw.includes(exact(w))));
}
