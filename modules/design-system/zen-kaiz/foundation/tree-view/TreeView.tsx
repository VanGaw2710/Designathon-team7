'use client';

import { useCallback, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconChevronRightLineSmall } from '@zen/foundation/icon/icons';

export type TreeNode = {
  id: string;
  label: ReactNode;
  /** Chuỗi để gõ tìm nhanh (type-ahead) khi label không phải chữ thuần */
  text?: string;
  icon?: IconGlyph;
  /** Nội dung cuối hàng: số đếm, Badge… */
  trailing?: ReactNode;
  disabled?: boolean;
  children?: TreeNode[];
};

export type TreeViewProps = {
  nodes: TreeNode[];
  /** Mục đang chọn (active) */
  value?: string;
  onValueChange?: (id: string, node: TreeNode) => void;
  /** Nhóm đang mở — truyền để điều khiển từ ngoài */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Bấm nhánh (có con) cũng chọn nó — tắt thì bấm nhánh chỉ mở / gấp */
  selectBranches?: boolean;
  size?: 'md' | 'sm';
  /** Tên cây cho trình đọc màn hình (vd "Mục lục tài liệu") */
  label: string;
  className?: string;
  dataId?: string;
};

type Flat = { node: TreeNode; level: number; parent?: string; hasKids: boolean };

/** Duyệt cây theo thứ tự hiển thị, chỉ đi vào nhánh đang mở */
function flatten(nodes: TreeNode[], open: Set<string>, level = 1, parent?: string, out: Flat[] = []) {
  for (const node of nodes) {
    const hasKids = !!node.children?.length;
    out.push({ node, level, parent, hasKids });
    if (hasKids && open.has(node.id)) flatten(node.children!, open, level + 1, node.id, out);
  }
  return out;
}

/** Đường từ gốc tới id (để mở sẵn nhánh cha của mục active) */
function pathTo(nodes: TreeNode[], id: string, trail: string[] = []): string[] | null {
  for (const n of nodes) {
    if (n.id === id) return trail;
    if (n.children) {
      const r = pathTo(n.children, id, [...trail, n.id]);
      if (r) return r;
    }
  }
  return null;
}

const SIZE = {
  md: { row: 'min-h-9 gap-2 pr-2 text-zen-body_md', indent: 'var(--zen-dm-20)', icon: 20 },
  sm: { row: 'min-h-8 gap-1.5 pr-2 text-zen-body_sm', indent: 'var(--zen-dm-16)', icon: 16 },
};

/**
 * Tree View — cây mở / gấp nhiều cấp (mục lục docs, cây file, cây layer). Theo mẫu WAI-ARIA tree:
 * ↑ ↓ đi giữa hàng đang hiện · → mở / vào con · ← gấp / về cha · Home / End · Enter / Space chọn · gõ chữ để nhảy tới mục.
 * Animation: chevron xoay `--transition-duration-zen-fast`, nhánh con fade-in khi mở, nền hàng đổi 200ms.
 */
