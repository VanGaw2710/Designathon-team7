'use client';

import type { ReactNode } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { CodeBlock } from '@zen/docs/CodeBlock';
import {
  IconCode02Line,
  IconImageLine,
  IconLinkExternalLine,
  IconPackageLine,
  IconTerminalBrowserLine,
  IconType01Line,
  IconUserCircleLine,
} from '@zen/foundation/icon/icons';

/* Toàn bộ nội dung trang là thông tin nguồn thật của repo (không phải data giả lập) */

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/ext inline-flex h-8 items-center gap-1 rounded-zen-pill border zen-border-neutral_subtle zen-bg-layer-2 px-3 text-zen-button_sm font-zen-semibold zen-object-primary shadow-zen-action transition-[background-color,scale] duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale active:scale-95"
    >
      {children}
      <Icon glyph={IconLinkExternalLine} size={14} className="transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/ext:translate-x-0.5 group-hover/ext:-translate-y-0.5" />
    </a>
  );
}

const ASSETS: { icon: IconGlyph; title: string; path: string; source: string; license: string; tone: 'green' | 'blue' | 'orange' }[] = [
  {
    icon: IconImageLine,
    title: 'Ảnh minh hoạ',
    path: 'public/zen/images/1–11',
    source: 'Trích từ file ZEN Kaiz Free (fill style Images/*). Ảnh 3D trừu tượng, không có người hay thương hiệu.',
    license: 'Theo ZEN Kaiz Free',
    tone: 'blue',
  },
  {
    icon: IconUserCircleLine,
    title: 'Ảnh avatar',
    path: 'public/zen/avatars/1–21',
    source: 'DỰNG: gradient trừu tượng tạo bằng script, thay cho 21 ảnh chân dung người thật không rõ nguồn trong file .fig.',
    license: 'Tự do',
    tone: 'green',
  },
  {
    icon: IconCode02Line,
    title: 'Logo ZEN Kaiz',
    path: 'public/zen/logo/*.svg',
    source: 'Vector gốc từ frame logo-Zen và Zen trong file .fig, bản đen và trắng. Component ZenLogo.',
    license: 'Theo ZEN Kaiz Free',
    tone: 'orange',
  },
];

