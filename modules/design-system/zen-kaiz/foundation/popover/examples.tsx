'use client';

import { useState } from 'react';
import { Popover, type PopoverAlign, type PopoverSide } from '@zen/foundation/popover/Popover';
import { Button } from '@zen/foundation/button/Button';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { IconFilterFunnelLine } from '@zen/foundation/icon/icons';

const STATUS = ['Mới', 'Đang làm', 'Xong'];

export function Demo() {
  const [applied, setApplied] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3" data-id="popover-demo">
      <Popover
        title="Lọc theo trạng thái"
        align="start"
        onOpenChange={(o) => o && setDraft(applied)}
        trigger={<Button level="tertiary" leadingIcon={IconFilterFunnelLine} dataId="popover-demo-trigger">Lọc{applied.length ? ` (${applied.length})` : ''}</Button>}
        dataId="popover-demo"
      >
        {(close) => (
          <div className="flex w-56 flex-col gap-3">
            {STATUS.map((s) => (
              <Checkbox key={s} label={s} checked={draft.includes(s)} onChange={() => setDraft((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]))} />
            ))}
            <div className="flex justify-end gap-2">
              <Button size="sm" level="flat" onClick={() => setDraft([])}>Xoá</Button>
              <Button size="sm" onClick={() => { setApplied(draft); close(); }} dataId="popover-demo-apply">Áp dụng</Button>
            </div>
          </div>
        )}
      </Popover>
      <p className="text-zen-body_sm zen-object-tertiary" data-id="popover-demo-result">
        Đang lọc: {applied.length ? applied.join(', ') : 'tất cả'}
      </p>
    </div>
  );
}

export function Placement() {
  const sides: PopoverSide[] = ['top', 'bottom', 'left', 'right'];
  const aligns: PopoverAlign[] = ['start', 'center', 'end'];
  return (
    <div className="grid w-full max-w-2xl grid-cols-3 gap-3 py-16" data-id="popover-placement">
      {sides.flatMap((side) =>
        aligns.map((align) => (
          <Popover key={`${side}-${align}`} side={side} align={align} trigger={<Button size="sm" level="tertiary">{side} · {align}</Button>}>
            <span className="text-zen-body_sm">side={side} align={align}</span>
          </Popover>
        )),
      )}
    </div>
  );
}

export function HoverCard() {
  return (
    <p className="text-zen-body_md zen-object-secondary" data-id="popover-hover">
      Người duyệt:{' '}
      <Popover
        mode="hover"
        side="top"
        trigger={<button type="button" className="font-zen-medium zen-object-brand-primary underline decoration-current/40">Mai Trần</button>}
        dataId="popover-hover"
      >
        <div className="flex items-center gap-3">
          <Avatar src="/zen/avatars/4.webp" name="Mai Trần" />
          <div className="flex flex-col">
            <span className="font-zen-semibold">Mai Trần</span>
            <span className="text-zen-body_sm zen-object-tertiary">PO · nhóm Tìm kiếm</span>
          </div>
        </div>
      </Popover>
    </p>
  );
}

export function Edge() {
  return (
    <div className="flex h-64 w-full max-w-md items-end justify-center rounded-zen-3xl zen-bg-layer-1 p-4" data-id="popover-edge">
      <Popover side="bottom" title="Tự lật lên trên" trigger={<Button size="sm" level="tertiary">Mở (side=bottom)</Button>}>
        <span className="text-zen-body_sm zen-object-tertiary">Không đủ chỗ phía dưới khung nhìn → panel lật lên trên.</span>
      </Popover>
    </div>
  );
}
