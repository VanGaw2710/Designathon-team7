'use client';

import { useState } from 'react';
import { CommentMarker } from '@zen/recipes/ui/comment-marker/CommentMarker';

const PINS = [
  { id: 1, x: '18%', y: '30%', status: 'open' as const, author: { name: 'Mai Trần', src: '/zen/avatars/4.webp' }, unread: true },
  { id: 2, x: '62%', y: '22%', status: 'open' as const, author: { name: 'Huy Lê' } },
  { id: 3, x: '45%', y: '70%', status: 'resolved' as const, author: { name: 'Mai Trần' } },
  { id: 4, x: '82%', y: '78%', status: 'open' as const, count: 3 },
];

/** Pin trên ảnh màn hình: bấm chọn (active) · mũi pin chỉ đúng điểm x/y */
export function Demo() {
  const [active, setActive] = useState<number | null>(1);
  return (
    <div className="relative aspect-video w-[30rem] overflow-hidden rounded-zen-md border zen-border-neutral_pale zen-bg-neutral_flat" data-id="comment-marker-demo">
      <img src="/zen/images/3.webp" alt="Màn Giỏ hàng" className="size-full object-cover opacity-60" draggable={false} />
      {PINS.map((p) => (
        <CommentMarker
          key={p.id}
          index={p.id}
          author={p.author}
          status={p.status}
          count={p.count}
          unread={p.unread}
          x={p.x}
          y={p.y}
          active={active === p.id}
          onClick={() => setActive(active === p.id ? null : p.id)}
          dataId={`comment-marker-demo-${p.id}`}
        />
      ))}
    </div>
  );
}

/** Ma trận: open · resolved · draft × số / avatar × active · cụm · chưa đọc */
export function States() {
  return (
    <div className="grid grid-cols-[auto_repeat(4,3rem)] items-end gap-x-4 gap-y-5 text-zen-body_sm zen-object-tertiary" data-id="comment-marker-states">
      <span />
      <span>số</span>
      <span>avatar</span>
      <span>active</span>
      <span>cụm / mới</span>
      {(['open', 'resolved', 'draft'] as const).map((s) => (
        <span key={s} className="contents">
          <code className="font-mono">{s}</code>
          <CommentMarker index={7} status={s} />
          <CommentMarker author={{ name: 'Mai Trần', src: '/zen/avatars/4.webp' }} status={s} />
          <CommentMarker index={7} status={s} active />
          {s === 'draft' ? <span /> : <CommentMarker index={7} status={s} count={s === 'open' ? 4 : undefined} unread={s === 'resolved'} />}
        </span>
      ))}
    </div>
  );
}
