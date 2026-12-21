'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { Kbd } from '@zen/foundation/kbd/Kbd';
import {
  IconFileDocLine,
  IconGrid01Line,
  IconLayoutLeftLine,
  IconMessagePlusCircleLine,
  IconMoon01Line,
  IconSearchMdLine,
  IconUploadCloudLine,
} from '@zen/foundation/icon/icons';
import { CommandPalette, type CommandGroup } from '@zen/recipes/ui/command-palette/CommandPalette';

function useGroups(log: (s: string) => void): CommandGroup[] {
  return [
    {
      id: 'go',
      label: 'Đi tới',
      items: [
        { id: 'overview', label: 'Tổng quan dự án', icon: IconLayoutLeftLine, shortcut: ['mod', '1'], keywords: ['overview', 'home'], onSelect: () => log('Đi tới Tổng quan') },
        { id: 'flow', label: 'Flow viewer', icon: IconGrid01Line, shortcut: ['mod', '2'], keywords: ['luồng', 'prototype'], onSelect: () => log('Đi tới Flow viewer') },
        { id: 'ds', label: 'Design System', description: 'DS ĐMX · ZEN Kaiz', icon: IconGrid01Line, shortcut: ['mod', '3'], onSelect: () => log('Đi tới Design System') },
      ],
    },
    {
      id: 'act',
      label: 'Thao tác',
      items: [
        { id: 'note', label: 'Thêm ghi chú QC', icon: IconMessagePlusCircleLine, shortcut: ['N'], keywords: ['annotate', 'comment'], onSelect: () => log('Thêm ghi chú') },
        { id: 'upload', label: 'Tải tài liệu lên', description: 'PRD, BRD, biên bản', icon: IconUploadCloudLine, onSelect: () => log('Tải tài liệu') },
        { id: 'theme', label: 'Đổi giao diện sáng / tối', icon: IconMoon01Line, shortcut: ['mod', 'shift', 'L'], keywords: ['dark mode', 'theme'], onSelect: () => log('Đổi theme') },
        { id: 'export', label: 'Xuất PDF', icon: IconFileDocLine, disabled: true, onSelect: () => {} },
      ],
    },
  ];
}

/** Bấm nút hoặc mod+K · gõ "tai lieu" (không dấu) · ↑ ↓ Enter · Esc đóng */
export function Demo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-start gap-3" data-id="command-palette-demo">
      <Button level="tertiary" leadingIcon={IconSearchMdLine} onClick={() => setOpen(true)} dataId="command-palette-demo-open">
        <span className="flex items-center gap-3">
          Tìm lệnh <Kbd keys={['mod', 'K']} size="sm" />
        </span>
      </Button>
      <span className="text-zen-body_sm zen-object-tertiary" data-id="command-palette-demo-log">
        Lệnh vừa chạy: {last}
      </span>
      <CommandPalette open={open} onOpenChange={setOpen} groups={useGroups(setLast)} dataId="command-palette-demo-palette" />
    </div>
  );
}

/** Đang tải (tìm server) + rỗng tuỳ chữ — không bắt phím tắt (hotkey=false) */
export function States() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-3" data-id="command-palette-states">
      <Button size="sm" level="tertiary" onClick={() => setOpen(true)} dataId="command-palette-states-open">
        Mở bản đang tải
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={[]}
        loading
        hotkey={false}
        placeholder="Tìm tài liệu trong dự án…"
        emptyText={(q) => (q ? `Không có tài liệu khớp "${q}"` : 'Gõ để tìm tài liệu')}
        dataId="command-palette-states-palette"
      />
    </div>
  );
}
