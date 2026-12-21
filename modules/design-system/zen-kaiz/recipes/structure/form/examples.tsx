'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { SelectField, TextArea, TextField } from '@zen/foundation/input/Input';
import { Toggle } from '@zen/foundation/toggle/Toggle';
import { Form, FormActions, FormFull, FormSection, type FormErrorItem } from '@zen/recipes/structure/form/Form';

/** Cài đặt dự án: 2 section, section đầu 2 cột (khung hẹp tự về 1 cột). Bấm Lưu khi trống → tóm tắt lỗi, bấm dòng lỗi nhảy tới ô */
export function Demo() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [ds, setDs] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrorItem[]>([]);
  const [saved, setSaved] = useState(false);
  const err = (id: string) => errors.find((e) => e.fieldId === id)?.message;

  const submit = () => {
    const next: FormErrorItem[] = [];
    if (!name.trim()) next.push({ fieldId: 'form-demo-name', message: 'Nhập tên dự án' });
    if (!/^[A-Z0-9-]{2,12}$/.test(code)) next.push({ fieldId: 'form-demo-code', message: 'Mã dự án 2–12 ký tự: chữ in hoa, số, gạch ngang' });
    setErrors(next);
    setSaved(next.length === 0);
  };

  return (
    <div className="w-[40rem] max-w-full rounded-zen-lg border zen-border-neutral_pale zen-bg-layer-2 p-6" data-id="form-demo-wrap">
      <Form
        title="Cài đặt dự án"
        description="Thông tin hiện ở tab Tổng quan và tên thư mục khi dựng repo."
        errors={errors}
        onSubmit={submit}
        dataId="form-demo"
        actions={
          <FormActions dataId="form-demo-actions">
            <Button type="button" level="tertiary" onClick={() => { setName(''); setCode(''); setErrors([]); setSaved(false); }}>
              Huỷ
            </Button>
            <Button type="submit" level="primary" dataId="form-demo-submit">
              {saved ? 'Đã lưu' : 'Lưu'}
            </Button>
          </FormActions>
        }
      >
        <FormSection title="Thông tin chung" columns={2} dataId="form-demo-general">
          <TextField id="form-demo-name" label="Tên dự án" required value={name} onChange={(e) => setName(e.target.value)} error={err('form-demo-name')} dataId="form-demo-name" />
          <TextField id="form-demo-code" label="Mã dự án" required helpText="Dùng cho nhánh Git" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} error={err('form-demo-code')} dataId="form-demo-code" />
          <SelectField
            label="Design System"
            value={ds}
            onChange={setDs}
            options={[
              { value: 'dmx', label: 'ĐMX' },
              { value: 'zen', label: 'ZEN Kaiz' },
              { value: 'ios', label: 'iOS' },
            ]}
            dataId="form-demo-ds"
          />
          <TextField label="Port dev" value="4190" readOnly dataId="form-demo-port" />
          <FormFull>
            <TextArea label="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} autoResize minRows={2} maxRows={5} dataId="form-demo-note" />
          </FormFull>
        </FormSection>
        <FormSection title="Thông báo" description="Gửi khi có ghi chú QC mới." dataId="form-demo-notify">
          <Toggle label="Nhắc khi có ghi chú QC chưa xử lý" defaultChecked dataId="form-demo-toggle" />
        </FormSection>
      </Form>
    </div>
  );
}

/** Khung hẹp (20rem — panel / Drawer): 1 cột, nút xếp dọc full-width, nút chính trên cùng */
export function Narrow() {
  return (
    <div className="w-80 rounded-zen-lg border zen-border-neutral_pale zen-bg-layer-2 p-4" data-id="form-narrow-wrap">
      <Form
        title="Thêm ghi chú"
        dataId="form-narrow"
        actions={
          <FormActions>
            <Button type="button" level="tertiary">Huỷ</Button>
            <Button type="submit" level="primary">Thêm</Button>
          </FormActions>
        }
      >
        <FormSection columns={2}>
          <TextField label="Tiêu đề" dataId="form-narrow-title" />
          <TextField label="Người nhận" dataId="form-narrow-to" />
        </FormSection>
      </Form>
    </div>
  );
}

/** Vị trí nút: end (mặc định) · between · start */
export function Actions() {
  return (
    <div className="flex w-[36rem] max-w-full flex-col gap-6" data-id="form-actions">
      {(['end', 'between', 'start'] as const).map((a) => (
        <div key={a} className="@container">
          <FormActions align={a} dataId={`form-actions-${a}`}>
            {a === 'between' && <Button type="button" level="flat">Xoá dự án</Button>}
            <div className="flex gap-2">
              <Button type="button" level="tertiary">Huỷ</Button>
              <Button type="button" level="primary">Lưu</Button>
            </div>
          </FormActions>
        </div>
      ))}
    </div>
  );
}
