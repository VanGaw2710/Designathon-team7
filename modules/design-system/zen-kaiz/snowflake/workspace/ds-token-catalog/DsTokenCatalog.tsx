'use client';

/**
 * DỰNG — bảng token của 1 DS không chung CSS với khung app (plan-dmx-docs D6 · Q6 — trang Token ĐMX), mẫu: Catalog trang Token Naming ZEN.
 *   Ô tìm + chọn lớp (Semantic · Theme · Primitive…) + chọn nhóm của lớp. Mỗi dòng: mẫu · tên · mô tả · chip chép class / biến · giá trị.
 * Mẫu tô bằng GIÁ TRỊ đã giải truyền vào, KHÔNG `var(--…)`: token của DS kia không nạp ở trang này.
 */
import { useMemo, useState, type CSSProperties } from 'react';
import { cn } from '@zen/lib/cn';
import { TokenChip } from '@zen/docs/TokenChip';
import { TextField } from '@zen/foundation/input/Input';
import { IconSearchMdLine } from '@zen/foundation/icon/icons';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { matchQuery } from '@/lib/format';

export type TokenSample = 'color' | 'ink' | 'shadow' | 'shadow-color' | 'drop-shadow' | 'font-size' | 'font-family' | 'radius' | 'length' | 'none';

export type TokenRow = {
  /** Tên biến CSS — khoá dòng */
  cssVar: string;
  name: string;
  desc?: string;
  note?: string;
  /** Chữ chép khi bấm chip */
  copy: string;
  /** Giá trị hiện ra (kèm biến được trỏ) */
  value: string;
  /** Giá trị đã giải để vẽ mẫu */
  resolved: string;
  sample: TokenSample;
};

export type TokenLayer = { id: string; title: string; lead: string; groups: Array<{ id: string; title: string; lead?: string; rows: TokenRow[] }> };

const ALL = 'all';

/** Chữ màu nhạt (dành cho nền đậm) → ô mẫu nền đen, không thì trắng trên trắng */
function isPale(color: string) {
  const hex = color.match(/^#([0-9a-f]{6})/i)?.[1];
  const [r, g, b] = hex ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) : (color.match(/^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/)?.slice(1).map(Number) ?? [0, 0, 0]);
  return 0.299 * r + 0.587 * g + 0.114 * b > 215;
}

/** Ô mẫu luôn nền sáng, kể cả khi workspace để tối: màu của DS kia tính cho nền sáng */
function Sample({ t }: { t: TokenRow }) {
  const v = t.resolved;
  const box = (style: CSSProperties, className?: string) => <span className={cn('size-8 shrink-0 border zen-border-neutral_pale zen-bg-white', className)} style={style} />;
  switch (t.sample) {
    case 'color':
      return box({ background: v }, 'rounded-zen-sm');
    case 'ink':
      return <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-zen-sm border zen-border-neutral_pale text-zen-heading_4 font-zen-bold', isPale(v) ? 'zen-bg-black' : 'zen-bg-white')} style={{ color: v }}>A</span>;
    case 'shadow':
      return box({ boxShadow: v }, 'rounded-zen-sm');
    case 'shadow-color':
      return box({ boxShadow: `0 var(--zen-dm-4) var(--zen-dm-8) ${v}` }, 'rounded-zen-sm');
    case 'drop-shadow':
      return box({ filter: `drop-shadow(${v})` }, 'rounded-zen-sm');
    case 'font-size':
      return <span className="w-8 shrink-0 truncate font-zen-semibold" style={{ fontSize: `min(${v}, var(--text-zen-heading_2))`, lineHeight: 1.1 }}>Aa</span>;
    case 'font-family':
      return <span className="w-8 shrink-0 truncate font-zen-semibold" style={{ fontFamily: v }}>Aa</span>;
    case 'radius':
      return box({ borderRadius: `min(${v}, var(--radius-zen-lg))` });
    case 'length':
      return <span className="flex w-8 shrink-0 items-center"><span className="h-3 max-w-8 rounded-zen-2xs zen-bg-brand-primary" style={{ width: v }} /></span>;
    default:
      return <span className="flex w-8 shrink-0 justify-center"><span className="size-3 rounded-zen-pill zen-bg-neutral_subtle" /></span>;
  }
}

