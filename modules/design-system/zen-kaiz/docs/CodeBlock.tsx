'use client';

import { useMemo, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine, IconCopyLine } from '@zen/foundation/icon/icons';

/* Tô màu TSX tối giản (không thư viện): comment · string · keyword · tag JSX · số.
   Màu = utility Z3 (`--color-util-*`, không đổi theo mode — nền khối code luôn đen): lớp docs cần đủ 6 màu phân biệt, semantic không có (plan-zen Z8 bỏ hex) */
const RULES: Array<[RegExp, string]> = [
  [/^(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})/, 'text-(color:--zen-neutral-400)'],
  [/^(`(?:\\.|[^`])*`|'(?:\\.|[^'\n])*'|"(?:\\.|[^"\n])*")/, 'text-(color:--zen-green-200)'],
  [/^(<\/?[A-Z][\w.]*|<\/?[a-z][\w-]*|\/?>)/, 'text-(color:--zen-pink-300)'],
  [/^\b(import|from|export|function|return|const|let|type|as|if|else|true|false|null|undefined|new|async|await|default|=>)\b/, 'text-(color:--zen-blue-200)'],
  [/^\b\d+(\.\d+)?\b/, 'text-(color:--zen-amber-300)'],
  [/^[A-Za-z_$][\w$-]*(?==)/, 'text-(color:--zen-pink-100)'],
];

function highlight(code: string) {
  const out: Array<{ t: string; c?: string }> = [];
  let rest = code;
  while (rest.length) {
    let hit = false;
    for (const [re, c] of RULES) {
      const m = rest.match(re);
      if (m && m[0].length) {
        out.push({ t: m[0], c });
        rest = rest.slice(m[0].length);
        hit = true;
        break;
      }
    }
    if (!hit) {
      const m = rest.match(/^[\s\S][^<'"`/{A-Za-z0-9=]*/);
      out.push({ t: m![0] });
      rest = rest.slice(m![0].length);
    }
  }
  return out;
}

export function CodeBlock({ code, className, maxHeight = 520 }: { code: string; className?: string; maxHeight?: number }) {
  const [copied, setCopied] = useState(false);
  const tokens = useMemo(() => highlight(code), [code]);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className={cn('group/code relative overflow-hidden rounded-zen-xl zen-bg-black zen-object-onoverlay-dark', className)}>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy code"
        className="pressable absolute top-3 right-3 z-10 inline-flex h-8 items-center gap-1 rounded-zen-pill zen-bg-overlay-white px-3 text-zen-button_xs font-zen-semibold zen-object-onoverlay-dark_strong opacity-80 hover:zen-bg-overlay-white_hover hover:opacity-100"
      >
        <span key={String(copied)} className="inline-flex animate-zen-pop">
          <Icon glyph={copied ? IconCheckLine : IconCopyLine} size={16} />
        </span>
        {copied ? 'Đã copy' : 'Copy'}
      </button>
      <pre className="overflow-auto p-5 pr-24 font-mono text-zen-body_sm leading-5 tracking-normal" style={{ maxHeight }}>
        <code>
          {tokens.map((tk, i) =>
            tk.c ? (
              <span key={i} className={tk.c}>
                {tk.t}
              </span>
            ) : (
              tk.t
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
