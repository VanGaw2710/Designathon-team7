'use client';

import { useState } from 'react';
import { Skeleton, SkeletonHeading, SkeletonText } from '@zen/foundation/skeleton/Skeleton';
import { Button } from '@zen/foundation/button/Button';

export function Demo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="w-full rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-2 p-4" aria-busy={loading}>
        {loading ? (
          <div className="flex gap-3">
            <Skeleton shape="round" size="lg" />
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <SkeletonHeading size="sm" />
              <SkeletonText lines={3} />
            </div>
          </div>
        ) : (
          <div className="flex animate-zen-fade-in gap-3">
            <img src="/zen/avatars/9.webp" alt="" className="size-12 rounded-zen-pill object-cover" />
            <div>
              <p className="font-zen-semibold">Trần Minh Khoa</p>
              <p className="text-zen-body_sm zen-object-secondary">Máy dùng rất mượt, giao nhanh trong 2 giờ, nhân viên lắp đặt nhiệt tình.</p>
            </div>
          </div>
        )}
      </div>
      <Button size="sm" level="tertiary" onClick={() => setLoading((l) => !l)}>{loading ? 'Hiện nội dung' : 'Tải lại'}</Button>
    </div>
  );
}

export function Shapes() {
  return (
    <div className="flex flex-col gap-4">
      {(['rectangle', 'pill', 'round', 'square'] as const).map((sh) => (
        <div key={sh} className="flex items-end gap-3">
          <span className="w-20 text-zen-body_sm zen-object-tertiary">{sh}</span>
          {(['lg', 'md', 'sm', 'xs', '2xs'] as const).map((s) => <Skeleton key={s} shape={sh} size={s} />)}
        </div>
      ))}
    </div>
  );
}

export function Text() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <SkeletonHeading size="lg" />
        <SkeletonHeading size="md" />
        <SkeletonHeading size="sm" />
      </div>
      <div className="flex flex-col gap-4">
        <SkeletonText lines={1} />
        <SkeletonText lines={2} />
        <SkeletonText lines={5} />
      </div>
    </div>
  );
}