export function DsTokenCatalog({ layers, dataId = 'ds-token-catalog' }: { layers: TokenLayer[]; dataId?: string }) {
  const [layerId, setLayerId] = useState(layers[0].id);
  const [group, setGroup] = useState(ALL);
  const [q, setQ] = useState('');
  const layer = layers.find((l) => l.id === layerId)!;
  const searching = q.trim() !== '';
  const groups = useMemo(
    () =>
      layer.groups
        .filter((g) => searching || group === ALL || g.id === group)
        .map((g) => ({ ...g, rows: searching ? g.rows.filter((t) => matchQuery(`${t.name} ${t.cssVar} ${t.copy} ${t.desc ?? ''} ${t.note ?? ''} ${t.value}`, q)) : g.rows }))
        .filter((g) => g.rows.length),
    [layer, group, q, searching],
  );
  const total = groups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div data-id={dataId} className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <TextField
          dataId={`${dataId}-search`}
          className="min-w-60 flex-1"
          size="md"
          leadingIcon={IconSearchMdLine}
          placeholder="Tìm theo tên, vai trò, mã màu…"
          aria-label="Tìm token"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          clearable
          onClear={() => setQ('')}
        />
        <Segmented
          dataId={`${dataId}-layer`}
          size="sm"
          aria-label="Lớp token"
          value={layerId}
          onChange={(v) => {
            setLayerId(v);
            setGroup(ALL);
          }}
          options={layers.map((l) => ({ value: l.id, label: l.title }))}
        />
      </div>
      {layer.groups.length > 1 && !searching && (
        <div data-id={`${dataId}-groups`} className="flex flex-wrap gap-1.5">
          {[{ id: ALL, title: 'Tất cả' }, ...layer.groups].map((g) => (
            <button
              key={g.id}
              type="button"
              data-id={`${dataId}-group-${g.id}`}
              aria-pressed={group === g.id}
              onClick={() => setGroup(g.id)}
              className={cn('pressable rounded-zen-pill px-3 py-1 text-zen-body_sm', group === g.id ? 'zen-bg-brand-primary_subtle font-zen-medium zen-object-brand-primary' : 'zen-bg-neutral_pale zen-object-secondary hover:zen-bg-neutral_subtle')}
            >
              {g.title}
            </button>
          ))}
        </div>
      )}
      <p data-id={`${dataId}-lead`} className="text-zen-body_sm zen-object-secondary">
        {layer.lead} <span className="zen-object-tertiary">{total} token.</span>
      </p>
      {total === 0 && <p data-id={`${dataId}-empty`} className="py-12 text-center text-zen-body_md zen-object-tertiary">{searching ? `Không có token khớp “${q}” trong lớp ${layer.title}.` : 'Chưa có token.'}</p>}
      {groups.map((g) => (
        <section key={`${layer.id}-${g.id}`} data-id={`${dataId}-${layer.id}-${g.id}`} className="flex flex-col gap-2 pt-2">
          <h3 className="flex flex-wrap items-baseline gap-x-2 font-zen-semibold zen-object-primary">
            {g.title}
            <span className="text-zen-body_sm font-zen-regular zen-object-tertiary">{g.rows.length}{g.lead && ` · ${g.lead}`}</span>
          </h3>
          <ul className="flex flex-col divide-y divide-(color:--zen-border-color-neutral_pale) rounded-zen-xl border zen-border-neutral_pale">
            {g.rows.map((t) => (
              <li key={t.cssVar} data-id={`${dataId}-row-${t.cssVar.slice(2)}`} className="flex items-start gap-3 px-4 py-2.5">
                <span className="mt-0.5 flex"><Sample t={t} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-zen-body_sm font-zen-semibold break-all">{t.name}</p>
                  {t.desc && <p className="text-zen-body_sm zen-object-secondary">{t.desc}</p>}
                  {t.note && <p className="truncate text-zen-caption zen-object-tertiary" title={t.note}>{t.note}</p>}
                </div>
                <div className="flex max-w-[45%] shrink-0 flex-col items-end gap-1">
                  <TokenChip value={t.copy} />
                  <p className="max-w-full truncate font-mono text-zen-caption zen-object-tertiary" title={t.value}>{t.value}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
