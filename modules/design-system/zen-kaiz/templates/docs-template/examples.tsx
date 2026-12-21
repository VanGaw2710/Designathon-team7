'use client';

import { useState } from 'react';
import { DocsTemplate } from '@zen/templates/docs-template/DocsTemplate';
import { SidebarNav } from '@zen/recipes/structure/sidebar-nav/SidebarNav';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { Breadcrumbs } from '@zen/foundation/breadcrumbs/Breadcrumbs';
import { Heading } from '@zen/foundation/heading/Heading';
import { Button } from '@zen/foundation/button/Button';
import { IconArrowRightLine, IconBookOpenLine, IconFileCodeLine, IconLinkExternalLine, IconPaletteLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const NAV = [
  { id: 'start', label: 'Bắt đầu', items: [{ id: 'intro', label: 'Giới thiệu', icon: IconBookOpenLine }, { id: 'install', label: 'Cài đặt', icon: IconFileCodeLine }] },
  { id: 'found', label: 'Foundation', items: [{ id: 'color', label: 'Màu', icon: IconPaletteLine }] },
];
const TOC = [
  { id: 'docs-demo-why', title: 'Vì sao có Token', level: 2 as const },
  { id: 'docs-demo-layers', title: 'Ba lớp token', level: 2 as const },
  { id: 'docs-demo-semantic', title: 'Semantic', level: 3 as const },
  { id: 'docs-demo-use', title: 'Dùng trong code', level: 2 as const },
];
const LOREM = 'Token là tên gọi cho một giá trị thiết kế — màu, khoảng cách, bo góc. Component chỉ đọc tên, không đọc giá trị, nên đổi giao diện sáng / tối hay đổi thương hiệu chỉ cần đổi bảng token.';

/** Trang tài liệu: điều hướng trái · đầu bài · thân · mục lục phải bám theo đoạn đang đọc (cuộn trong khung) */
export function Demo() {
  const [page, setPage] = useState('color');
  return (
    <div className="w-[64rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale" data-id="docs-template-demo">
      <DocsTemplate
        className="h-140"
        compactBelow={720}
        logo={<ZenLogo variant="full" size={20} />}
        siteTitle="Docs"
        trailing={<Button level="flat" size="sm" leadingIcon={IconLinkExternalLine} dataId="docs-template-demo-repo">Repo</Button>}
        nav={<SidebarNav sections={NAV} value={page} onValueChange={setPage} label="Trang tài liệu" dataId="docs-template-demo-nav" />}
        breadcrumb={<Breadcrumbs items={[{ label: 'Foundation', href: '#' }, { label: 'Màu' }]} dataId="docs-template-demo-crumb" />}
        title="Màu"
        description="Bảng màu semantic của ZEN — sáng / tối đổi tự động."
        toc={TOC}
        footer={<div className="flex justify-end"><Button level="secondary" size="sm" trailingIcon={IconArrowRightLine} dataId="docs-template-demo-next">Chữ</Button></div>}
        dataId="docs-template-demo-page"
      >
        {TOC.map((t) => (
          <section key={t.id} className="flex flex-col gap-3">
            <Heading level={t.level} id={t.id}>{t.title}</Heading>
            <p>{LOREM}</p>
            <p>{LOREM}</p>
          </section>
        ))}
      </DocsTemplate>
    </div>
  );
}
