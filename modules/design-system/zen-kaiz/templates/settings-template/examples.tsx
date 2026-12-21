'use client';

import { useState } from 'react';
import { SettingsTemplate } from '@zen/templates/settings-template/SettingsTemplate';
import { FormSection } from '@zen/recipes/structure/form/Form';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { TextField } from '@zen/foundation/input/Input';
import { Toggle } from '@zen/foundation/toggle/Toggle';
import { Button } from '@zen/foundation/button/Button';
import { IconBell01Line, IconBell01Solid, IconPaletteLine, IconPaletteSolid, IconUserLine, IconUserSolid } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const SECTIONS = [
  { id: 'profile', label: 'Hồ sơ', icon: IconUserLine, iconActive: IconUserSolid },
  { id: 'look', label: 'Giao diện', icon: IconPaletteLine, iconActive: IconPaletteSolid },
  { id: 'notify', label: 'Thông báo', icon: IconBell01Line, iconActive: IconBell01Solid },
];
const WIDTHS = { wide: 'w-[56rem]', narrow: 'w-[30rem]' } as const;

/** Trang cài đặt: cột mục · nội dung mục · thanh lưu hiện khi có thay đổi — khung hẹp cột mục thu thành icon */
export function Demo() {
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  const [section, setSection] = useState('profile');
  const [dirty, setDirty] = useState(false);
  const change = () => setDirty(true);
  return (
    <div className="flex max-w-full flex-col items-start gap-3" data-id="settings-template-demo">
      <Segmented value={w} onChange={(v) => setW(v as keyof typeof WIDTHS)} options={[{ value: 'wide', label: '56rem' }, { value: 'narrow', label: '30rem' }]} />
      <div className={`${WIDTHS[w]} max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale`}>
        <SettingsTemplate
          className="h-120"
          sections={SECTIONS}
          value={section}
          onValueChange={setSection}
          actions={
            dirty && (
              <div className="flex justify-end gap-2">
                <Button level="flat" size="sm" onClick={() => setDirty(false)} dataId="settings-template-demo-cancel">Huỷ</Button>
                <Button level="primary" size="sm" onClick={() => setDirty(false)} dataId="settings-template-demo-save">Lưu thay đổi</Button>
              </div>
            )
          }
          dataId="settings-template-demo-page"
        >
          {section === 'profile' && (
            <FormSection title="Thông tin" columns={2} dataId="settings-template-demo-profile">
              <TextField label="Họ tên" defaultValue="Văn Gấu" onChange={change} dataId="settings-template-demo-name" />
              <TextField label="Vai trò" defaultValue="PO kiêm designer" onChange={change} dataId="settings-template-demo-role" />
            </FormSection>
          )}
          {section === 'look' && (
            <FormSection title="Chế độ" dataId="settings-template-demo-look">
              <Toggle label="Giao diện tối" onChange={change} dataId="settings-template-demo-dark" />
              <Toggle label="Mật độ gọn" defaultChecked onChange={change} dataId="settings-template-demo-compact" />
            </FormSection>
          )}
          {section === 'notify' && (
            <FormSection title="Nhận thông báo khi" dataId="settings-template-demo-notify">
              <Toggle label="Có ghi chú QC mới" defaultChecked onChange={change} dataId="settings-template-demo-qc" />
              <Toggle label="Tài liệu gốc đổi" onChange={change} dataId="settings-template-demo-source" />
            </FormSection>
          )}
        </SettingsTemplate>
      </div>
    </div>
  );
}
