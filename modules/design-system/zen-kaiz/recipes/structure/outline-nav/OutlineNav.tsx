'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronDownLine } from '@zen/foundation/icon/icons';

export type OutlineItem = {
  /** id của tiêu đề trong trang (Heading id / Section id) */
  id: string;
  title: string;
  /** 2 = mục chính · 3 = mục con (thụt vào) */
  level?: 2 | 3;
};

export type OutlineNavProps = {
  items: OutlineItem[];
  /** Tiêu đề khối */
  title?: string;
  /** Khoảng trừ phía trên khi xét mục đang đọc (chiều cao header dính) — đơn vị px vì IntersectionObserver đọc rootMargin */
  offsetTop?: number;
  /** Khung cuộn chứa các tiêu đề — mặc định cửa sổ trình duyệt */
  scrollRoot?: () => HTMLElement | null;
  /** list = danh sách luôn hiện (cột phải trang docs) · collapsible = nút gập hiện mục đang đọc (đầu trang khi màn hẹp / panel) */
  variant?: 'list' | 'collapsible';
  className?: string;
  dataId?: string;
};

/**
 * OutlineNav — mục lục "Trong trang này" theo tiêu đề: mục đang đọc sáng + vạch trái trượt theo (scroll-spy),
 * mục con cấp 3 thụt vào, bấm cuộn mượt tới mục. `collapsible` = nút "Trong trang này" gập / mở (trang chọn variant theo bố cục của nó).
 * Đọc tiêu đề có id: Heading (anchor) · Section (id).
 */
export function OutlineNav({ items, title = 'Trong trang này', offsetTop = 80, scrollRoot, variant = 'list', className, dataId = 'outline-nav' }: OutlineNavProps) {
  const [active, setActive] = useState(items[0]?.id);
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState({ top: 0, height: 0 });
  const rootFn = useRef(scrollRoot);
  rootFn.current = scrollRoot;
  /** Đang bấm nhảy tới mục — tạm bỏ qua scroll-spy tới khi cuộn xong để vạch không nhảy qua các mục ở giữa */
  const jumping = useRef<string | null>(null);

  useEffect(() => {
    const root = rootFn.current?.() ?? null;
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const visible = new Set<string>();
    /** Mục đang đọc = tiêu đề đầu tiên (theo thứ tự trang) đang trong vùng xét; không có thì tiêu đề cuối cùng đã cuộn qua mép trên */
    const pick = () => {
      if (jumping.current) return;
      const first = items.find((i) => visible.has(i.id));
      if (first) return setActive(first.id);
      const top = (root?.getBoundingClientRect().top ?? 0) + offsetTop;
      const passed = els.filter((e) => e.getBoundingClientRect().top < top).pop();
      if (passed) setActive(passed.id);
    };
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        pick();
      },
      { root, rootMargin: `-${offsetTop}px 0px -60% 0px` },
    );
    els.forEach((e) => io.observe(e));
    // Hết cuộn (bấm nhảy xong) → mở lại scroll-spy
    const target = root ?? window;
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        jumping.current = null;
        pick();
      }, 120);
    };
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      target.removeEventListener('scroll', onScroll);
      clearTimeout(t);
    };
  }, [items, offsetTop]);

  // Vạch active bám đúng hàng (hàng cao khác nhau khi chữ xuống dòng)
  useEffect(() => {
    const a = listRef.current?.querySelector<HTMLElement>(`[data-outline-id="${CSS.escape(active ?? '')}"]`);
    if (a) setBar({ top: a.offsetTop, height: a.offsetHeight });
  }, [active, open, items]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    jumping.current = id;
    // Mục đã ở sẵn vị trí → không có sự kiện cuộn, tự mở lại scroll-spy
    setTimeout(() => {
      if (jumping.current === id) jumping.current = null;
    }, 1000);
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
    setActive(id);
    setOpen(false);
  };

  const current = items.find((i) => i.id === active);
  const list = (
    <div className="relative pl-3">
      <span className="absolute inset-y-0 left-0 w-px bg-(color:--zen-border-color-neutral_pale)" />
      <span
        aria-hidden
        className="absolute left-0 w-0.5 rounded-zen-pill bg-(color:--zen-object-color-primary) transition-[transform,height] duration-(--transition-duration-zen-base) ease-zen-smooth"
        style={{ transform: `translateY(${bar.top}px)`, height: bar.height }}
      />
      <ul ref={listRef} className="flex flex-col">
        {items.map((i) => (
          <li key={i.id} data-outline-id={i.id}>
            <a
              href={`#${i.id}`}
              onClick={(e) => {
                e.preventDefault();
                jump(i.id);
              }}
              aria-current={i.id === active ? 'location' : undefined}
              className={cn(
                'block py-1 text-zen-body_sm transition-colors duration-(--transition-duration-zen-fast)',
                i.level === 3 && 'pl-3',
                i.id === active ? 'font-zen-medium zen-object-primary' : 'zen-object-tertiary hover:zen-object-primary',
              )}
              data-id={`${dataId}-link-${i.id}`}
            >
              {i.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <nav aria-label={title} data-ds="OutlineNav" data-id={dataId} className={cn('w-full min-w-0', className)}>
      {variant === 'list' ? (
        <div className="flex flex-col gap-2">
          <p className="text-zen-body_sm font-zen-semibold zen-object-primary">{title}</p>
          {list}
        </div>
      ) : (
        <div className="flex flex-col rounded-zen-md border zen-border-neutral_pale">
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="pressable flex items-center gap-2 px-3 py-2 text-left" data-id={`${dataId}-toggle`}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-zen-caption zen-object-tertiary">{title}</span>
              <span className="truncate text-zen-body_sm font-zen-medium zen-object-primary">{current?.title}</span>
            </span>
            <Icon glyph={IconChevronDownLine} size={16} className={cn('shrink-0 zen-object-tertiary transition-transform duration-(--transition-duration-zen-fast)', open && 'rotate-180')} />
          </button>
          {open && <div className="animate-zen-slide-down border-t zen-border-neutral_pale px-3 py-2 [animation-duration:var(--transition-duration-zen-base)]">{list}</div>}
        </div>
      )}
    </nav>
  );
}
