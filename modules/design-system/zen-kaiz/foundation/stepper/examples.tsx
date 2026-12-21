'use client';

import { useState } from 'react';
import { Stepper, StepIndicator } from '@zen/foundation/stepper/Stepper';
import { Button } from '@zen/foundation/button/Button';

const CHECKOUT = [
  { title: 'Giỏ hàng', caption: '2 sản phẩm' },
  { title: 'Giao hàng', caption: 'Địa chỉ & thời gian' },
  { title: 'Thanh toán', caption: 'Chọn phương thức' },
  { title: 'Hoàn tất' },
];

export function Demo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <Stepper steps={CHECKOUT} current={step} />
      <div className="flex gap-3">
        <Button level="tertiary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Quay lại</Button>
        <Button disabled={step === CHECKOUT.length - 1} onClick={() => setStep((s) => s + 1)}>Tiếp tục</Button>
      </div>
    </div>
  );
}

export function Horizontal() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-10">
      <Stepper steps={CHECKOUT} current={2} indicator="icon" />
      <Stepper steps={CHECKOUT} current={2} indicator="text" />
      <Stepper steps={CHECKOUT.map((s, i) => (i === 2 ? { ...s, caption: 'Thẻ bị từ chối' } : s))} current={2} errorIndex={2} />
    </div>
  );
}

export function Vertical() {
  return (
    <div className="w-full max-w-sm">
      <Stepper
        orientation="vertical"
        current={1}
        steps={[
          { title: 'Thông tin cá nhân', caption: 'Đã xong' },
          { title: 'Hồ sơ công việc', caption: 'Đang điền', content: <Button size="sm" level="tertiary">Tải lên CV</Button> },
          { title: 'Xác nhận', caption: 'Chưa bắt đầu' },
        ]}
      />
    </div>
  );
}

export function Items() {
  return (
    <div className="grid grid-cols-4 items-center gap-x-10 gap-y-6 text-center">
      {(['default', 'focused', 'passed', 'error'] as const).map((s) => (
        <span key={s} className="text-zen-body_sm zen-object-tertiary">{s}</span>
      ))}
      {(['default', 'focused', 'passed', 'error'] as const).map((s) => (
        <span key={`t-${s}`} className="flex justify-center"><StepIndicator state={s} index={0} indicator="text" /></span>
      ))}
      {(['default', 'focused', 'passed', 'error'] as const).map((s) => (
        <span key={`i-${s}`} className="flex justify-center"><StepIndicator state={s} index={1} indicator="icon" /></span>
      ))}
    </div>
  );
}
