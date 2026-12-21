'use client';

import { useState } from 'react';
import { ListItem } from '@zen/recipes/structure/list-item/ListItem';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckCircleSolid, IconChevronRightLineSmall, IconDotsVerticalLine, IconMessageChatCircleSolid } from '@zen/foundation/icon/icons';

const STORES = [
  { id: 'q1', name: 'ZEN Store Nguyễn Huệ', addr: '45 Nguyễn Huệ, Q.1 · còn 12 máy', img: '/zen/avatars/15.webp' },
  { id: 'q3', name: 'ZEN Store Cách Mạng Tháng 8', addr: '256 CMT8, Q.3 · còn 4 máy', img: '/zen/avatars/16.webp' },
  { id: 'td', name: 'ZEN Store Thủ Đức', addr: '12 Võ Văn Ngân · còn 7 máy', img: '/zen/avatars/17.webp' },
];

export function Demo() {
  const [picked, setPicked] = useState('q1');
  return (
    <div className="w-full max-w-md" role="radiogroup" aria-label="Chọn cửa hàng nhận máy">
      {STORES.map((s) => (
        <ListItem
          key={s.id}
          dataId={`store-${s.id}`}
          selected={picked === s.id}
          onClick={() => setPicked(s.id)}
          leading={<Avatar src={s.img} name={s.name} />}
          title={s.name}
          subtitle={s.addr}
          trailing={picked === s.id ? <Icon glyph={IconCheckCircleSolid} className="animate-zen-pop zen-object-brand-primary" /> : <Icon glyph={IconChevronRightLineSmall} className="zen-object-tertiary" />}
        />
      ))}
    </div>
  );
}

export function States() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ListItem leading={<Avatar src="/zen/avatars/18.webp" name="Mai" />} title="Default" subtitle="Neutral/Flat" />
      <ListItem leading={<Avatar src="/zen/avatars/19.webp" name="Tùng" />} title="Hover (rê chuột)" subtitle="Neutral/Flat/Hover" onClick={() => {}} />
      <ListItem leading={<Avatar src="/zen/avatars/20.webp" name="Ngân" />} title="Selected" subtitle="Active/Accent/Subtle" selected />
    </div>
  );
}

export function Slots() {
  return (
    <div className="flex w-full max-w-md flex-col">
      <ListItem leading={<Avatar name="Chăm sóc khách hàng" tone="green" />} title="Chăm sóc khách hàng" subtitle="Đang trực tuyến · phản hồi 2 phút" trailing={<IconButton icon={IconMessageChatCircleSolid} label="Nhắn tin" level="secondary" size="sm" />} />
      <ListItem leading={<Avatar src="/zen/avatars/21.webp" name="Đơn #A1024" shape="square" />} title="Đơn #A1024 · iPhone 17 Pro" subtitle="Giao trước 18:00 hôm nay" trailing={<span className="text-zen-body_md font-zen-semibold">32.990.000đ</span>} />
      <ListItem title="Chỉ có chữ" subtitle="Không có slot đầu" trailing={<IconButton icon={IconDotsVerticalLine} label="Tuỳ chọn" level="flat" size="sm" />} />
    </div>
  );
}
