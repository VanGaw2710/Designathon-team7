'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import {
  IconArrowRightLine,
  IconCheckLine,
  IconHeartLine,
  IconPlusLine,
  IconShoppingCartLine,
  IconTrashLine,
  IconDotsHorizontalLine,
  IconShare01Line,
} from '@zen/foundation/icon/icons';

export function Demo() {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const add = () => {
    setState('loading');
    setTimeout(() => setState('done'), 1200);
    setTimeout(() => setState('idle'), 3000);
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button
        size="lg"
        loading={state === 'loading'}
        leadingIcon={state === 'done' ? IconCheckLine : IconShoppingCartLine}
        level={state === 'done' ? 'positive' : 'primary'}
        onClick={add}
      >
        {state === 'done' ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}
      </Button>
      <Button size="lg" level="tertiary" trailingIcon={IconArrowRightLine}>
        Xem chi tiết
      </Button>
      <IconButton size="lg" icon={IconHeartLine} label="Yêu thích" level="secondary" />
    </div>
  );
}

export function Levels() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button level="primary">Primary</Button>
      <Button level="accent">Accent</Button>
      <Button level="secondary">Secondary</Button>
      <Button level="tertiary">Tertiary</Button>
      <Button level="danger">Danger</Button>
      <Button level="danger-subtle">Danger Subtle</Button>
      <Button level="positive">Positive</Button>
      <Button level="positive-subtle">Positive Subtle</Button>
      <Button level="flat">Flat</Button>
      <Button level="flat-accent">Flat Accent</Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-3">
      <Button size="xl">XLarge</Button>
      <Button size="lg">Large</Button>
      <Button size="md">Medium</Button>
      <Button size="sm">Small</Button>
      <Button size="xs">XSmall</Button>
    </div>
  );
}

export function States() {
  return (
    <div className="grid grid-cols-2 items-center gap-x-6 gap-y-3 sm:grid-cols-4">
      <span className="text-zen-body_sm zen-object-tertiary">Default</span>
      <span className="text-zen-body_sm zen-object-tertiary">Disabled</span>
      <span className="text-zen-body_sm zen-object-tertiary">Loading</span>
      <span className="text-zen-body_sm zen-object-tertiary">Tertiary disabled</span>
      <Button>Button</Button>
      <Button disabled>Button</Button>
      <Button loading>Đang lưu</Button>
      <Button level="tertiary" disabled>
        Button
      </Button>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button leadingIcon={IconPlusLine}>Tạo mới</Button>
      <Button level="tertiary" trailingIcon={IconArrowRightLine}>
        Tiếp tục
      </Button>
      <Button level="danger-subtle" leadingIcon={IconTrashLine}>
        Xoá
      </Button>
      <Button level="flat" leadingIcon={IconShare01Line} size="sm">
        Chia sẻ
      </Button>
    </div>
  );
}

export function IconOnly() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <IconButton icon={IconPlusLine} label="Thêm" level="primary" size="xl" />
      <IconButton icon={IconPlusLine} label="Thêm" level="accent" size="lg" />
      <IconButton icon={IconHeartLine} label="Yêu thích" level="secondary" />
      <IconButton icon={IconShare01Line} label="Chia sẻ" level="tertiary" />
      <IconButton icon={IconTrashLine} label="Xoá" level="danger-subtle" size="sm" />
      <IconButton icon={IconDotsHorizontalLine} label="Thêm tuỳ chọn" level="flat" size="xs" />
    </div>
  );
}
