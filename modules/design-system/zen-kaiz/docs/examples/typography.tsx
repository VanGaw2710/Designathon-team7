'use client';

import { useState } from 'react';
import { tokens } from '@zen/docs/data/tokens.generated';
import { TokenChip } from '@zen/docs/TokenChip';
import { useThemeSettings } from '@zen/snowflake/workspace/docs-theme/DocsTheme';

/* Map tĩnh key → class (Tailwind không sinh class ghép động) */
const CLS: Record<string, string> = {
  'display-extra-1': 'text-zen-display-extra_1', 'display-extra-2': 'text-zen-display-extra_2', 'display-extra-3': 'text-zen-display-extra_3',
  'display-1': 'text-zen-display_1', 'display-2': 'text-zen-display_2', 'display-3': 'text-zen-display_3', 'display-4': 'text-zen-display_4',
  'heading-1': 'text-zen-heading_1', 'heading-2': 'text-zen-heading_2', 'heading-3': 'text-zen-heading_3', 'heading-4': 'text-zen-heading_4',
  subheading: 'text-zen-subheading', 'body-extra': 'text-zen-body_lg', 'body-base': 'text-zen-body_md', 'body-small': 'text-zen-body_sm',
  caption: 'text-zen-caption', 'label-small': 'text-zen-label_sm', 'button-xl': 'text-zen-button_xl', 'button-l': 'text-zen-button_lg',
  'button-m': 'text-zen-button_md', 'button-s': 'text-zen-button_sm', 'button-xs': 'text-zen-button_xs', 'badge-m': 'text-zen-badge_md', 'badge-s': 'text-zen-badge_sm',
  'caps-m': 'text-zen-caps_md', 'caps-s': 'text-zen-caps_sm',
};
const BOLD = /display|heading|button|subheading/;

export function Scale() {
  const { settings } = useThemeSettings();
  const [text, setText] = useState('Thiết kế thế cân bằng');
  const b = settings.type === 'base-16' ? 'b16' : 'b14';
  return (
    <div className="flex w-full flex-col gap-4">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Nội dung xem trước"
        className="h-10 rounded-zen-pill zen-bg-neutral_pale px-4 shadow-zen-input outline-none transition-shadow duration-(--transition-duration-zen-fast) focus:shadow-zen-bottom_01"
      />
      <p className="text-zen-body_sm zen-object-tertiary">Đang xem mode <strong>{settings.type === 'base-16' ? 'Global - Base 16' : 'Global - Base 14'}</strong> — đổi ở nút Cài đặt (góc phải header).</p>
      <div className="flex flex-col divide-y divide-(color:--zen-border-color-neutral_pale)">
        {tokens.typography.map((t, i) => {
          const fs = t['Font-Size'][b];
          const lh = t['Line-Height']?.[b];
          const ls = t['Letter-Spacing']?.[b];
          return (
            <div key={t.key} className="group/ty grid animate-zen-fade-in grid-cols-1 gap-2 py-4 md:grid-cols-[200px_1fr]" style={{ animationDelay: `${i * 25}ms` }}>
              <div className="flex flex-col gap-1">
                <TokenChip value={CLS[t.key]} className="self-start" />
                <span className="font-mono text-[11px] leading-4 tracking-normal zen-object-tertiary">
                  {fs}/{lh ?? "–"} · ls {ls != null ? +Number(ls).toFixed(2) : 0}
                </span>
              </div>
              <p className={`${CLS[t.key]} ${BOLD.test(t.key) ? 'font-zen-semibold' : 'font-zen-regular'} ${t.key.startsWith('caps') ? 'uppercase' : ''} min-w-0 truncate transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/ty:translate-x-1`}>
                {text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Weights() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      {[
        { cls: 'font-zen-regular', name: 'Regular', v: 400 },
        { cls: 'font-zen-medium', name: 'Medium', v: 500 },
        { cls: 'font-zen-bold', name: 'Bold (Semi Bold)', v: 600 },
      ].map((w) => (
        <div key={w.cls} className="rounded-zen-2xl border zen-border-neutral_pale p-4 transition-all duration-(--transition-duration-zen-base) hover:-translate-y-0.5 hover:shadow-zen-bottom_01">
          <p className={`text-zen-display_4 ${w.cls}`}>Aa Ểệ</p>
          <p className="mt-2 text-zen-body_md font-zen-medium">{w.name} · {w.v}</p>
          <TokenChip value={w.cls} />
        </div>
      ))}
    </div>
  );
}

export function Families() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-zen-2xl border zen-border-neutral_pale p-5">
        <p className="text-zen-caption zen-object-tertiary">Sans / Display / Heading / Button</p>
        <p className="text-zen-heading_2 font-zen-semibold">{tokens.families.Sans}</p>
        <p className="mt-2 text-zen-body_md zen-object-secondary">Aa Bb Cc Đđ Ơơ Ưư 0123456789 — Tiếng Việt hiển thị đủ dấu.</p>
        <TokenChip value="font-sans" />
      </div>
      <div className="rounded-zen-2xl border zen-border-neutral_pale p-5">
        <p className="text-zen-caption zen-object-tertiary">Dev / Code</p>
        <p className="font-mono text-zen-heading_2 font-zen-semibold tracking-normal">{tokens.families.Dev}</p>
        <p className="mt-2 font-mono text-zen-body_sm tracking-normal zen-object-secondary">const price = &apos;2.600.000đ&apos;;</p>
        <TokenChip value="font-mono" />
      </div>
    </div>
  );
}
