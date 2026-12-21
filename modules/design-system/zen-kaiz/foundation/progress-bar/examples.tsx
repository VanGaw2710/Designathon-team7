'use client';

import { useEffect, useState } from 'react';
import { ProgressBar } from '@zen/foundation/progress-bar/ProgressBar';
import { Button } from '@zen/foundation/button/Button';

export function Demo() {
  const [v, setV] = useState(0);
  const [run, setRun] = useState(false);
  // Giả lập tải liên tục 0 → 100% trong ~3 giây (DỰNG). ProgressBar tự tween nên con số chạy 1 mạch.
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(100, ((now - t0) / 3000) * 100);
      setV(next);
      if (next < 100) raf = requestAnimationFrame(tick);
      else setRun(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <p className="text-zen-body_md font-zen-medium">Đang tải ảnh sản phẩm…</p>
      <ProgressBar value={v} theme="status" aria-label="Tải ảnh" />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => { setV(0); setRun(true); }}>Bắt đầu</Button>
        <Button size="sm" level="tertiary" onClick={() => { setRun(false); setV(0); }}>Đặt lại</Button>
      </div>
    </div>
  );
}

export function Status() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ProgressBar theme="status" value={0} label="None" />
      <ProgressBar theme="status" value={20} label="Low" />
      <ProgressBar theme="status" value={40} label="Medium" />
      <ProgressBar theme="status" value={80} label="Good" />
      <ProgressBar theme="status" value={100} label="Done" />
    </div>
  );
}

export function Themes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ProgressBar theme="accent" value={60} />
      <ProgressBar theme="neutral" value={60} />
      <ProgressBar theme="accent" indeterminate aria-label="Đang xử lý" />
    </div>
  );
}
