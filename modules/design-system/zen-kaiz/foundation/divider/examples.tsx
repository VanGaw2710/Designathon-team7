'use client';

import { Divider } from '@zen/foundation/divider/Divider';
import { Button } from '@zen/foundation/button/Button';

export function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Button block size="lg">Đăng nhập bằng số điện thoại</Button>
      <Divider label="hoặc" />
      <Button block size="lg" level="tertiary">Tiếp tục với Google</Button>
    </div>
  );
}

export function Colors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {(['default', 'medium', 'high'] as const).map((c) => (
        <div key={c} className="flex flex-col gap-2">
          <span className="text-zen-body_sm zen-object-tertiary">Color={c}</span>
          <Divider color={c} />
        </div>
      ))}
    </div>
  );
}

export function Vertical() {
  return (
    <div className="flex h-10 items-center gap-4 text-zen-body_md">
      <span>Tổng quan</span>
      <Divider orientation="vertical" color="medium" />
      <span>Thông số</span>
      <Divider orientation="vertical" color="medium" />
      <span>Đánh giá</span>
    </div>
  );
}
