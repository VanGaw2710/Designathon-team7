import { useEffect, useRef, useState } from "react";

// Bộ lọc của danh sách việc nằm hết trên URL: quay lại từ chi tiết, tải lại hay gửi link đều giữ nguyên.
// /worker/jobs không tham số = Trang chủ. Có bất kỳ tham số nào dưới đây = Danh sách.
export const LIST_KEYS = ["list", "q", "f", "skill", "jlpt", "pay", "ot", "pref", "sort", "view", "rescored"] as const;
type Key = (typeof LIST_KEYS)[number];
type Read = { get: (k: string) => string | null };

export const isListUrl = (params: Read) => LIST_KEYS.some((k) => params.get(k));
export function jobsUrl(patch: Partial<Record<Key, string | undefined>>, from?: Read) {
  const out = new URLSearchParams();
  for (const k of LIST_KEYS) {
    const v = k in patch ? patch[k] : from?.get(k);
    if (v) out.set(k, v);
  }
  if (!out.size) out.set("list", "1");
  return `/worker/jobs?${out}`;
}

/** Chữ trong ô tìm. Giữ tại chỗ khi đang gõ vì URL đổi chậm hơn tay gõ; URL đổi từ nơi khác (xoá lọc, quay lại) thì theo URL. */
export function useSearchText(fromUrl: string, push: (v: string) => void) {
  const [text, setText] = useState(fromUrl);
  const sent = useRef<string[]>([]);
  useEffect(() => {
    const i = sent.current.indexOf(fromUrl);
    if (i >= 0) { sent.current = sent.current.slice(i + 1); return; }
    sent.current = [];
    setText(fromUrl);
  }, [fromUrl]);
  return [text, (v: string) => { setText(v); sent.current.push(v); push(v); }] as const;
}
