'use client';

/**
 * DỰNG — chấm shimmer cuối mục side panel khi link vừa bấm còn đang tải (2026-11-24 user: bấm Tổng quan không thấy phản hồi).
 * PHẢI nằm trong `<Link>` của next/link (useLinkStatus đọc trạng thái của Link cha gần nhất).
 */
import { useLinkStatus } from 'next/link';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';

export function LinkPending({ dataId }: { dataId?: string }) {
  const { pending } = useLinkStatus();
  return pending ? <Skeleton dataId={dataId} shape="round" size="2xs" className="ml-auto self-center" /> : null;
}
