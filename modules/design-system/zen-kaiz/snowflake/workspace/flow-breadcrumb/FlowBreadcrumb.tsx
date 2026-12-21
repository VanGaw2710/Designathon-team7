'use client';

/**
 * DỰNG — pill trên-trái vùng canvas Flow viewer (v3, 2026-11-29, D13 — mẫu của thầy; thay tiêu đề 2 dòng bám khung):
 * ZEN Breadcrumbs `Nhóm › Flow › n. Màn` (trang Tổng quan: `… › Tổng quan`), đoạn cuối đậm. Đoạn Flow bấm → /flow/{flow} khi có Tổng quan.
 * Prototype URL ngoài → badge "Chỉ xem". Breadcrumbs ZEN render <a> thường → chặn ở pha capture rồi router.push (không tải lại trang,
 * giữ side panel + cột phải); Cmd / Ctrl + bấm vẫn mở tab mới. Nhóm không có trang riêng → bấm không đi đâu.
 */
import type { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Breadcrumbs, type BreadcrumbItem } from '@zen/foundation/breadcrumbs/Breadcrumbs';
import { cn } from '@zen/lib/cn';

export type FlowBreadcrumbProps = {
  group: string;
  flowTitle: string;
  /** /flow/{flow} — chỉ khi luồng có trang Tổng quan và đang KHÔNG ở trang đó */
  flowHref?: string;
  /** Đoạn cuối: "2. Xác nhận đơn hàng" · "Tổng quan" */
  current: string;
  /** Prototype URL ngoài → badge "Chỉ xem" */
  readOnly?: boolean;
  dataId?: string;
};

export function FlowBreadcrumb({ group, flowTitle, flowHref, current, readOnly, dataId = 'flow-breadcrumb' }: FlowBreadcrumbProps) {
  const router = useRouter();
  const cut = (text: string, max: string) => (
    <span title={text} className={cn('truncate', max)}>
      {text}
    </span>
  );
  const items: BreadcrumbItem[] = [
    ...(group ? [{ label: cut(group, 'max-w-24') }] : []),
    { label: cut(flowTitle, 'max-w-32'), href: flowHref },
    { label: cut(current, 'max-w-72') },
  ];
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as Element).closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (href && href !== '#') router.push(href);
  };
  return (
    <div
      data-id={dataId}
      onClickCapture={onClickCapture}
      className="flex min-w-0 max-w-full items-center gap-1 overflow-hidden rounded-zen-pill border zen-bg-layer-3 py-0.5 pl-1 pr-2 shadow-zen-container"
    >
      {/* 1 dòng, hẹp thì Nhóm / Flow co lại cắt "…" , đoạn màn hiện đủ (ol của ZEN là flex-wrap, li không co: chỉnh bố cục từ ngoài) */}
      <Breadcrumbs dataId={`${dataId}-trail`} items={items} homeIcon={false} className="[&_li]:min-w-0 [&_li>*]:min-w-0 [&_li:last-child]:shrink-0 [&_li[aria-hidden]]:shrink-0 [&_ol]:flex-nowrap" />
      {readOnly && (
        <Badge dataId={`${dataId}-readonly`} size="sm" tone="orange">
          Chỉ xem
        </Badge>
      )}
    </div>
  );
}
