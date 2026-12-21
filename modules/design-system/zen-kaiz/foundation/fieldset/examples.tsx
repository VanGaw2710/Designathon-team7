'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { Fieldset } from '@zen/foundation/fieldset/Fieldset';
import { Radio, RadioGroup } from '@zen/foundation/radio/Radio';

const KENH = ['Email', 'Slack', 'Thông báo trong app'];

/** Lỗi cấp nhóm: bấm Lưu khi chưa chọn kênh nào */
export function Demo() {
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  return (
    <div className="flex w-96 flex-col gap-4" data-id="fieldset-demo">
      <Fieldset legend="Kênh nhận thông báo" description="Chọn ít nhất 1 kênh." required error={error} dataId="fieldset-demo-kenh">
        {KENH.map((k) => (
          <Checkbox
            key={k}
            label={k}
            checked={picked.includes(k)}
            onChange={(e) => {
              setPicked((p) => (e.target.checked ? [...p, k] : p.filter((x) => x !== k)));
              setError(undefined);
            }}
          />
        ))}
      </Fieldset>
      <div>
        <Button size="sm" onClick={() => setError(picked.length ? undefined : 'Chưa chọn kênh nào')} dataId="fieldset-demo-save">
          Lưu
        </Button>
      </div>
    </div>
  );
}

/** Ngang / dọc · disabled cả nhóm · ẩn legend */
export function Variants() {
  const [v, setV] = useState('tuan');
  return (
    <div className="flex w-[30rem] flex-col gap-8" data-id="fieldset-variants">
      <Fieldset legend="Chu kỳ báo cáo" direction="horizontal" dataId="fieldset-variants-horizontal">
        <RadioGroup value={v} onChange={setV} orientation="horizontal">
          <Radio value="ngay" label="Ngày" />
          <Radio value="tuan" label="Tuần" />
          <Radio value="thang" label="Tháng" />
        </RadioGroup>
      </Fieldset>
      <Fieldset legend="Quyền xem (chỉ chủ dự án đổi được)" disabled dataId="fieldset-variants-disabled">
        <Checkbox label="Xem tài liệu" defaultChecked />
        <Checkbox label="Xem prototype" />
      </Fieldset>
      <Fieldset legend="Bộ lọc trạng thái" hideLegend direction="horizontal" dataId="fieldset-variants-hidden">
        <Checkbox label="Đang dựng" defaultChecked />
        <Checkbox label="Chờ duyệt" />
        <Checkbox label="Đã chốt" />
      </Fieldset>
    </div>
  );
}
