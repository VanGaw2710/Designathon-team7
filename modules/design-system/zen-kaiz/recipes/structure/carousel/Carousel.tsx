'use client';

import { Children, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconChevronLeft01Line, IconChevronRight01Line } from '@zen/foundation/icon/icons';

export type CarouselProps = {
  /** Mỗi con = 1 slide */
  children: ReactNode;
  /** Tên vùng cho trình đọc màn hình — vd "Ảnh màn hình luồng Thanh toán" */
  label: string;
  /** Bề rộng 1 slide: full = 1 slide / khung · hoặc token độ dài ("16rem") để thấy nhiều slide + mép slide sau */
  slideWidth?: 'full' | string;
  /** Khoảng cách giữa slide — thang Stack */
  gap?: 'sm' | 'md' | 'lg';
  /** Chấm vị trí dưới khung (mặc định có khi full) */
  showDots?: boolean;
  /** Nút trước / sau: overlay = nổi trên 2 mép · header = góc trên phải cạnh tiêu đề · none */
  controls?: 'overlay' | 'header' | 'none';
  /** Tiêu đề (khi controls="header") */
  title?: ReactNode;
  /** Slide đang hiện thay đổi (cuộn / bấm / phím) */
  onIndexChange?: (index: number) => void;
  className?: string;
  dataId?: string;
};

const GAP = { sm: 'gap-2', md: 'gap-4', lg: 'gap-6' };

/**
 * Carousel — dãy slide cuộn ngang bằng scroll-snap của trình duyệt (vuốt / trackpad / bánh xe ngang tự có),
 * nút trước / sau tự khoá ở 2 đầu, chấm vị trí bấm được, phím ← → khi focus khung. Không tự chạy (auto-play) — người dùng tự lướt.
 * Xem nhiều ảnh cùng lúc thì dùng Grid; chuyển nội dung theo nhãn → Tabs.
 */
export function Carousel({ children, label, slideWidth = 'full', gap = 'md', showDots, controls = 'overlay', title, onIndexChange, className, dataId = 'carousel' }: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: slides.length <= 1 });
  const full = slideWidth === 'full';
  const dots = showDots ?? full;

  const sync = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const kids = Array.from(t.children) as HTMLElement[];
    const left = t.scrollLeft;
    let best = 0;
    kids.forEach((k, i) => {
      if (Math.abs(k.offsetLeft - t.offsetLeft - left) < Math.abs(kids[best].offsetLeft - t.offsetLeft - left)) best = i;
    });
    setIndex((prev) => {
      if (prev !== best) onIndexChange?.(best);
      return best;
    });
    setEdge({ start: left <= 1, end: left + t.clientWidth >= t.scrollWidth - 1 });
  }, [onIndexChange]);

  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(t);
    return () => ro.disconnect();
  }, [sync, slides.length]);

  const goTo = (i: number) => {
    const t = trackRef.current;
    const k = t?.children[Math.max(0, Math.min(slides.length - 1, i))] as HTMLElement | undefined;
    if (!t || !k) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollTo({ left: k.offsetLeft - t.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  };
  /** Trước / sau: full = 1 slide · nhiều slide = 1 khung nhìn */
  const page = (dir: 1 | -1) => {
    const t = trackRef.current;
    if (!t) return;
    if (full) return goTo(index + dir);
    t.scrollBy({ left: dir * t.clientWidth * 0.9, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') page(1);
    else if (e.key === 'ArrowLeft') page(-1);
    else if (e.key === 'Home') goTo(0);
    else if (e.key === 'End') goTo(slides.length - 1);
    else return;
    e.preventDefault();
  };

  const prevBtn = (
    <IconButton icon={IconChevronLeft01Line} label="Slide trước" level={controls === 'overlay' ? 'secondary' : 'tertiary'} size="sm" disabled={edge.start} onClick={() => page(-1)} dataId={`${dataId}-prev`} />
  );
  const nextBtn = (
    <IconButton icon={IconChevronRight01Line} label="Slide sau" level={controls === 'overlay' ? 'secondary' : 'tertiary'} size="sm" disabled={edge.end} onClick={() => page(1)} dataId={`${dataId}-next`} />
  );

  return (
    <section aria-roledescription="carousel" aria-label={label} data-ds="Carousel" data-id={dataId} className={cn('flex w-full min-w-0 flex-col gap-3', className)}>
      {controls === 'header' && (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 text-zen-body_lg font-zen-semibold zen-object-primary">{title}</div>
          <div className="flex shrink-0 gap-1">
            {prevBtn}
            {nextBtn}
          </div>
        </div>
      )}
      <div className="group/carousel relative">
        <div
          ref={trackRef}
          tabIndex={0}
          onScroll={sync}
          onKeyDown={onKey}
          className={cn('no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-zen-md', GAP[gap])}
          data-id={`${dataId}-track`}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${slides.length}`}
              className={cn('shrink-0 snap-start', full && 'w-full')}
              style={full ? undefined : { width: `min(${slideWidth}, 85%)` }}
              data-id={`${dataId}-slide-${i}`}
            >
              {s}
            </div>
          ))}
        </div>
        {controls === 'overlay' && slides.length > 1 && (
          <>
            <span className={cn('absolute top-1/2 left-2 -translate-y-1/2 transition-opacity duration-(--transition-duration-zen-fast)', edge.start ? 'pointer-events-none opacity-0' : 'opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100')}>
              {prevBtn}
            </span>
            <span className={cn('absolute top-1/2 right-2 -translate-y-1/2 transition-opacity duration-(--transition-duration-zen-fast)', edge.end ? 'pointer-events-none opacity-0' : 'opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100')}>
              {nextBtn}
            </span>
          </>
        )}
      </div>
      {dots && slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5" data-id={`${dataId}-dots`}>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Tới slide ${i + 1}`}
              aria-current={i === index || undefined}
              onClick={() => goTo(i)}
              className={cn(
                'h-1.5 rounded-zen-pill transition-[width,background-color] duration-(--transition-duration-zen-base) ease-zen-smooth',
                i === index ? 'w-5 bg-(color:--zen-object-color-primary)' : 'w-1.5 zen-bg-neutral_subtle hover:bg-(color:--zen-object-color-tertiary)',
              )}
            />
          ))}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        Slide {index + 1} / {slides.length}
      </p>
    </section>
  );
}
