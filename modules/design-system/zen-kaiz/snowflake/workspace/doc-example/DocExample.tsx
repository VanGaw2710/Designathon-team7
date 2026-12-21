'use client';

/**
 * DỰNG — nạp example của 1 section docs ZEN, tách chunk theo trang (PLAN §3 Chống nặng: "demo dynamic()").
 * Trước 2026-11-22: DocsArticle (server) `await loaders[slug]()` → webpack gom CẢ 53 example + tokens.generated vào chunk
 * của mọi trang docs (First Load 441KB). Giờ import() chạy ở client → mỗi example 1 chunk, chỉ tải khi mở đúng trang (142KB).
 * CỐ Ý không bọc Suspense: chuyển trang là transition → trang cũ giữ nguyên tới khi chunk về (~50ms), không chớp skeleton
 * (có Suspense → React giữ fallback tối thiểu 300ms). SSR vẫn render nội dung thật vì shell chờ module.
 */
import { use, type ComponentType } from 'react';
import { loaders } from '@zen/docs/data/loaders.generated';

type Mod = Record<string, unknown>;

/** 1 promise / trang — `use()` cần promise ổn định giữa các lần render (lần sau trả ngay, không treo) */
const cache = new Map<string, Promise<Mod>>();
const load = (slug: string) => {
  let p = cache.get(slug);
  if (!p) {
    p = loaders[slug] ? loaders[slug]() : Promise.resolve({});
    cache.set(slug, p);
  }
  return p;
};

/** `fallbackId`: export dùng khi thiếu `id` (thẻ tổng quan: `Thumb` → `Demo`, plan-zen Z8) */
export function DocExample({ slug, id, fallbackId }: { slug: string; id: string; fallbackId?: string }) {
  const mod = use(load(slug));
  const Comp = (mod[id] ?? (fallbackId ? mod[fallbackId] : undefined)) as ComponentType | undefined;
  return Comp ? <Comp /> : <p className="zen-object-tertiary">Thiếu export {id}</p>;
}
