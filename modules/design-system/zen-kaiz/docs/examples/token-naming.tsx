'use client';

import { useMemo, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { TokenChip } from '@zen/docs/TokenChip';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { tokenGroups, tokenList, type ZenTokenRow } from '@zen/docs/data/token-list.generated';

/** Tên mẫu zen-bg-brand-primary_subtle_hover tách theo luật <loại>-<vai trò>[_mức][_trạng thái] */
const LAYERS = [
  { k: 'Tiền tố', ex: 'zen', sep: '-', note: 'Token ZEN luôn có zen- — ĐMX tên trần, để AI không lẫn 2 bộ' },
  { k: 'Loại', ex: 'bg', sep: '-', note: 'bg nền · object chữ + icon · border viền · shadow · text · radius · space · size · motion' },
  { k: 'Vai trò', ex: 'brand-primary', sep: '_', note: 'layer-1…4 · brand-primary · neutral · selected · disabled · inverse · error · warning · success · information · tên component…' },
  { k: 'Mức', ex: 'subtle', sep: '_', note: 'subtle · strong · ghost · flat · pale · soft · alt · glass — mặc định không ghi' },
  { k: 'Trạng thái', ex: 'hover', sep: '', note: 'selected · disabled · focused · hover · pressed — mặc định không ghi' },
];

export function Structure() {
  const [hl, setHl] = useState(2);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-1 text-zen-heading_4 font-zen-semibold">
        {LAYERS.map((l, i) => (
          <span key={l.k} className="flex items-center gap-1">
            <button
              type="button"
              onMouseEnter={() => setHl(i)}
              onFocus={() => setHl(i)}
              className={cn(
                'pressable rounded-zen-xl px-2 py-1',
                hl === i ? 'zen-bg-brand-primary zen-object-onbrand' : 'zen-bg-neutral_subtle hover:zen-bg-neutral_subtle_hover',
              )}
            >
              {l.ex}
            </button>
            {l.sep && <span className="zen-object-tertiary">{l.sep}</span>}
          </span>
        ))}
      </div>
      <div key={hl} className="animate-zen-slide-up text-center">
        <p className="text-zen-body_lg font-zen-semibold">{LAYERS[hl].k}</p>
        <p className="text-zen-body_md zen-object-secondary">{LAYERS[hl].note}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-zen-body_sm">
        <span className="zen-object-tertiary">→ CSS</span>
        <TokenChip value="--zen-bg-color-brand-primary_hover" />
        <span className="zen-object-tertiary">→ class</span>
        <TokenChip value="hover:zen-bg-brand-primary_hover" />
      </div>
    </div>
  );
}

/** Mẫu vẽ theo nhóm — đọc chính biến CSS (theo mode sáng / tối đang bật) */
function Sample({ t }: { t: ZenTokenRow }) {
  const v = `var(${t.cssVar})`;
  const box = 'size-8 shrink-0 border zen-border-neutral_pale zen-bg-layer-2';
  switch (t.group) {
    case 'bg':
    case 'border':
      return <span className="size-8 shrink-0 rounded-zen-sm border zen-border-neutral_pale" style={{ background: v }} />;
    case 'object':
      return <span className="w-8 shrink-0 text-center text-zen-heading_4 font-zen-bold" style={{ color: v }}>A</span>;
    case 'shadow':
      return t.token.startsWith('zen-blur') ? <span className={cn(box, 'rounded-zen-sm')} /> : <span className={cn(box, 'rounded-zen-sm')} style={{ boxShadow: t.token.startsWith('zen-shadow-color') ? `0 var(--zen-dm-4) var(--zen-dm-8) ${v}` : v }} />;
    case 'text':
      return <span className="w-8 shrink-0 truncate font-zen-semibold" style={t.token.includes('font-') ? (t.token.includes('weight') ? { fontWeight: v } : { fontFamily: v }) : { fontSize: `min(${v}, var(--text-zen-heading_2))`, lineHeight: 1.1 }}>Aa</span>;
    case 'radius':
      return <span className={box} style={{ borderRadius: `min(${v}, var(--radius-zen-lg))` }} />;
    case 'space':
    case 'size':
      return <span className="flex w-8 shrink-0 items-center"><span className="h-3 max-w-8 rounded-zen-2xs zen-bg-brand-primary" style={{ width: v }} /></span>;
    default:
      return <span className="size-6 shrink-0 rounded-zen-pill zen-bg-brand-primary_subtle" />;
  }
}

