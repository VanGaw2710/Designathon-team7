'use client';

import { useState } from 'react';
import { TreeView, type TreeNode } from '@zen/foundation/tree-view/TreeView';
import { Badge } from '@zen/foundation/badge/Badge';
import { IconFileCodeLine, IconFileDocLine, IconFolderLine, IconFramerLine, IconLayoutGrid01Line, IconSquareLine, IconType01Line } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const DOCS: TreeNode[] = [
  { id: 'start', label: 'Bắt đầu', children: [
    { id: 'intro', label: 'Giới thiệu' },
    { id: 'install', label: 'Cài đặt' },
  ] },
  { id: 'foundation', label: 'Foundation', children: [
    { id: 'color', label: 'Màu' },
    { id: 'type', label: 'Chữ' },
    { id: 'motion', label: 'Chuyển động', trailing: <Badge size="sm" tone="accent" variant="subtle">Mới</Badge> },
  ] },
  { id: 'components', label: 'Components', children: [
    { id: 'input-group', label: 'Nhập liệu', children: [
      { id: 'combobox', label: 'Combobox' },
      { id: 'select', label: 'Select' },
      { id: 'textarea', label: 'Textarea', disabled: true },
    ] },
    { id: 'overlay', label: 'Lớp phủ', children: [
      { id: 'drawer', label: 'Drawer' },
      { id: 'popover', label: 'Popover' },
    ] },
  ] },
];

/** Mục lục docs — mục active tự mở sẵn nhánh cha */
export function Demo() {
  const [value, setValue] = useState('drawer');
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-id="tree-view-demo">
      <div className="w-64 rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2 p-2">
        <TreeView nodes={DOCS} value={value} onValueChange={setValue} label="Mục lục tài liệu" dataId="tree-view-demo-tree" />
      </div>
      <p className="text-zen-body_sm zen-object-tertiary" data-id="tree-view-demo-value">
        Đang xem: {value} — Tab vào cây, ↑ ↓ ← → để đi, Enter để chọn, gõ chữ đầu để nhảy.
      </p>
    </div>
  );
}

const FILES: TreeNode[] = [
  { id: 'src', label: 'src', icon: IconFolderLine, children: [
    { id: 'app', label: 'app', icon: IconFolderLine, children: [
      { id: 'page', label: 'page.tsx', icon: IconFileCodeLine },
      { id: 'layout', label: 'layout.tsx', icon: IconFileCodeLine },
    ] },
    { id: 'readme', label: 'README.md', icon: IconFileDocLine },
  ] },
];

const LAYERS: TreeNode[] = [
  { id: 'frame', label: 'Trang chủ', icon: IconFramerLine, trailing: '390', children: [
    { id: 'header', label: 'Header', icon: IconLayoutGrid01Line, children: [
      { id: 'logo', label: 'Logo', icon: IconSquareLine },
      { id: 'title', label: 'Tiêu đề', icon: IconType01Line },
    ] },
    { id: 'body', label: 'Nội dung', icon: IconLayoutGrid01Line },
  ] },
];

/** Có icon + chọn được cả nhánh (cây file, cây layer) · size md và sm */
export function WithIcons() {
  const [file, setFile] = useState('page');
  const [layer, setLayer] = useState('header');
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-4" data-id="tree-view-icons">
      <div className="rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2 p-2">
        <TreeView nodes={FILES} value={file} onValueChange={setFile} label="Cây file" dataId="tree-view-files" />
      </div>
      <div className="rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2 p-2">
        <TreeView nodes={LAYERS} value={layer} onValueChange={setLayer} selectBranches size="sm" label="Cây layer" defaultExpanded={['frame', 'header']} dataId="tree-view-layers" />
      </div>
    </div>
  );
}
