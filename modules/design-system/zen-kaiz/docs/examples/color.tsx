'use client';

import { useMemo, useState } from 'react';
import { tokens } from '@zen/docs/data/tokens.generated';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { TokenChip } from '@zen/docs/TokenChip';
import { Chip } from '@zen/foundation/chip/Chip';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconAlertCircleLine, IconAlertTriangleLine, IconCheckCircleLine } from '@zen/foundation/icon/icons';

type Cell = string | { alias?: string; val: string } | null | undefined;
const v = (c: Cell) => (c && typeof c === 'object' ? c.val : c) || 'transparent';
const alias = (c: Cell) => (c && typeof c === 'object' ? c.alias : undefined);
const CHECKER = 'repeating-conic-gradient(var(--zen-bg-color-neutral_subtle) 0% 25%, transparent 0% 50%) 0 0 / 10px 10px';

/** Ô màu chia đôi Light | Dark — luôn thấy đủ 2 mode */
function Swatch({ light, dark, className = 'h-14' }: { light: string; dark: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-zen-xl border zen-border-neutral_pale ${className}`} style={{ background: CHECKER }}>
      <div className="absolute inset-y-0 left-0 w-1/2 transition-transform duration-(--transition-duration-zen-base) ease-zen-standard" style={{ background: light }} />
      <div className="absolute inset-y-0 right-0 w-1/2" style={{ background: dark }} />
    </div>
  );
}

const GROUPS = ['Content', 'Background', 'Border', 'Focus', 'Shadow'] as const;

export function Semantic() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('Content');
  const [q, setQ] = useState('');
  const list = useMemo(
    () =>
      tokens.semantic.filter(
        (t) => t.name.startsWith(`Color/${group}/`) && !t.name.includes('/Support/') && t.name.toLowerCase().includes(q.toLowerCase()),
      ),
    [group, q],
  );
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented size="sm" value={group} onChange={(x) => setGroup(x as typeof group)} options={GROUPS.map((g) => ({ value: g, label: g }))} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Lọc theo tên (vd accent, hover)…"
          className="h-8 min-w-0 flex-1 rounded-zen-pill zen-bg-neutral_pale px-3 text-zen-body_sm shadow-zen-input outline-none transition-shadow duration-(--transition-duration-zen-fast) placeholder:zen-object-placeholder focus:shadow-zen-bottom_01"
        />
        <span className="text-zen-body_sm zen-object-tertiary">{list.length} token · trái Light / phải Dark</span>
      </div>
      <div key={group} className="grid animate-zen-fade-in grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t, i) => (
          <div
            key={t.name}
            className="group/sw flex animate-zen-slide-up flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-3 transition-all duration-(--transition-duration-zen-slow) ease-zen-smooth hover:-translate-y-0.5 hover:shadow-zen-bottom_01"
            style={{ animationDelay: `${Math.min(i, 12) * 20}ms` }}
          >
            <Swatch light={v(t.light)} dark={v(t.dark)} />
            <p className="truncate text-zen-body_sm font-zen-medium" title={t.name}>{t.name.replace('Color/', '')}</p>
            <TokenChip value={t.cssVar} />
            <p className="truncate font-mono text-[11px] leading-4 tracking-normal zen-object-tertiary">
              {v(t.light)} · {v(t.dark)}
            </p>
            {alias(t.light) && <p className="truncate text-zen-caption zen-object-tertiary">↳ {alias(t.light)} / {alias(t.dark)}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Component() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-zen-body_sm">
        <thead className="zen-object-tertiary">
          <tr>
            <th className="py-2 pr-3 font-zen-medium">Component token</th>
            <th className="py-2 pr-3 font-zen-medium">CSS var</th>
            <th className="py-2 pr-3 font-zen-medium">Neutral Emphasis (mặc định)</th>
            <th className="py-2 font-zen-medium">Brand Emphasis</th>
          </tr>
        </thead>
        <tbody>
          {tokens.component.map((c) => (
            <tr key={c.name} className="border-t zen-border-neutral_pale transition-colors duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_pale">
              <td className="py-2 pr-3 font-zen-medium">{c.name}</td>
              <td className="py-2 pr-3"><TokenChip value={c.cssVar} /></td>
              <td className="py-2 pr-3 zen-object-secondary">{c.neutralAlias ?? c.neutral}</td>
              <td className="py-2 zen-object-secondary">{c.brandAlias ?? c.brand}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const HUES = ['Brand', 'Neutral', 'Red', 'Orange', 'Yellow', 'Golden', 'Bronze', 'Brown', 'Green', 'Teal', 'Cyan', 'Blue', 'Indigo', 'Violet', 'Purple', 'Plum', 'Pink', 'Crimson'];
const LEVELS = ['Solid', 'Soft', 'Subtle', 'Pale', 'Deep'] as const;

export function Support() {
  const find = (hue: string, lv: string) => tokens.semantic.find((t) => t.name === `Color/Background/Support/${hue}/${lv}`);
  return (
    <div className="w-full overflow-x-auto">
      <div className="grid min-w-[560px] grid-cols-[96px_repeat(5,1fr)] gap-2 text-zen-body_sm">
        <span />
        {LEVELS.map((l) => (
          <span key={l} className="font-zen-medium zen-object-tertiary">{l}</span>
        ))}
        {HUES.map((h) => (
          <div key={h} className="contents">
            <span className="self-center font-zen-medium">{h}</span>
            {LEVELS.map((l) => {
              const t = find(h, l);
              return t ? (
                <button
                  key={l}
                  type="button"
                  title={`${t.cssVar}\n${v(t.light)} / ${v(t.dark)}`}
                  onClick={() => navigator.clipboard.writeText(t.cssVar)}
                  className="pressable rounded-zen-xl hover:scale-105"
                >
                  <Swatch light={v(t.light)} dark={v(t.dark)} className="h-10" />
                </button>
              ) : (
                <span key={l} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Global() {
  const [mode, setMode] = useState<'Light' | 'Dark'>('Light');
  const names = Object.keys(tokens.ramps).filter((k) => !k.endsWith('-Alpha'));
  const ramps = tokens.ramps as Record<string, { Light: string[]; Dark: string[] }>;
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <Segmented size="sm" value={mode} onChange={(x) => setMode(x as typeof mode)} options={[{ value: 'Light', label: 'Zen-Light' }, { value: 'Dark', label: 'Zen-Dark' }]} />
        <span className="text-zen-body_sm zen-object-tertiary">{names.length} dải × 12 bước (+ dải Alpha) — KHÔNG dùng trực tiếp, đi qua semantic</span>
      </div>
      <div key={mode} className="flex animate-zen-fade-in flex-col gap-1.5 overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-[88px_repeat(12,1fr)] gap-1.5 text-zen-caption zen-object-tertiary">
          <span />
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="text-center">{i + 1}</span>
          ))}
        </div>
        {names.map((n) => (
          <div key={n} className="grid min-w-[640px] grid-cols-[88px_repeat(12,1fr)] gap-1.5">
            <span className="self-center text-zen-body_sm font-zen-medium">{n}</span>
            {ramps[n][mode].map((c, i) => (
              <button
                key={i}
                type="button"
                title={`Zen-${mode}/${n}/${i + 1} = ${c}`}
                onClick={() => navigator.clipboard.writeText(c)}
                className="pressable h-9 rounded-zen-sm ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset transition-transform hover:z-10 hover:scale-110"
                style={{ background: c }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Dải 12 bước dùng chung cho các template DỰNG — bấm ô copy CSS var, ô viền đậm = màu gốc */
type RampRowProps = { title: string; sub: string; cssPrefix: string; steps: readonly string[]; anchor: number; dataId: string };

function RampHeader() {
  return (
    <div className="grid min-w-[640px] grid-cols-[112px_repeat(12,1fr)] gap-1.5 text-zen-caption zen-object-tertiary">
      <span />
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="text-center">{i + 1}</span>
      ))}
    </div>
  );
}

function RampRow({ title, sub, cssPrefix, steps, anchor, dataId }: RampRowProps) {
  return (
    <div className="grid min-w-[640px] grid-cols-[112px_repeat(12,1fr)] gap-1.5" data-id={dataId}>
      <span className="flex flex-col justify-center">
        <span className="text-zen-body_sm font-zen-medium">{title}</span>
        <span className="text-zen-caption zen-object-tertiary">{sub}</span>
      </span>
      {steps.map((c, i) => {
        const isKey = i + 1 === anchor;
        const cssVar = `${cssPrefix}-${i + 1}`;
        return (
          <button
            key={i}
            type="button"
            title={`${cssVar} = ${c}${isKey ? ' (màu gốc)' : ''}`}
            onClick={() => navigator.clipboard.writeText(cssVar)}
            data-id={`${dataId}-${i + 1}`}
            className={`pressable relative h-10 rounded-zen-sm transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth hover:z-10 hover:scale-110 ${isKey ? 'ring-2 ring-(color:--zen-object-color-primary) ring-offset-2 ring-offset-(color:--zen-bg-color-layer-2)' : 'ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset'}`}
            style={{ background: c }}
          />
        );
      })}
    </div>
  );
}

/* Z3 — Utility: 22 họ × 11 mức (primitive Tailwind v4, không đổi theo mode). Bấm ô copy CSS var */
export function Utility() {
  const { families, levels } = tokens.utility;
  return (
    <div className="flex w-full flex-col gap-1.5 overflow-x-auto" data-id="zen-color-utility">
      <div className="grid min-w-[640px] grid-cols-[88px_repeat(11,1fr)] gap-1.5 text-zen-caption zen-object-tertiary">
        <span />
        {levels.map((l) => (
          <span key={l} className="text-center">{l}</span>
        ))}
      </div>
      {families.map((f) => (
        <div key={f.name} className="grid min-w-[640px] grid-cols-[88px_repeat(11,1fr)] gap-1.5" data-id={`zen-color-utility-${f.name}`}>
          <span className="self-center text-zen-body_sm font-zen-medium">{f.name}</span>
          {f.steps.map((s) => (
            <button
              key={s.level}
              type="button"
              title={`${s.cssVar}\n${s.val}`}
              onClick={() => navigator.clipboard.writeText(s.cssVar)}
              data-id={`zen-color-utility-${f.name}-${s.level}`}
              className="pressable h-9 rounded-zen-sm ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset transition-transform hover:z-10 hover:scale-110"
              style={{ background: `var(${s.cssVar})` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* Z3 — Chart: 1 màu chính (Brand) đậm = nhấn → nhạt = mờ · màu kề (alt) chỉ khi cần định nghĩa khác màu. Khung chart đầy đủ ở Z5 */
const FILL = { 1: 'fill-(color:--zen-chart-1)', 2: 'fill-(color:--zen-chart-2)', 3: 'fill-(color:--zen-chart-3)', 4: 'fill-(color:--zen-chart-4)' } as const;
const BG: Record<string, string> = {
  '--zen-chart-1': 'bg-(color:--zen-chart-1)',
  '--zen-chart-2': 'bg-(color:--zen-chart-2)',
  '--zen-chart-3': 'bg-(color:--zen-chart-3)',
  '--zen-chart-4': 'bg-(color:--zen-chart-4)',
  '--zen-chart-alt_1': 'bg-(color:--zen-chart-alt_1)',
  '--zen-chart-alt_2': 'bg-(color:--zen-chart-alt_2)',
};
const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
const SINGLE = [32, 41, 38, 64, 45, 50];
const GROUPED = [
  [42, 28, 16],
  [50, 34, 20],
  [46, 38, 22],
  [62, 40, 26],
];
const TARGET = 48;
const H = 140;
const MAX = 70;
const y = (v: number) => H - (v / MAX) * H + 4;

function Axis({ width, labels, groupW }: { width: number; labels: string[]; groupW: number }) {
  return (
    <>
      {[0, 35, 70].map((t) => (
        <g key={t}>
          <line x1={28} x2={width} y1={y(t)} y2={y(t)} className="stroke-(color:--zen-chart-grid)" strokeWidth={1} />
          <text x={22} y={y(t) + 4} textAnchor="end" className="fill-(color:--zen-chart-axis) text-zen-caption">{t}</text>
        </g>
      ))}
      {labels.map((m, i) => (
        <text key={m} x={28 + i * groupW + groupW / 2} y={H + 20} textAnchor="middle" className="fill-(color:--zen-chart-axis) text-zen-caption">{m}</text>
      ))}
    </>
  );
}

export function Chart() {
  const { series, alts } = tokens.chart;
  const peak = SINGLE.indexOf(Math.max(...SINGLE));
  const gW = 56;
  const gW2 = 84;
  const w1 = 28 + MONTHS.length * gW;
  const w2 = 28 + GROUPED.length * gW2;
  return (
    <div className="flex w-full flex-col gap-4" data-id="zen-color-chart">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[...series, ...alts].map((s) => (
          <div key={s.cssVar} className="flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-3" data-id={`zen-color-chart-swatch-${s.cssVar.replace('--zen-chart-', '').replace('_', '-')}`}>
            <Swatch light={s.light.val} dark={s.dark.val} className="h-10" />
            <TokenChip value={s.cssVar} />
            <p className="truncate text-zen-caption zen-object-tertiary">
              {s.light.alias} · {s.cssVar.includes('alt') ? 'màu kề' : s.cssVar.endsWith('-1') ? 'nhấn' : 'mờ dần'}
            </p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <figure className="flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-4" data-id="zen-color-chart-emphasis">
          <figcaption className="text-zen-body_sm font-zen-medium">Nhấn 1 điểm, còn lại làm mờ</figcaption>
          <svg viewBox={`0 0 ${w1} ${H + 28}`} className="w-full" role="img" aria-label="Doanh số 6 tháng, tháng 4 cao nhất được nhấn">
            <Axis width={w1} labels={MONTHS} groupW={gW} />
            {SINGLE.map((v, i) => (
              <rect key={i} x={28 + i * gW + 14} y={y(v)} width={gW - 28} height={H + 4 - y(v)} rx={3} className={i === peak ? FILL[1] : FILL[4]} />
            ))}
          </svg>
          <p className="text-zen-caption zen-object-tertiary">chart-1 cho điểm cần nhìn · chart-4 cho phần nền</p>
        </figure>
        <figure className="flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-4" data-id="zen-color-chart-mono">
          <figcaption className="text-zen-body_sm font-zen-medium">Nhiều series cùng 1 màu + chỉ tiêu dùng màu kề</figcaption>
          <svg viewBox={`0 0 ${w2} ${H + 28}`} className="w-full" role="img" aria-label="3 kênh bán theo tháng, đường chỉ tiêu 48">
            <Axis width={w2} labels={MONTHS.slice(0, GROUPED.length)} groupW={gW2} />
            {GROUPED.map((row, g) =>
              row.map((v, i) => (
                <rect key={`${g}-${i}`} x={28 + g * gW2 + 12 + i * 21} y={y(v)} width={18} height={H + 4 - y(v)} rx={3} className={FILL[(i + 1) as 1 | 2 | 3]} />
              )),
            )}
            <line x1={28} x2={w2} y1={y(TARGET)} y2={y(TARGET)} className="stroke-(color:--zen-chart-alt_1)" strokeWidth={2} strokeDasharray="6 4" />
          </svg>
          <div className="flex flex-wrap items-center gap-3" data-id="zen-color-chart-legend">
            {[
              ['--zen-chart-1', 'Online'],
              ['--zen-chart-2', 'Cửa hàng'],
              ['--zen-chart-3', 'Đối tác'],
              ['--zen-chart-alt_1', 'Chỉ tiêu'],
            ].map(([v, label]) => (
              <span key={v} className="flex items-center gap-1.5 text-zen-body_sm zen-object-secondary">
                <span className={`size-2.5 rounded-zen-pill ${BG[v]}`} />
                {label}
              </span>
            ))}
          </div>
        </figure>
      </div>
    </div>
  );
}
