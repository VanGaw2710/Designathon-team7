/** Định dạng hiển thị dùng chung (server + client) */

/** 2026-11-21 → 21/11/2026 */
export const formatDate = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '');

/** 2026-11 → "Tháng 11"; khác năm mới nhất → "Tháng 11/2025" (D5) */
export function monthLabel(month: string, newestYear: string) {
  const [y, m] = month.split('-');
  return `Tháng ${Number(m)}${y === newestYear ? '' : `/${y}`}`;
}

/** URL ngoài (mở tab mới) — còn lại là đường dẫn trong app / trong repo */
export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Bỏ dấu + chữ thường — so khớp tìm kiếm tiếng Việt ("thanh toan" khớp "Thanh toán") */
export const foldText = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

/** Nhóm của màn trong luồng = đoạn tiêu đề trước " · " đầu tiên nằm ngoài ngoặc
 *  ("Thanh toán (thẻ · ví) · Thất bại" → "Thanh toán (thẻ · ví)"). Không có " · " → cả tiêu đề */
export function titleGroup(title: string) {
  let depth = 0;
  for (let i = 0; i < title.length; i++) {
    const c = title[i];
    if (c === '(') depth++;
    else if (c === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && title.startsWith(' · ', i)) return title.slice(0, i);
  }
  return title;
}

/** Mọi từ trong query đều có trong chuỗi gộp `hay` (đã fold) */
export const matchQuery = (hay: string, query: string) => {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  const h = foldText(hay);
  return words.every((w) => h.includes(w));
};
