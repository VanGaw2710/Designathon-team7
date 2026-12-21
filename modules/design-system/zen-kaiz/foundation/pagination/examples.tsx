'use client';

import { useState } from 'react';
import { Pagination } from '@zen/foundation/pagination/Pagination';

export function Demo() {
  const [p, setP] = useState(1);
  return (
    <div className="flex flex-col items-center gap-3" data-id="listing-pagination">
      <p key={p} className="animate-zen-fade-in text-zen-body_sm zen-object-tertiary">Đang xem trang {p} / 12 · điện thoại</p>
      <Pagination page={p} total={12} onChange={setP} dataId="listing-pagination" />
    </div>
  );
}

export function Themes() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [size, setSize] = useState(10);
  const [d, setD] = useState(3);
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-1"><span className="text-zen-body_sm zen-object-tertiary">Primary</span><Pagination variant="primary" page={a} total={10} onChange={setA} /></div>
      <div className="flex flex-col gap-1"><span className="text-zen-body_sm zen-object-tertiary">Secondary</span><Pagination variant="secondary" page={b} total={6} onChange={setB} /></div>
      <div className="flex flex-col gap-1"><span className="text-zen-body_sm zen-object-tertiary">Inline</span><Pagination variant="inline" page={c} total={Math.ceil(100 / size)} onChange={setC} pageSize={size} totalItems={100} onPageSizeChange={(n) => { setSize(n); setC(1); }} /></div>
      <div className="flex flex-col gap-1"><span className="text-zen-body_sm zen-object-tertiary">Manually</span><Pagination variant="manually" page={d} total={48} onChange={setD} pageSize={20} totalItems={950} /></div>
    </div>
  );
}