export function Sources() {
  return (
    <div className="flex w-full flex-col gap-4">
      <article className="group/logo flex animate-zen-slide-up flex-col gap-4 rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2 p-5 shadow-zen-bottom_01 sm:flex-row sm:items-start" data-id="credits-zen">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-zen-2xl zen-bg-neutral_subtle">
          <ZenLogo size={28} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-zen-heading_4 font-zen-semibold">ZEN Kaiz Design System</h3>
            <Badge tone="accent">Free v1.0.2</Badge>
            <Badge tone="neutral">Dizai Studio · Kaiz © 2026</Badge>
          </div>
          <p className="text-zen-body_md zen-object-secondary">Token màu, size, radius, chữ, shadow · 30 component · 1.585 icon đều lấy từ file Free này.</p>
          <ul className="flex flex-col gap-1 text-zen-body_sm zen-object-secondary">
            <li><strong className="zen-object-primary">Được phép:</strong> FAQ của Dizai Studio ghi bản Free dùng cho mục đích cá nhân và thương mại.</li>
            <li><strong className="zen-object-primary">Chưa rõ:</strong> không có trang license riêng, không nêu điều khoản phân phối lại hay ghi công. Không công bố repo; vẫn ghi credit khi dùng.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <ExternalLink href="https://zen.dizai.studio/#faq">Điều kiện sử dụng</ExternalLink>
            <ExternalLink href="https://zen.dizai.studio/">Trang chủ ZEN Kaiz</ExternalLink>
          </div>
        </div>
      </article>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {ASSETS.map((a, i) => (
          <article
            key={a.title}
            className="flex animate-zen-slide-up flex-col gap-3 rounded-zen-2xl border zen-border-neutral_pale p-4 transition-[translate,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-smooth hover:-translate-y-1 hover:shadow-zen-bottom_02"
            style={{ animationDelay: `${(i + 1) * 60}ms` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex size-10 items-center justify-center rounded-zen-pill zen-bg-neutral_subtle"><Icon glyph={a.icon} size={20} /></span>
              <Badge tone={a.tone}>{a.license}</Badge>
            </div>
            <p className="text-zen-body_lg font-zen-semibold">{a.title}</p>
            <code className="font-mono text-zen-body_sm tracking-normal zen-object-tertiary">{a.path}</code>
            <p className="text-zen-body_sm zen-object-secondary">{a.source}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function LicenseTable({ rows }: { rows: { name: string; meta: string; license: string; href: string }[] }) {
  return (
    <div className="w-full overflow-hidden rounded-zen-2xl border zen-border-neutral_pale">
      {rows.map((r) => (
        <div key={r.name} className="flex items-center gap-3 border-b zen-border-neutral_pale px-4 py-3 transition-colors duration-(--transition-duration-zen-fast) last:border-b-0 hover:zen-bg-neutral_pale">
          <div className="min-w-0 flex-1">
            <p className="text-zen-body_md font-zen-medium">{r.name}</p>
            <p className="text-zen-body_sm zen-object-tertiary">{r.meta}</p>
          </div>
          <Badge tone="green">{r.license}</Badge>
          <a href={r.href} target="_blank" rel="noopener noreferrer" aria-label={`Mở license ${r.name}`} className="inline-flex size-8 items-center justify-center rounded-zen-pill zen-object-tertiary transition-[background-color,color,scale] duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_subtle hover:zen-object-primary active:scale-90">
            <Icon glyph={IconLinkExternalLine} size={16} />
          </a>
        </div>
      ))}
    </div>
  );
}

export function Fonts() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-zen-2xl border zen-border-neutral_pale p-4">
          <div className="mb-2 flex items-center gap-2 zen-object-tertiary"><Icon glyph={IconType01Line} size={16} /><span className="text-zen-body_sm">Sans · toàn bộ UI</span></div>
          <p className="text-zen-heading_2 font-zen-semibold">Inter</p>
        </div>
        <div className="rounded-zen-2xl border zen-border-neutral_pale p-4">
          <div className="mb-2 flex items-center gap-2 zen-object-tertiary"><Icon glyph={IconTerminalBrowserLine} size={16} /><span className="text-zen-body_sm">Mono · code, token</span></div>
          <p className="font-mono text-zen-heading_2 font-zen-semibold tracking-normal">JetBrains Mono</p>
        </div>
      </div>
      <LicenseTable
        rows={[
          { name: 'Inter', meta: 'Google Fonts qua next/font · subset vietnamese', license: 'SIL OFL 1.1', href: 'https://fonts.google.com/specimen/Inter/license' },
          { name: 'JetBrains Mono', meta: 'Google Fonts qua next/font · subset vietnamese', license: 'SIL OFL 1.1', href: 'https://fonts.google.com/specimen/JetBrains+Mono/license' },
        ]}
      />
    </div>
  );
}

export function Libraries() {
  return (
    <LicenseTable
      rows={[
        { name: 'Next.js 15.5', meta: 'Framework, App Router', license: 'MIT', href: 'https://github.com/vercel/next.js/blob/canary/license.md' },
        { name: 'React · React DOM 19.1', meta: 'UI runtime', license: 'MIT', href: 'https://github.com/facebook/react/blob/main/LICENSE' },
        { name: 'Tailwind CSS 4.1', meta: 'Styling, @theme sinh từ token ZEN', license: 'MIT', href: 'https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE' },
        { name: 'marked 16.3', meta: 'Chỉ chạy lúc sinh docs, không ship runtime', license: 'MIT', href: 'https://github.com/markedjs/marked/blob/master/LICENSE.md' },
        { name: 'TypeScript 5.9', meta: 'Kiểm tra kiểu', license: 'Apache-2.0', href: 'https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt' },
      ]}
    />
  );
}

const TOOLS: { icon: IconGlyph; title: string; body: string }[] = [
  { icon: IconPackageLine, title: 'UI Annotate v2.7', body: 'Công cụ QC tự viết (public/ui-annotate, extension). Cùng source với Chrome extension v2.7.' },
  { icon: IconCode02Line, title: 'Claude Code', body: 'Dựng code design system và docs.' },
  { icon: IconUserCircleLine, title: 'Dữ liệu demo', body: 'Toàn bộ là DỰNG. Thương hiệu giả lập dùng chung: ZEN Store. Không dùng tên, dữ liệu, màn hình của công ty thật.' },
];

export function Tools() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-3">
      {TOOLS.map((t) => (
        <article key={t.title} className="flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-4 transition-[translate,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-smooth hover:-translate-y-1 hover:shadow-zen-bottom_02">
          <span className="flex size-10 items-center justify-center rounded-zen-pill zen-bg-neutral_subtle"><Icon glyph={t.icon} size={20} /></span>
          <p className="text-zen-body_lg font-zen-semibold">{t.title}</p>
          <p className="text-zen-body_sm zen-object-secondary">{t.body}</p>
        </article>
      ))}
    </div>
  );
}

const SLIDE_CREDIT = `UI xây trên ZEN Kaiz Design System (Free) · Dizai Studio — zen.dizai.studio
Font: Inter, JetBrains Mono (SIL OFL 1.1) · Code: Next.js, React, Tailwind CSS (MIT)
Prototype vibecoded với Claude Code · Dữ liệu demo là giả lập`;

