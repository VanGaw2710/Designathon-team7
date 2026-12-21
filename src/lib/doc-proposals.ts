/**
 * Đề xuất sửa tài liệu (QC 2026-12-03). Chế độ Markdown của drawer tài liệu (DocDrawer) KHÔNG ghi file:
 * mỗi lần "Lưu đề xuất" thêm 1 mục vào localStorage `uia-doc::proposals` → public/ui-annotate/qc-inbox.js gửi về hộp thư /qc
 * (cùng đường với ghi chú UI Annotate) → Claude áp bằng `node scripts/qc.ts apply <id>` (trộn 3 bản) rồi ghi changelog.
 * Dòng `<!-- AI: yêu cầu -->` trong bản sửa = nhờ AI viết đoạn đó. Chỉ có ở next dev (production drawer ẩn nút sửa).
 * Thuần, không import gì → client dùng được, scripts/qc.ts (Node) cũng import thẳng được.
 */
export const DOC_PROPOSALS_KEY = 'uia-doc::proposals';

export type DocProposal = {
  /** `<ms>-<ngẫu nhiên>` — cùng dạng id ghi chú UI Annotate, hộp thư sắp theo phần số */
  id: string;
  /** id trong context/library.md */
  doc: string;
  title: string;
  /** Đường dẫn file trong repo */
  href: string;
  /** Phần thân lúc bắt đầu sửa (không frontmatter) — mốc để trộn 3 bản */
  base: string;
  /** Phần thân đã sửa */
  text: string;
  /** Lý do sửa — AI đưa vào bảng Lịch sử thay đổi */
  reason: string;
  /** ISO */
  at: string;
  /** Trang lưu đề xuất (/overview, /flow/…) */
  page: string;
};

export function readProposals(): DocProposal[] {
  try {
    const v = JSON.parse(localStorage.getItem(DOC_PROPOSALS_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function writeProposals(list: DocProposal[]) {
  try {
    localStorage.setItem(DOC_PROPOSALS_KEY, JSON.stringify(list));
  } catch {}
}

export function addProposal(p: Omit<DocProposal, 'id' | 'at'>): DocProposal {
  const item = { ...p, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: new Date().toISOString() };
  writeProposals([...readProposals(), item]);
  return item;
}

export function removeProposal(id: string) {
  writeProposals(readProposals().filter((p) => p.id !== id));
}

const AI_LINE = /<!--\s*AI:\s*([\s\S]*?)\s*-->/g;

/** Yêu cầu `<!-- AI: … -->` có trong bản sửa mà bản gốc chưa có (kể cả dòng vừa chèn chưa gõ gì) */
export function newAiRequests(base: string, text: string): string[] {
  const old = new Set([...base.matchAll(AI_LINE)].map((m) => m[1]));
  return [...text.matchAll(AI_LINE)].map((m) => m[1]).filter((r) => !old.has(r));
}

/** Số dòng thêm / bớt — LCS theo dòng, bỏ phần đầu / đuôi giống nhau trước nên tài liệu vài trăm dòng vẫn tính tức thì */
export function lineStats(a: string, b: string): { add: number; del: number } {
  const x = a.split('\n');
  const y = b.split('\n');
  let s = 0;
  while (s < x.length && s < y.length && x[s] === y[s]) s++;
  let e = 0;
  while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const p = x.slice(s, x.length - e);
  const q = y.slice(s, y.length - e);
  const row = new Array<number>(q.length + 1).fill(0);
  for (let i = 1; i <= p.length; i++) {
    let diag = 0;
    for (let j = 1; j <= q.length; j++) {
      const up = row[j];
      row[j] = p[i - 1] === q[j - 1] ? diag + 1 : Math.max(row[j], row[j - 1]);
      diag = up;
    }
  }
  const same = row[q.length];
  return { add: q.length - same, del: p.length - same };
}
