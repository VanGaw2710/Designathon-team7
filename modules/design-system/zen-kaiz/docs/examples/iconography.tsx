'use client';

import { useMemo, useState } from 'react';
import * as icons from '@zen/foundation/icon/icons';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Button } from '@zen/foundation/button/Button';
import { IconCheckLine, IconSearchMdLine } from '@zen/foundation/icon/icons';

const ALL = Object.entries(icons as Record<string, IconGlyph>);

export function Gallery() {
  const [q, setQ] = useState('');
  const [style, setStyle] = useState<'all' | 'line' | 'solid'>('all');
  const [size, setSize] = useState('20');
  const [limit, setLimit] = useState(180);
  const [copied, setCopied] = useState<string | null>(null);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase().replace(/\s+/g, '-');
    return ALL.filter(([, g]) => (style === 'all' || g.name.endsWith(`-${style}`)) && (!k || g.name.includes(k)));
  }, [q, style]);
  const copy = (exp: string) => {
    navigator.clipboard.writeText(`<Icon glyph={${exp}} size={${size}} />`);
    setCopied(exp);
    setTimeout(() => setCopied(null), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-zen-pill zen-bg-neutral_pale px-4 shadow-zen-input transition-shadow duration-(--transition-duration-zen-fast) focus-within:shadow-zen-bottom_01">
          <Icon glyph={IconSearchMdLine} size={18} className="zen-object-tertiary" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(180); }} placeholder={`Tìm trong ${ALL.length} icon (vd: cart, heart, arrow)…`} className="min-w-0 flex-1 bg-transparent outline-none placeholder:zen-object-placeholder" />
        </label>
        <Segmented size="sm" value={style} onChange={(x) => setStyle(x as typeof style)} options={[{ value: 'all', label: 'Tất cả' }, { value: 'line', label: 'Line' }, { value: 'solid', label: 'Solid' }]} />
        <Segmented size="sm" value={size} onChange={setSize} options={['16', '20', '24', '32'].map((s) => ({ value: s, label: s }))} />
      </div>
      <p className="text-zen-body_sm zen-object-tertiary">{list.length} icon · bấm để copy <code className="font-mono">{'<Icon glyph={…} />'}</code></p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {list.slice(0, limit).map(([exp, g]) => (
          <button
            key={exp}
            type="button"
            title={`${g.name} → ${exp}`}
            onClick={() => copy(exp)}
            className="pressable group/ic flex aspect-square flex-col items-center justify-center gap-2 rounded-zen-2xl border zen-border-neutral_pale p-2 hover:zen-border-neutral_subtle hover:zen-bg-neutral_pale"
          >
            <span key={copied === exp ? 'ok' : 'ic'} className="animate-zen-pop">
              <Icon glyph={copied === exp ? IconCheckLine : g} size={Number(size)} className="transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/ic:scale-125" />
            </span>
            <span className="line-clamp-2 w-full text-center text-[10px] leading-3 zen-object-tertiary">{g.name.replace('icon-', '')}</span>
          </button>
        ))}
      </div>
      {list.length > limit && (
        <div className="flex justify-center">
          <Button level="tertiary" onClick={() => setLimit((l) => l + 240)}>Xem thêm {Math.min(240, list.length - limit)} icon</Button>
        </div>
      )}
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {[12, 16, 20, 24, 32, 40, 56].map((s, i) => (
        <div key={s} className="flex animate-zen-slide-up flex-col items-center gap-2" style={{ animationDelay: `${i * 50}ms` }}>
          <span className="flex items-center justify-center rounded-zen-xl zen-bg-neutral_pale p-2 transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth hover:-rotate-6 hover:scale-110">
            <Icon glyph={icons.IconShoppingCartLine} size={s} />
          </span>
          <span className="text-zen-caption zen-object-tertiary">{s}px</span>
        </div>
      ))}
    </div>
  );
}

export function Usage() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 text-zen-body_md">
      <span className="inline-flex items-center gap-1 zen-object-success"><Icon glyph={icons.IconCheckCircleSolid} size={16} /> Còn hàng</span>
      <span className="inline-flex items-center gap-1 zen-object-error_subtle"><Icon glyph={icons.IconAlertCircleSolid} size={16} /> Hết hàng</span>
      <span className="inline-flex items-center gap-2 text-zen-body_lg font-zen-semibold"><Icon glyph={icons.IconTruckLine} size={24} /> Giao nhanh 2h</span>
      <Icon glyph={icons.IconHeartSolid} size={24} label="Đã yêu thích" className="zen-object-support-pink_subtle" />
    </div>
  );
}
