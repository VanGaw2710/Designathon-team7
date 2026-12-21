'use client';

import { useState } from 'react';
import { ContextMenu, PopoverMenu } from '@zen/foundation/popover-menu/PopoverMenu';
import { ListItem } from '@zen/recipes/structure/list-item/ListItem';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { IconCopyLine, IconDotsHorizontalLine, IconEdit02Line, IconLogOut01Line, IconSettings01Line, IconShare01Line, IconTrashLine, IconUserLine } from '@zen/foundation/icon/icons';

export function Demo() {
  const [last, setLast] = useState('Chưa chọn');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ListItem
        leading={<Avatar src="/zen/avatars/9.webp" name="Đơn A1024" shape="square" />}
        title="Đơn #A1024 · ZEN Store"
        subtitle="Giao trước 18:00 hôm nay"
        trailing={
          <PopoverMenu
            label="Tuỳ chọn đơn"
            trigger={<IconButton icon={IconDotsHorizontalLine} label="Tuỳ chọn" level="flat" size="sm" />}
            groups={[
              [
                { id: 'edit', label: 'Sửa đơn', icon: IconEdit02Line, onSelect: () => setLast('Sửa đơn') },
                { id: 'copy', label: 'Sao chép mã', icon: IconCopyLine, shortcut: '⌘C', onSelect: () => setLast('Sao chép mã') },
                { id: 'share', label: 'Chia sẻ', description: 'Gửi link theo dõi đơn', icon: IconShare01Line, onSelect: () => setLast('Chia sẻ') },
              ],
              [{ id: 'delete', label: 'Huỷ đơn', icon: IconTrashLine, danger: true, onSelect: () => setLast('Huỷ đơn') }],
            ]}
            dataId="pm-demo"
          />
        }
      />
      <p className="px-3 text-zen-body_sm zen-object-tertiary" data-id="pm-demo-result">
        Vừa chọn: <span key={last} className="inline-block animate-zen-pop font-zen-medium zen-object-primary">{last}</span>
      </p>
    </div>
  );
}

export function Account() {
  return (
    <div className="flex h-72 w-full max-w-sm items-end rounded-zen-3xl zen-bg-layer-1 p-4">
      <PopoverMenu
        align="start"
        side="top"
        label="Tài khoản"
        trigger={
          <button type="button" className="pressable rounded-zen-pill" aria-label="Mở menu tài khoản">
            <Avatar src="/zen/avatars/4.webp" name="Mai" />
          </button>
        }
        groups={[
          [
            { id: 'profile', label: 'Hồ sơ', icon: IconUserLine, onSelect: () => {} },
            { id: 'settings', label: 'Cài đặt', icon: IconSettings01Line, onSelect: () => {} },
            { id: 'pro', label: 'Nâng cấp gói', description: 'Sắp ra mắt', disabled: true, onSelect: () => {} },
          ],
          [{ id: 'logout', label: 'Đăng xuất', icon: IconLogOut01Line, danger: true, onSelect: () => {} }],
        ]}
        dataId="pm-avatar"
      />
    </div>
  );
}

export function Context() {
  const [last, setLast] = useState('Chưa chọn');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ContextMenu
        label="Thao tác trên canvas"
        className="flex h-48 items-center justify-center rounded-zen-3xl border border-dashed zen-border-neutral_subtle zen-bg-layer-1 text-zen-body_md zen-object-tertiary"
        groups={[
          [
            { id: 'note', label: 'Thêm ghi chú', icon: IconEdit02Line, shortcut: 'N', onSelect: () => setLast('Thêm ghi chú') },
            { id: 'copy', label: 'Sao chép link màn', icon: IconCopyLine, shortcut: '⌘L', onSelect: () => setLast('Sao chép link màn') },
          ],
          [{ id: 'hide', label: 'Ẩn màn này', icon: IconTrashLine, danger: true, onSelect: () => setLast('Ẩn màn này') }],
        ]}
        dataId="pm-context"
      >
        Bấm chuột phải vào đây (hoặc Tab tới rồi Shift+F10)
      </ContextMenu>
      <p className="px-3 text-zen-body_sm zen-object-tertiary" data-id="pm-context-result">
        Vừa chọn: <span key={last} className="inline-block animate-zen-pop font-zen-medium zen-object-primary">{last}</span>
      </p>
    </div>
  );
}
