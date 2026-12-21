'use client';

import { useRef, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconMenu01Line } from '@zen/foundation/icon/icons';
import { AppShell } from '@zen/recipes/structure/app-shell/AppShell';
import { Header, type HeaderAction } from '@zen/recipes/structure/header/Header';
import { OutlineNav, type OutlineItem } from '@zen/recipes/structure/outline-nav/OutlineNav';

export type DocsTemplateProps = {
  /** Slot điều hướng trái — SidebarNav, cây trang */
  nav: ReactNode;
  /** Tiêu đề thanh trên (tên bộ tài liệu) */
  siteTitle?: ReactNode;
  /** Logo đầu thanh trên */
  logo?: ReactNode;
  actions?: HeaderAction[];
  trailing?: ReactNode;
  /** Đầu bài: breadcrumb · tiêu đề trang · mô tả */
  breadcrumb?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Mục lục — id trùng id các tiêu đề trong bài. Không có = không cột mục lục */
  toc?: OutlineItem[];
  /** Thân bài */
  children: ReactNode;
  /** Chân bài — trang trước / sau, cập nhật lúc */
  footer?: ReactNode;
  compactBelow?: number;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * Docs Template — trang tài liệu: thanh trên · điều hướng trái · bài (đầu bài + thân + chân) · mục lục phải (scroll-spy).
 * Khung hẹp (container < 56rem): mục lục thành nút gập đầu bài; khung < compactBelow: điều hướng thành Drawer (AppShell).
 */
export function DocsTemplate({ nav, siteTitle, logo, actions, trailing, breadcrumb, title, description, toc, children, footer, compactBelow, className, dataId = 'docs-template' }: DocsTemplateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollRoot = () => ref.current?.closest('main') ?? null;
  return (
    <div data-ds="DocsTemplate" data-id={dataId} className={cn('flex min-h-0 flex-col', className)}>
      <AppShell
        className="min-h-0 flex-1"
        compactBelow={compactBelow}
        sidebar={
          <nav data-id={`${dataId}-nav`} aria-label="Mục lục tài liệu" className="flex h-full w-(--zen-size-sidebar-default-width) flex-col overflow-y-auto border-r zen-border-neutral_pale zen-bg-layer-3 p-2">
            {nav}
          </nav>
        }
        header={({ compact, openNav }) => (
          <Header
            leading={
              <span className="flex items-center gap-2">
                {compact && <IconButton icon={IconMenu01Line} label="Mở điều hướng" level="flat" size="sm" onClick={openNav} dataId={`${dataId}-menu`} />}
                {logo}
              </span>
            }
            title={siteTitle}
            actions={actions}
            trailing={trailing}
            dataId={`${dataId}-header`}
          />
        )}
        dataId={`${dataId}-shell`}
      >
        <div ref={ref} className="@container" data-id={`${dataId}-body`}>
          <div className={cn('mx-auto flex gap-8 px-6 py-8', !!toc?.length && '@4xl:pr-4')}>
            <article data-id={`${dataId}-article`} className="flex min-w-0 flex-1 flex-col gap-6">
              <header data-id={`${dataId}-article-head`} className="flex flex-col gap-2">
                {breadcrumb}
                <h1 className="text-zen-heading_2 zen-object-primary">{title}</h1>
                {description && <p className="text-zen-body_lg zen-object-tertiary">{description}</p>}
              </header>
              {toc && toc.length > 0 && (
                <div className="@4xl:hidden">
                  <OutlineNav items={toc} variant="collapsible" scrollRoot={scrollRoot} offsetTop={16} dataId={`${dataId}-toc-collapsed`} />
                </div>
              )}
              <div data-id={`${dataId}-content`} className="flex flex-col gap-6 text-zen-body_md zen-object-primary">
                {children}
              </div>
              {footer && <footer data-id={`${dataId}-footer`} className="border-t zen-border-neutral_pale pt-4">{footer}</footer>}
            </article>
            {toc && toc.length > 0 && (
              <aside data-id={`${dataId}-toc`} className="hidden w-56 shrink-0 @4xl:block">
                <div className="sticky top-0">
                  <OutlineNav items={toc} scrollRoot={scrollRoot} offsetTop={16} dataId={`${dataId}-toc-list`} />
                </div>
              </aside>
            )}
          </div>
        </div>
      </AppShell>
    </div>
  );
}
