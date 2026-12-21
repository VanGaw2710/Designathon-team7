'use client';

/**
 * DỰNG — scrollbar overlay cho toàn workspace (2026-11-22). Scrollbar gốc bị tắt ở globals.css (không chiếm bề rộng),
 * component này vẽ thanh nổi .ws-scroll-thumb đè lên mép phần tử đang cuộn, ẩn sau 800ms đứng yên.
 * Nghe scroll (capture, mọi phần tử) · bỏ qua phần tử `no-scrollbar` (dải tab, chip cuộn ngang).
 * Thanh chỉ để nhìn (pointer-events: none) — cuộn bằng chuột / trackpad / bàn phím như thường.
 */
import { useEffect } from 'react';

const HIDE_AFTER = 800;
const MIN_THUMB = 24;

type Thumbs = { y: HTMLDivElement; x: HTMLDivElement; timer: number };

function makeThumb(axis: 'x' | 'y') {
  const el = document.createElement('div');
  el.className = 'ws-scroll-thumb';
  el.dataset.axis = axis;
  el.dataset.hidden = '';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  return el;
}

/** Đặt vị trí + độ dài thanh theo 1 trục; ẩn nếu trục đó không cuộn được */
function place(thumb: HTMLDivElement, rect: DOMRect, size: number, view: number, pos: number, axis: 'x' | 'y') {
  if (size <= view + 1) {
    thumb.dataset.hidden = '';
    return;
  }
  const len = Math.max(MIN_THUMB, (view * view) / size);
  const offset = (pos / (size - view)) * (view - len);
  if (axis === 'y') {
    thumb.style.left = `${rect.right}px`;
    thumb.style.top = `${rect.top + offset}px`;
    thumb.style.height = `${len}px`;
  } else {
    thumb.style.top = `${rect.bottom}px`;
    thumb.style.left = `${rect.left + offset}px`;
    thumb.style.width = `${len}px`;
  }
  delete thumb.dataset.hidden;
}

export function ScrollbarReveal() {
  useEffect(() => {
    const map = new Map<Element, Thumbs>();
    const root = document.scrollingElement ?? document.documentElement;

    const onScroll = (e: Event) => {
      const el = e.target instanceof Element ? e.target : root;
      if (el.closest('.no-scrollbar')) return;
      const isRoot = el === root;
      const rect = isRoot ? new DOMRect(0, 0, window.innerWidth, window.innerHeight) : el.getBoundingClientRect();
      // clientWidth/Height = vùng nhìn (không tính viền) — lệch viền 1px không đáng kể với thanh nổi
      let t = map.get(el);
      if (!t) {
        t = { y: makeThumb('y'), x: makeThumb('x'), timer: 0 };
        map.set(el, t);
      }
      place(t.y, rect, el.scrollHeight, el.clientHeight, el.scrollTop, 'y');
      place(t.x, rect, el.scrollWidth, el.clientWidth, el.scrollLeft, 'x');
      window.clearTimeout(t.timer);
      const cur = t;
      cur.timer = window.setTimeout(() => {
        cur.y.dataset.hidden = '';
        cur.x.dataset.hidden = '';
        // phần tử đã rời DOM (đổi trang) → dọn thanh nổi
        if (!el.isConnected) {
          cur.y.remove();
          cur.x.remove();
          map.delete(el);
        }
      }, HIDE_AFTER);
    };

    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      map.forEach((t) => {
        window.clearTimeout(t.timer);
        t.y.remove();
        t.x.remove();
      });
    };
  }, []);
  return null;
}
