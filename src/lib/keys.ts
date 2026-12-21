/**
 * Kiểm "đang gõ" dùng chung cho phím tắt của workspace (tách từ FlowViewer 2026-11-29 — Flow viewer v3: phím ← / → chuyển màn ở side panel cũng dùng).
 * Đang gõ = nguồn phím là ô nhập, hoặc focus đang nằm trong ô nhập (kể cả trong shadow root — ô ghi chú của UI Annotate),
 * hoặc focus nằm trong dialog đang mở (drawer tài liệu của panel Thông tin luồng).
 */
const isEditableEl = (t: unknown) =>
  !!t && typeof t === 'object' && 'tagName' in t && ((t as HTMLElement).isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test((t as HTMLElement).tagName));

export const isTypingTarget = (e: Event) => {
  const origin = e.composedPath();
  if (isEditableEl(origin[0])) return true;
  if (origin.some((n) => typeof n === 'object' && n !== null && (n as Element).tagName === 'DIALOG' && (n as HTMLDialogElement).open)) return true;
  // Duck typing — sự kiện từ iframe là object của realm khác, instanceof trả sai
  const t = e.target as { ownerDocument?: Document | null; document?: Document } | null;
  const doc = t?.ownerDocument ?? t?.document ?? (t as Document | null);
  let a = doc?.activeElement ?? null;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  if (isEditableEl(a)) return true;
  // Dialog mở mà focus còn ở ngoài (vừa bấm mở) — vẫn tính là đang trong dialog
  return !!doc?.querySelector?.('dialog[open]');
};

/** Phím không kèm Cmd / Ctrl / Alt / Shift (Cmd + ← là "Back" của trình duyệt) */
export const plainKey = (e: KeyboardEvent) => !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
