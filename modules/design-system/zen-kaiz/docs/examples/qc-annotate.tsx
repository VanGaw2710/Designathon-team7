'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { Badge } from '@zen/foundation/badge/Badge';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { CodeBlock } from '@zen/docs/CodeBlock';
import {
  IconClipboardCheckLine,
  IconCursorClickLine,
  IconHeartLine,
  IconKeyboardLine,
  IconMessageTextCircleLine,
  IconPencilLine,
  IconShoppingCartLine,
} from '@zen/foundation/icon/icons';

/* Cầu nối tới engine trong public/ui-annotate (window.AN + phím tắt bắt ở document) */
type AnApi = { getNotes: (origin: string) => Promise<unknown[]> };
const an = () => (typeof window === 'undefined' ? undefined : (window as unknown as { AN?: AnApi }).AN);
const press = (init: KeyboardEventInit) => document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init }));

/** Trạng thái công cụ + số ghi chú của origin này — cập nhật khi tab nào đó lưu ghi chú */
function useAnnotateStatus() {
  const [state, setState] = useState<{ ready: boolean; count: number }>({ ready: false, count: 0 });
  useEffect(() => {
    let alive = true;
    const read = async () => {
      const api = an();
      const count = api ? (await api.getNotes(location.origin)).length : 0;
      if (alive) setState({ ready: !!api, count });
    };
    read();
    const t = setInterval(read, 1000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return state;
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-zen-xs border zen-border-neutral_subtle zen-bg-layer-2 px-1.5 font-mono text-[11px] font-zen-medium tracking-normal zen-object-primary shadow-zen-action">
      {children}
    </kbd>
  );
}

const STEPS: { icon: IconGlyph; title: string; body: ReactNode }[] = [
  { icon: IconKeyboardLine, title: 'Bật chế độ chọn', body: <>Nhấn <Kbd>A</Kbd> một lần (hoặc giữ <Kbd>Alt</Kbd>). Khung xanh bám theo chuột.</> },
  { icon: IconCursorClickLine, title: 'Chọn đúng khối', body: <>Click element. Lệch thì <Kbd>↑</Kbd> ra thẻ bọc, <Kbd>←</Kbd><Kbd>→</Kbd> sang thẻ bên cạnh.</> },
  { icon: IconPencilLine, title: 'Ghi chú', body: <><Kbd>Enter</Kbd> để gõ, chọn loại UI · Nội dung · Userflow · Bug, rồi <Kbd>⌘</Kbd><Kbd>Enter</Kbd> lưu.</> },
  { icon: IconClipboardCheckLine, title: 'Xuất cho Claude Code', body: <>Mở panel <Kbd>Alt</Kbd><Kbd>⇧</Kbd><Kbd>A</Kbd> → tab Toàn site → Copy .md → dán cho AI sửa.</> },
];

export function Start() {
  const { ready, count } = useAnnotateStatus();
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3 rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-2 p-4">
        <span className="relative flex size-2.5">
          {ready && <span className="absolute inset-0 animate-zen-ping rounded-zen-pill zen-bg-success" />}
          <span className={`relative size-2.5 rounded-zen-pill ${ready ? 'zen-bg-success' : 'zen-bg-neutral_subtle_pressed'}`} />
        </span>
        <p className="min-w-0 flex-1 text-zen-body_md">
          {ready ? (
            <>Công cụ <strong>đang chạy</strong> trên trang này · <strong>{count}</strong> ghi chú đã lưu cho <span className="font-mono text-zen-body_sm tracking-normal">{typeof window === 'undefined' ? '' : location.host}</span></>
          ) : (
            <>Công cụ <strong>chưa chạy</strong> — chỉ bật khi <code className="font-mono text-zen-body_sm tracking-normal">npm run dev</code> (hoặc đặt <code className="font-mono text-zen-body_sm tracking-normal">NEXT_PUBLIC_UI_ANNOTATE=1</code>)</>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" level="tertiary" leadingIcon={IconCursorClickLine} disabled={!ready} onClick={() => press({ key: 'a', code: 'KeyA' })}>Bật chọn (A)</Button>
          <Button size="sm" leadingIcon={IconMessageTextCircleLine} disabled={!ready} onClick={() => press({ key: 'A', code: 'KeyA', altKey: true, shiftKey: true })}>Mở panel</Button>
        </div>
      </div>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className="flex animate-zen-slide-up flex-col gap-3 rounded-zen-2xl border zen-border-neutral_pale p-4 transition-[transform,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-smooth hover:-translate-y-1 hover:shadow-zen-bottom_02"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-zen-pill zen-bg-neutral_subtle zen-object-primary"><Icon glyph={s.icon} size={20} /></span>
              <span className="text-zen-caption font-zen-medium zen-object-tertiary">Bước {i + 1}</span>
            </div>
            <p className="text-zen-body_lg font-zen-semibold">{s.title}</p>
            <p className="text-zen-body_sm leading-6 zen-object-secondary">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Màn hình mẫu để thử ghi chú — data DỰNG */
export function Playground() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p className="text-zen-body_sm zen-object-tertiary">
        Thử: nhấn <Kbd>A</Kbd> → click vào <strong>giá tiền</strong> → <Kbd>↑</Kbd> 2 lần để chọn cả thẻ → <Kbd>Enter</Kbd> → gõ “Giá cần to hơn” → <Kbd>⌘</Kbd><Kbd>Enter</Kbd>.
      </p>
      <article data-id="qc-demo-product" className="flex w-full max-w-xs flex-col overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2 shadow-zen-bottom_01">
        <div className="relative">
          <img src="/zen/images/3.webp" alt="Giày sneaker" className="aspect-square w-full object-cover" data-id="qc-demo-product-image" />
          <span className="absolute top-3 left-3"><Badge tone="accent" variant="solid">-15%</Badge></span>
        </div>
        <div className="flex flex-col gap-2 p-4">
          <p className="text-zen-body_md font-zen-medium" data-id="qc-demo-product-title">Giày sneaker ZEN Runner</p>
          <div className="flex items-baseline gap-2">
            <span className="text-zen-heading_4 font-zen-semibold" data-id="qc-demo-product-price">2.600.000đ</span>
            <span className="text-zen-body_sm zen-object-tertiary line-through">3.060.000đ</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2 pt-1">
            <Button block leadingIcon={IconShoppingCartLine} dataId="qc-demo-product-cta">Thêm vào giỏ</Button>
            <IconButton icon={IconHeartLine} label="Yêu thích" level="tertiary" dataId="qc-demo-product-like" />
          </div>
        </div>
      </article>
    </div>
  );
}

const SHORTCUTS: { group: string; rows: [ReactNode, string][] }[] = [
  {
    group: 'Chọn element',
    rows: [
      [<Kbd key="a">A</Kbd>, 'Bật / tắt chế độ chọn (bỏ qua khi đang gõ chữ)'],
      [<><Kbd>Alt</Kbd> + click</>, 'Chọn kiểu giữ-thả'],
      [<><Kbd>↑</Kbd><Kbd>↓</Kbd></>, 'Ra thẻ bọc ngoài / vào lại thẻ con'],
      [<><Kbd>←</Kbd><Kbd>→</Kbd></>, 'Thẻ anh em cùng cấp'],
    ],
  },
  {
    group: 'Ghi chú',
    rows: [
      [<Kbd key="e">Enter</Kbd>, 'Nhảy vào ô gõ'],
      [<><Kbd>⌘</Kbd><Kbd>Enter</Kbd></>, 'Lưu ghi chú'],
      [<><Kbd>Alt</Kbd><Kbd>↑↓←→</Kbd></>, 'Đổi element khi đang gõ'],
      [<Kbd key="esc">Esc</Kbd>, 'Đóng từng nấc: ô ghi chú → panel'],
    ],
  },
  {
    group: 'Panel & hiển thị',
    rows: [
      [<><Kbd>Alt</Kbd><Kbd>⇧</Kbd><Kbd>A</Kbd></>, 'Mở / đóng panel danh sách'],
      [<><Kbd>Alt</Kbd><Kbd>⇧</Kbd><Kbd>M</Kbd></>, 'Ẩn / hiện ghim đánh số'],
      [<><Kbd>Alt</Kbd><Kbd>⇧</Kbd><Kbd>H</Kbd></>, 'Tắt / bật cả công cụ (nhớ qua reload)'],
      [<span key="t">Nút màn hình cạnh “Ẩn ghim”</span>, 'Giao diện: Tự động → Sáng → Tối'],
    ],
  },
];

export function Shortcuts() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-3">
      {SHORTCUTS.map((g) => (
        <section key={g.group} className="flex flex-col rounded-zen-2xl border zen-border-neutral_pale p-2">
          <p className="px-3 pt-2 pb-1 text-zen-caps_sm font-zen-semibold uppercase zen-object-tertiary">{g.group}</p>
          {g.rows.map(([keys, label], i) => (
            <div key={i} className="flex items-center justify-between gap-3 rounded-zen-md px-3 py-2 transition-colors duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_pale">
              <span className="text-zen-body_sm zen-object-secondary">{label}</span>
              <span className="flex shrink-0 items-center gap-1 text-zen-body_sm zen-object-tertiary">{keys}</span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

const SAMPLE = `## /docs/button
http://localhost:6868/docs/button

### 1 · UI · \`<button>\` · Viền nút màu nhạt quá
- react: \`<Button>\` trong \`Demo\` › \`DocSection\`
- sel: \`section:nth-of-type(1) > … > button:nth-of-type(2)\`
- class: \`pressable … border-(--zen-border-color-button-tertiary) …\`
- attr: \`type="button"\` \`data-level="tertiary"\`
- text: "Xem chi tiết"
- box: 140×48 · màn hình 1229×773 (lg) · dpr 2
- render: \`border: 1px solid rgba(253, 253, 253, 0.125)\``;

const FIELDS: [string, string][] = [
  ['react', 'Tên component + 2 cấp cha — đường ngắn nhất tới file cần sửa'],
  ['sel · class · attr', 'Chìa khoá grep: data-id, data-level, class token'],
  ['text', 'Chữ trong element (thẻ lá) — grep thêm khi class trùng'],
  ['box', 'Kích thước + bề rộng màn hình + breakpoint → sửa đúng biến thể sm/md/lg'],
  ['render', 'Giá trị CSS ĐANG SAI (không phải đích), chỉ nhóm liên quan nội dung ghi chú'],
];

export function Output() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
      <CodeBlock code={SAMPLE} className="min-w-0" />
      <ul className="flex flex-col gap-1">
        {FIELDS.map(([k, v]) => (
          <li key={k} className="flex flex-col gap-0.5 rounded-zen-md px-3 py-2 transition-colors duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_pale">
            <code className="font-mono text-zen-body_sm font-zen-medium tracking-normal zen-object-primary">{k}</code>
            <span className="text-zen-body_sm zen-object-secondary">{v}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PROMPT = `Sửa toàn bộ các mục trong file QC dưới đây.
Tìm component theo dòng react trước, rồi data-id / class.
"render" là giá trị đang sai, không phải giá trị cần đạt.
Giữ đúng token ZEN (CLAUDE.md), verify lại trên http://localhost:6868.

[dán nội dung .md ở đây]`;

export function Handoff() {
  return <CodeBlock code={PROMPT} className="w-full" />;
}
