'use client';

import { Kbd } from '@zen/foundation/kbd/Kbd';

const MENU: { label: string; keys: string[] }[] = [
  { label: 'Tìm trong workspace', keys: ['mod', 'K'] },
  { label: 'Lưu ghi chú', keys: ['mod', 'S'] },
  { label: 'Mở tab Flow viewer', keys: ['mod', 'shift', '2'] },
  { label: 'Đóng panel', keys: ['esc'] },
];

/** Menu lệnh có phím tắt — nhãn tự đổi theo máy: Mac hiện glyph Command, Windows hiện Ctrl */
export function Demo() {
  return (
    <ul className="flex w-80 flex-col rounded-zen-md border zen-border-neutral_pale zen-bg-layer-2 p-1.5" data-id="kbd-demo">
      {MENU.map((m) => (
        <li key={m.label} className="flex items-center justify-between gap-4 rounded-zen-sm px-3 py-2 text-zen-body_md zen-object-secondary hover:zen-bg-neutral_flat_hover">
          {m.label}
          <Kbd keys={m.keys} size="sm" dataId={`kbd-demo-${m.keys.join('-')}`} />
        </li>
      ))}
    </ul>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-col gap-4" data-id="kbd-sizes">
      <div className="flex items-center gap-6">
        <Kbd keys="K" size="sm" />
        <Kbd keys={['mod', 'K']} size="sm" />
        <Kbd keys="K" />
        <Kbd keys={['mod', 'shift', 'P']} />
        <Kbd keys={['up', 'down']} />
        <Kbd keys="enter" />
      </div>
      <div className="flex items-center gap-6 rounded-zen-md zen-bg-black p-3">
        <Kbd keys={['mod', 'K']} tone="on-dark" size="sm" />
        <Kbd keys={['mod', 'K']} tone="on-dark" />
        <Kbd keys="esc" tone="on-dark" />
      </div>
    </div>
  );
}

export function Os() {
  return (
    <div className="grid grid-cols-[auto_auto_auto] items-center gap-x-8 gap-y-3 text-zen-body_sm zen-object-tertiary" data-id="kbd-os">
      <span />
      <span>os=&quot;mac&quot;</span>
      <span>os=&quot;other&quot;</span>
      {[['mod', 'K'], ['alt', 'enter'], ['ctrl', 'tab']].map((k) => (
        <span key={k.join()} className="contents">
          <code className="font-mono">{JSON.stringify(k)}</code>
          <Kbd keys={k} os="mac" />
          <Kbd keys={k} os="other" />
        </span>
      ))}
    </div>
  );
}
