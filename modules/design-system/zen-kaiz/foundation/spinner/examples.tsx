'use client';

import { useState } from 'react';
import { Spinner } from '@zen/foundation/spinner/Spinner';
import { Button } from '@zen/foundation/button/Button';
import { IconRefreshCw01Line } from '@zen/foundation/icon/icons';

export function Demo() {
  const [loading, setLoading] = useState(false);
  const reload = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-id="spinner-demo">
      <div className="flex items-center justify-between">
        <span className="text-zen-body_md font-zen-medium zen-object-primary">Tài liệu dự án</span>
        <Button size="sm" level="tertiary" leadingIcon={IconRefreshCw01Line} onClick={reload} loading={loading} dataId="spinner-demo-reload">
          Tải lại
        </Button>
      </div>
      <div className="rounded-zen-3xl border zen-border-neutral_pale p-4" data-id="spinner-demo-panel">
        {loading ? (
          <Spinner layout="region" label="Đang tải tài liệu…" />
        ) : (
          <ul className="flex min-h-32 flex-col gap-2 text-zen-body_md zen-object-secondary">
            <li>PRD — Bộ lọc tìm kiếm v3</li>
            <li>Biên bản họp 12/12</li>
            <li>Ghi chú research Mobbin</li>
          </ul>
        )}
      </div>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-col gap-4" data-id="spinner-sizes">
      {(['neutral', 'accent'] as const).map((tone) => (
        <div key={tone} className="flex items-center gap-6">
          <span className="w-20 text-zen-body_sm zen-object-tertiary">{tone}</span>
          {(['xs', 'sm', 'md', 'lg'] as const).map((s) => (
            <Spinner key={s} size={s} tone={tone} />
          ))}
        </div>
      ))}
      <div className="flex items-center gap-6 rounded-zen-2xl zen-bg-brand-primary p-3">
        <span className="w-20 text-zen-body_sm zen-object-oncolor">on-colors</span>
        {(['xs', 'sm', 'md', 'lg'] as const).map((s) => (
          <Spinner key={s} size={s} tone="on-colors" />
        ))}
      </div>
    </div>
  );
}

export function Layouts() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2" data-id="spinner-layouts">
      <p className="text-zen-body_md zen-object-secondary">
        Đang đồng bộ <Spinner size="xs" label="2/5 file" /> với Google Drive
      </p>
      <div className="rounded-zen-3xl border zen-border-neutral_pale">
        <Spinner layout="region" label="Đang tải bảng…" />
      </div>
    </div>
  );
}