export function Catalog() {
  const [group, setGroup] = useState(tokenGroups[0].id);
  const [q, setQ] = useState('');
  const [comp, setComp] = useState(false);
  const meta = tokenGroups.find((g) => g.id === group)!;
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return tokenList.filter(
      (t) => t.group === group && (comp || !/component /.test(t.desc)) && (!k || t.token.includes(k) || t.desc.toLowerCase().includes(k) || t.cssVar.includes(k)),
    );
  }, [group, q, comp]);
  return (
    <div data-id="zen-token-catalog" className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented size="sm" value={group} onChange={(x) => setGroup(x as typeof group)} options={tokenGroups.map((g) => ({ value: g.id, label: g.title.split(' — ')[0] }))} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          data-id="zen-token-catalog-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Lọc theo tên hoặc vai trò (vd brand, hover, lỗi)…"
          className="h-8 min-w-0 flex-1 rounded-zen-pill zen-bg-neutral_pale px-3 text-zen-body_sm shadow-zen-input outline-none transition-shadow duration-(--transition-duration-zen-fast) placeholder:zen-object-placeholder focus:shadow-zen-bottom_01"
        />
        <label className="flex items-center gap-2 text-zen-body_sm zen-object-secondary">
          <input data-id="zen-token-catalog-comp" type="checkbox" checked={comp} onChange={(e) => setComp(e.target.checked)} />
          Hiện token theo component
        </label>
        <span className="text-zen-body_sm zen-object-tertiary">{list.length} token</span>
      </div>
      <p className="text-zen-body_sm zen-object-secondary">{meta.title} — {meta.lead}</p>
      <ul key={group} data-id={`zen-token-catalog-${group}`} className="flex animate-zen-fade-in flex-col divide-y divide-(color:--zen-border-color-neutral_pale) rounded-zen-xl border zen-border-neutral_pale">
        {list.map((t) => (
          <li key={t.cssVar} data-id={`zen-token-row-${t.token}`} className="flex items-start gap-3 px-4 py-2.5">
            <span className="mt-0.5 flex"><Sample t={t} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-zen-body_sm font-zen-semibold break-all">{t.token}</p>
              <p className="text-zen-body_sm zen-object-secondary">{t.desc}</p>
              {(t.ref || t.figma) && (
                <p className="truncate text-zen-caption zen-object-tertiary">
                  {t.ref && <>trỏ {t.ref}</>}{/* token trỏ token khác */}{t.ref && t.figma && ' · '}{t.figma && <>Figma {t.figma}</>}
                </p>
              )}
            </div>
            <div className="flex max-w-[45%] shrink-0 flex-col items-end gap-1">
              <TokenChip value={t.cls.split(' · ')[0]} />
              <p className="max-w-full truncate font-mono text-zen-caption zen-object-tertiary" title={`${t.light}${t.dark ? ` · tối ${t.dark}` : ''}`}>
                {t.light}{t.dark && <> · tối {t.dark}</>}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const MAP = [
  ['Color/Content/Neutral/Strongest', '--zen-object-color-primary', 'zen-object-primary'],
  ['Color/Background/Canvas/Default', '--zen-bg-color-layer-1', 'zen-bg-layer-1'],
  ['Color/Background/Accent/Subtle/Hover', '--zen-bg-color-brand-primary_subtle_hover', 'hover:zen-bg-brand-primary_subtle_hover'],
  ['Color/Border/Neutral/Subtle/Default', '--zen-border-color-neutral_subtle', 'zen-border-neutral_subtle'],
  ['Button-Primary/Background/Default', '--zen-bg-color-button-primary', 'bg-(--zen-bg-color-button-primary)'],
  ['Checkbox/Background/Seclected/Default', '--zen-bg-color-checkbox_selected', 'bg-(--zen-bg-color-checkbox_selected)'],
  ['Button/Size/Medium', '--size-zen-button_md', 'h-(--size-zen-button_md)'],
  ['Input/Spacing/Large/Horizontal-Padding', '--spacing-zen-input-x_lg', 'px-(--spacing-zen-input-x_lg)'],
  ['Spacing/Gap/Medium', '--zen-space-gap_md', 'gap-(--zen-space-gap_md) · gap-4'],
  ['Corner-Radius/Action/Medium', '--radius-zen-control_md', 'rounded-zen-control_md'],
  ['Body/Base/Regular (text style)', '--text-zen-body_md', 'text-zen-body_md font-zen-regular'],
  ['Shadow/Bottom/Level-2 (effect)', '--shadow-zen-bottom_02', 'shadow-zen-bottom_02'],
];

export function Mapping() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-zen-body_sm">
        <thead className="zen-object-tertiary">
          <tr><th className="py-2 font-zen-medium">Figma</th><th className="py-2 font-zen-medium">CSS var</th><th className="py-2 font-zen-medium">Tailwind class</th></tr>
        </thead>
        <tbody>
          {MAP.map(([f, c, t], i) => (
            <tr key={f} className="animate-zen-fade-in border-t zen-border-neutral_pale transition-colors hover:zen-bg-neutral_pale" style={{ animationDelay: `${i * 30}ms` }}>
              <td className="py-2 pr-3 font-zen-medium">{f}</td>
              <td className="py-2 pr-3"><TokenChip value={c} /></td>
              <td className="py-2"><TokenChip value={t} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
