/**
 * Giới hạn số iframe sống trên 1 trang (plan-dmx-docs Q2 · Q3): mọi khung chung 1 nhóm chỉ giữ `max` iframe gần vùng nhìn nhất, khung ĐANG THẤY luôn sống.
 * Không dùng IntersectionObserver: rootMargin không nới được vùng cuộn lồng (`<main>` overflow) → nghe scroll (capture) + đo vị trí.
 * 2 nhóm: khung demo trang component (DmxPreviewFrame) · thẻ trang tổng quan (DsCatalog) — số khác nhau nên tách.
 */
type Slot = { el: HTMLElement; live: boolean; setLive: (on: boolean) => void };

/** Khoảng cách dọc tới vùng nhìn: 0 = đang thấy · Infinity = đang ẩn (tab khác) */
function distance(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return Infinity;
  return Math.max(0, r.top - window.innerHeight, -r.bottom);
}

/** `preload` = nạp trước khi còn cách vùng nhìn chừng này (px màn hình) · `settle` = chờ ngừng cuộn chừng này (ms) mới đổi, 0 = đổi ngay khung hình sau */
export function createLiveSlots({ max, preload, settle = 0 }: { max: number; preload: number; settle?: number }) {
  const slots = new Set<Slot>();
  let raf = 0;
  let timer = 0;

  const refresh = () => {
    raf = 0;
    const near = [...slots]
      .map((s) => ({ s, d: distance(s.el) }))
      .filter(({ s, d }) => d < Infinity && (s.live || d < preload))
      .sort((a, b) => a.d - b.d);
    const keep = new Set(near.filter(({ d }, i) => d === 0 || i < max).map(({ s }) => s));
    for (const s of slots) {
      if (s.live === keep.has(s)) continue;
      s.live = !s.live;
      s.setLive(s.live);
    }
  };
  const schedule = () => {
    raf ||= requestAnimationFrame(refresh);
  };
  const onScroll = () => {
    if (!settle) return schedule();
    window.clearTimeout(timer);
    timer = window.setTimeout(schedule, settle);
  };

  return function addSlot(el: HTMLElement, setLive: (on: boolean) => void) {
    const slot: Slot = { el, live: false, setLive };
    if (!slots.size) {
      window.addEventListener('scroll', onScroll, { capture: true, passive: true });
      window.addEventListener('resize', schedule);
    }
    slots.add(slot);
    // Khung khác đổi cao / tab ẩn hiện → vị trí đổi mà không có scroll
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    schedule();
    return () => {
      ro.disconnect();
      slots.delete(slot);
      if (slots.size) return schedule();
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', schedule);
    };
  };
}
