'use client';

import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Button } from '@zen/foundation/button/Button';
import { IconHeartLine, IconShare01Line, IconTrashLine } from '@zen/foundation/icon/icons';

export function Demo() {
  return (
    <div className="flex items-center gap-3">
      <Tooltip content="Yêu thích">
        <IconButton icon={IconHeartLine} label="Yêu thích" />
      </Tooltip>
      <Tooltip content="Chia sẻ" color="accent">
        <IconButton icon={IconShare01Line} label="Chia sẻ" />
      </Tooltip>
      <Tooltip content="Xoá khỏi giỏ" side="bottom" color="black">
        <IconButton icon={IconTrashLine} label="Xoá" level="danger-subtle" />
      </Tooltip>
      <Tooltip content="Trả góp 0% qua thẻ tín dụng" side="right" color="white">
        <Button level="tertiary" size="sm">Trả góp 0%</Button>
      </Tooltip>
    </div>
  );
}

export function Colors() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-14 pt-10">
      <Tooltip open content="Default"><span className="text-zen-body_sm zen-object-tertiary">default</span></Tooltip>
      <Tooltip open color="accent" content="Accent"><span className="text-zen-body_sm zen-object-tertiary">accent</span></Tooltip>
      <Tooltip open color="white" content="White Overlay"><span className="text-zen-body_sm zen-object-tertiary">white</span></Tooltip>
      <Tooltip open color="black" content="Black Overlay"><span className="text-zen-body_sm zen-object-tertiary">black</span></Tooltip>
    </div>
  );
}

export function Sides() {
  return (
    <div className="grid grid-cols-2 gap-x-24 gap-y-16 py-10 sm:grid-cols-4">
      <Tooltip open side="top" content="Top"><span className="rounded-zen-sm border zen-border-neutral_subtle px-3 py-1 text-zen-body_sm">top</span></Tooltip>
      <Tooltip open side="bottom" content="Bottom"><span className="rounded-zen-sm border zen-border-neutral_subtle px-3 py-1 text-zen-body_sm">bottom</span></Tooltip>
      <Tooltip open side="left" size="sm" content="Small"><span className="rounded-zen-sm border zen-border-neutral_subtle px-3 py-1 text-zen-body_sm">left · sm</span></Tooltip>
      <Tooltip open side="right" size="sm" content="Small"><span className="rounded-zen-sm border zen-border-neutral_subtle px-3 py-1 text-zen-body_sm">right · sm</span></Tooltip>
    </div>
  );
}

/** Demo nhỏ ở trang tổng quan component (plan-zen Z8) — tooltip mở sẵn */
export function Thumb() {
  return (
    <div className="flex items-center gap-10 py-10">
      <Tooltip open content="Yêu thích"><IconButton icon={IconHeartLine} label="Yêu thích" level="tertiary" /></Tooltip>
      <Tooltip open color="accent" side="bottom" content="Chia sẻ"><IconButton icon={IconShare01Line} label="Chia sẻ" level="tertiary" /></Tooltip>
    </div>
  );
}