export function TreeView({ nodes, value, onValueChange, expanded: expandedProp, defaultExpanded, onExpandedChange, selectBranches = false, size = 'md', label, className, dataId = 'tree-view' }: TreeViewProps) {
  const [openState, setOpenState] = useState<string[]>(() => [...new Set([...(defaultExpanded ?? []), ...((value && pathTo(nodes, value)) || [])])]);
  const openList = expandedProp ?? openState;
  const open = useMemo(() => new Set(openList), [openList]);
  const setOpen = useCallback(
    (next: string[]) => {
      if (expandedProp === undefined) setOpenState(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange],
  );
  const rows = useMemo(() => flatten(nodes, open), [nodes, open]);
  const [focusId, setFocusId] = useState<string | undefined>(value);
  const tabId = rows.some((r) => r.node.id === focusId) ? focusId : rows.find((r) => r.node.id === value)?.node.id ?? rows[0]?.node.id;
  const ref = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const s = SIZE[size];

  const focusRow = (id: string) => {
    setFocusId(id);
    ref.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`)?.focus();
  };
  const toggle = (id: string, to?: boolean) => {
    const isOpen = open.has(id);
    const want = to ?? !isOpen;
    if (want === isOpen) return;
    setOpen(want ? [...openList, id] : openList.filter((x) => x !== id));
  };
  const select = (r: Flat) => {
    if (r.node.disabled) return;
    if (r.hasKids && !selectBranches) return toggle(r.node.id);
    if (r.hasKids) toggle(r.node.id, true);
    onValueChange?.(r.node.id, r.node);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = rows.findIndex((r) => r.node.id === tabId);
    const r = rows[i];
    if (!r) return;
    const go = (j: number) => rows[j] && focusRow(rows[j].node.id);
    switch (e.key) {
      case 'ArrowDown':
        go(Math.min(i + 1, rows.length - 1));
        break;
      case 'ArrowUp':
        go(Math.max(i - 1, 0));
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(rows.length - 1);
        break;
      case 'ArrowRight':
        if (r.hasKids && !open.has(r.node.id)) toggle(r.node.id, true);
        else if (r.hasKids) go(i + 1);
        break;
      case 'ArrowLeft':
        if (r.hasKids && open.has(r.node.id)) toggle(r.node.id, false);
        else if (r.parent) focusRow(r.parent);
        break;
      case 'Enter':
      case ' ':
        select(r);
        break;
      default: {
        if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
        const now = Date.now();
        typed.current = { text: (now - typed.current.at < 500 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
        const name = (x: Flat) => (x.node.text ?? (typeof x.node.label === 'string' ? x.node.label : '')).toLowerCase();
        const order = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
        const hit = order.find((x) => name(x).startsWith(typed.current.text));
        if (hit) focusRow(hit.node.id);
        return;
      }
    }
    e.preventDefault();
  };

  return (
    <ul ref={ref} role="tree" aria-label={label} data-ds="TreeView" data-id={dataId} onKeyDown={onKeyDown} className={cn('flex flex-col gap-px', className)}>
      {rows.map((r) => {
        const { node } = r;
        const active = node.id === value;
        const isOpen = open.has(node.id);
        return (
          <li
            key={node.id}
            role="treeitem"
            data-node={node.id}
            data-id={`${dataId}-${node.id}`}
            aria-level={r.level}
            aria-expanded={r.hasKids ? isOpen : undefined}
            aria-selected={active}
            aria-disabled={node.disabled || undefined}
            tabIndex={node.id === tabId ? 0 : -1}
            onFocus={() => setFocusId(node.id)}
            onClick={() => select(r)}
            style={{ paddingLeft: `calc(${s.indent} * ${r.level - 1} + var(--zen-dm-4))` }}
            className={cn(
              'relative flex cursor-pointer items-center rounded-zen-md select-none',
              'transition-colors duration-(--transition-duration-zen-base) ease-zen-standard',
              s.row,
              r.level > 1 && 'animate-zen-fade-in',
              active ? 'zen-bg-selected font-zen-medium zen-object-primary' : 'zen-object-secondary hover:zen-bg-neutral_flat_hover',
              node.disabled && 'pointer-events-none opacity-50',
            )}
          >
            <span
              aria-hidden
              onClick={(e) => {
                if (!r.hasKids) return;
                e.stopPropagation();
                toggle(node.id);
              }}
              className={cn('flex shrink-0 items-center justify-center zen-object-tertiary', !r.hasKids && 'invisible')}
            >
              <Icon glyph={IconChevronRightLineSmall} size={s.icon} className={cn('transition-transform duration-(--transition-duration-zen-fast) ease-zen-standard', isOpen && 'rotate-90')} />
            </span>
            {node.icon && <Icon glyph={node.icon} size={s.icon} className={cn('shrink-0', active ? 'zen-object-brand-primary' : 'zen-object-tertiary')} />}
            <span className="min-w-0 flex-1 truncate py-1">{node.label}</span>
            {node.trailing && <span className="shrink-0 text-zen-body_sm zen-object-tertiary">{node.trailing}</span>}
          </li>
        );
      })}
    </ul>
  );
}
