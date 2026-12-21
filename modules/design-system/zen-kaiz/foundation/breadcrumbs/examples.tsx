'use client';

import { Breadcrumbs } from '@zen/foundation/breadcrumbs/Breadcrumbs';

const PATH = [
  { label: 'Trang chủ', href: '#' },
  { label: 'Điện máy', href: '#' },
  { label: 'Tivi', href: '#' },
  { label: 'Samsung', href: '#' },
  { label: 'Smart Tivi QLED 4K 55 inch' },
];

export function Demo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Breadcrumbs items={PATH} maxItems={3} />
    </div>
  );
}

export function Emphasis() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Breadcrumbs items={PATH.slice(0, 3)} emphasis="medium" />
      <Breadcrumbs items={PATH.slice(0, 3)} emphasis="default" />
      <Breadcrumbs items={PATH.slice(0, 3)} homeIcon={false} />
    </div>
  );
}
