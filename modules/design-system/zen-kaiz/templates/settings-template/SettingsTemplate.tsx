'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Header } from '@zen/recipes/structure/header/Header';
import { SidebarNav, type SidebarNavItem } from '@zen/recipes/structure/sidebar-nav/SidebarNav';

export type SettingsTemplateProps = {
  title?: ReactNode;
  /** Các mục cài đặt (Hồ sơ · Giao diện · Thông báo…) */
  sections: SidebarNavItem[];
  value: string;
  onValueChange: (id: string) => void;
  /** Nội dung mục đang chọn — thường Form + FormSection */
  children: ReactNode;
  /** Thanh lưu dính đáy (FormActions) — chỉ hiện khi có thay đổi chưa lưu */
  actions?: ReactNode;
  /** Bề rộng khung (px) dưới mức này thì cột mục thu thành cột icon. Mặc định 720 */
  compactBelow?: number;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * Settings Template — trang cài đặt: Header · cột mục trái (SidebarNav) · nội dung mục (cuộn riêng) · thanh lưu dính đáy.
 * Khung < compactBelow: cột mục thu thành cột icon có tooltip — vẫn 1 chạm tới mọi mục.
 */
export function SettingsTemplate({ title = 'Cài đặt', sections, value, onValueChange, children, actions, compactBelow = 720, className, dataId = 'settings-template' }: SettingsTemplateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < compactBelow));
    ro.observe(el);
    return () => ro.disconnect();
  }, [compactBelow]);
  const current = sections.find((s) => s.id === value);

  return (
    <div ref={ref} data-ds="SettingsTemplate" data-id={dataId} className={cn('flex min-h-0 flex-col zen-bg-layer-1', className)}>
      <Header title={title} dataId={`${dataId}-header`} />
      <div className="flex min-h-0 flex-1">
        <SidebarNav sections={[{ id: 'settings', items: sections }]} value={value} onValueChange={onValueChange} collapsed={compact} label="Mục cài đặt" dataId={`${dataId}-nav`} />
        <div className="flex min-w-0 flex-1 flex-col">
          <main data-id={`${dataId}-main`} className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-6 p-6">
              {current && <h2 data-id={`${dataId}-title`} className="text-zen-heading_4 zen-object-primary">{current.label}</h2>}
              {children}
            </div>
          </main>
          {actions && (
            <div data-id={`${dataId}-actions`} className="shrink-0 border-t zen-border-neutral_pale zen-bg-layer-3 px-6 py-3">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
