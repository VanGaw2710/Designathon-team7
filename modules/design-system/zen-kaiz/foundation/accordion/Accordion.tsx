'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronDownLine } from '@zen/foundation/icon/icons';

export type AccordionSize = 'sm' | 'md' | 'lg' | 'xl';
export type AccordionTheme = 'divider' | 'box';
export type AccordionItem = { id: string; title: ReactNode; content: ReactNode; disabled?: boolean };

/* Nguồn: Accordion › Accordion/Text — Medium: pad 16, tiêu đề 20/28 Medium, chevron 20, gap nội dung 8 ·
   Large: tiêu đề 24/32 Semi Bold, gap 12 · XLarge: pad 24 bo 24, tiêu đề 28+/36 Semi Bold, chevron 28, gap 16.
   Box: nền Support/Neutral/Pale bo 16 (XL 24) · Divider: viền dưới Border/Neutral/Subtle */
const SIZE: Record<AccordionSize, { pad: string; box: string; title: string; gap: string; icon: number }> = {
  /* sm — DỰNG (không có trong .fig): tiêu đề 16/24 Medium cho FAQ trong khung mobile 375, theo QC Nhà Nắng 2026-11-10 */
  sm: { pad: 'py-3', box: 'p-4 rounded-zen-lg', title: 'text-zen-body_lg font-zen-medium', gap: 'pt-2', icon: 20 },
  md: { pad: 'py-4', box: 'p-4 rounded-zen-lg', title: 'text-zen-heading_4 font-zen-medium', gap: 'pt-2', icon: 20 },
  lg: { pad: 'py-4', box: 'p-4 rounded-zen-lg', title: 'text-zen-heading_3 font-zen-semibold', gap: 'pt-3', icon: 24 },
  xl: { pad: 'py-6', box: 'p-6 rounded-zen-2xl', title: 'text-zen-heading_2 font-zen-semibold', gap: 'pt-4', icon: 28 },
};

export type AccordionProps = {
  items: AccordionItem[];
  size?: AccordionSize;
  /** Kiểu khung: divider = đường kẻ giữa các mục · box = mỗi mục 1 hộp */
  appearance?: AccordionTheme;
  /** @deprecated Dùng `appearance` — sẽ gỡ ở bản sau */
  theme?: AccordionTheme;
  /** single: mở 1 mục / lần · multiple: mở nhiều */
  type?: 'single' | 'multiple';
  defaultOpen?: string[];
  className?: string;
  dataId?: string;
};

/**
 * Accordion — mở/đóng từng phần nội dung. Animation: chiều cao bằng grid-template-rows 0fr → 1fr (450ms ease-zen-smooth),
 * nội dung fade + trượt 4px, chevron xoay 180° (ease-zen-smooth). Nội dung luôn nằm trong DOM (SEO + tìm kiếm trang).
 */
export function Accordion({ items, size = 'md', appearance = 'divider', theme: legacyTheme, type = 'single', defaultOpen = [], className, dataId }: AccordionProps) {
  const theme = legacyTheme ?? appearance;
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const uid = useId();
  const s = SIZE[size];
  const toggle = (id: string) =>
    setOpen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : type === 'single' ? [id] : [...prev, id]));

  return (
    <div data-ds="Accordion" data-id={dataId} className={cn('flex w-full flex-col', theme === 'box' && 'gap-3', className)}>
      {items.map((it) => {
        const isOpen = open.includes(it.id);
        const panelId = `${uid}-${it.id}`;
        return (
          <div
            key={it.id}
            data-id={dataId ? `${dataId}-${it.id}` : undefined}
            className={cn(
              'transition-colors duration-(--transition-duration-zen-base)',
              theme === 'box' ? cn('zen-bg-support-neutral_pale', s.box, !isOpen && 'hover:zen-bg-neutral_pale_hover') : cn('border-b zen-border-neutral_subtle', s.pad),
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              disabled={it.disabled}
              onClick={() => toggle(it.id)}
              className="group/acc flex w-full items-start gap-4 text-left disabled:zen-object-disabled"
            >
              <span className={cn('flex-1 zen-object-primary', s.title)}>{it.title}</span>
              <span className="flex h-[1lh] items-center">
                <Icon
                  glyph={IconChevronDownLine}
                  size={s.icon}
                  className={cn('zen-object-secondary transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/acc:zen-object-primary', isOpen && 'rotate-180')}
                />
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-hidden={!isOpen}
              className={cn('grid transition-[grid-template-rows] duration-(--transition-duration-zen-slow) ease-zen-smooth', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    'text-zen-body_md zen-object-secondary transition-[opacity,transform] duration-(--transition-duration-zen-slow) ease-zen-smooth',
                    s.gap,
                    isOpen ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0',
                  )}
                >
                  {it.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
