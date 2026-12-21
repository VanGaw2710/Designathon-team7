'use client';

import { useState } from 'react';
import { TextField, SelectField, TextArea } from '@zen/foundation/input/Input';
import { Button } from '@zen/foundation/button/Button';
import { IconMarkerPin01Line, IconSearchMdLine, IconTruckLine, IconMail01Line, IconUserLine } from '@zen/foundation/icon/icons';

// DỰNG: danh sách tỉnh/thành mẫu
const CITIES = [
  { value: 'hcm', label: 'TP. Hồ Chí Minh', description: 'Giao nhanh 2 giờ' },
  { value: 'hn', label: 'Hà Nội', description: 'Giao nhanh 2 giờ' },
  { value: 'dn', label: 'Đà Nẵng' },
  { value: 'ct', label: 'Cần Thơ' },
  { value: 'hp', label: 'Hải Phòng', disabled: true, description: 'Tạm ngưng giao' },
];

export function Demo() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [city, setCity] = useState<string>();
  const [note, setNote] = useState('');
  const phoneError = touched && !/^0\d{9}$/.test(phone) ? 'Số điện thoại cần 10 số, bắt đầu bằng 0' : undefined;
  return (
    <form className="flex w-full max-w-md flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setTouched(true); }} data-id="checkout-address">
      <TextField label="Họ và tên" required placeholder="Nguyễn Văn A" leadingIcon={IconUserLine} value={name} onChange={(e) => setName(e.target.value)} clearable onClear={() => setName('')} dataId="checkout-address-name" />
      <TextField
        label="Số điện thoại"
        required
        prefix="+84"
        inputMode="tel"
        placeholder="0901 234 567"
        value={phone}
        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
        onBlur={() => setTouched(true)}
        error={phoneError}
        success={touched && !phoneError ? 'Hợp lệ' : undefined}
        dataId="checkout-address-phone"
      />
      <SelectField label="Tỉnh / Thành phố" required leadingIcon={IconMarkerPin01Line} options={CITIES} value={city} onChange={setCity} placeholder="Chọn tỉnh/thành" dataId="checkout-address-city" />
      <TextArea label="Ghi chú cho người giao" placeholder="Vd: gọi trước 15 phút" maxLength={120} showCount value={note} onChange={(e) => setNote(e.target.value)} dataId="checkout-address-note" />
      <Button type="submit" size="lg" block>Tiếp tục</Button>
    </form>
  );
}

export function States() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField label="Default" placeholder="Nhập nội dung" />
      <TextField label="Inputted" defaultValue="ZEN Store" />
      <TextField label="Read-only" value="DH-2026-001245" readOnly />
      <TextField label="Disabled" placeholder="Không chỉnh được" disabled />
      <TextField label="Error" defaultValue="abc@" error="Email chưa đúng định dạng" leadingIcon={IconMail01Line} />
      <TextField label="Success" defaultValue="0901234567" success="Số điện thoại hợp lệ" />
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <TextField size="sm" placeholder="Small · 32" aria-label="Small" />
      <TextField size="md" placeholder="Medium · 40" aria-label="Medium" />
      <TextField size="lg" placeholder="Large · 48" aria-label="Large" />
      <TextField size="xl" placeholder="XLarge · 56" aria-label="XLarge" />
    </div>
  );
}

export function Types() {
  const [ship, setShip] = useState('std');
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField placeholder="Tìm sản phẩm, thương hiệu…" leadingIcon={IconSearchMdLine} aria-label="Tìm kiếm" />
      <TextField label="Giá tối đa" suffix="đ" inputMode="numeric" defaultValue="15.000.000" />
      <TextField label="Mật khẩu" type="password" defaultValue="zenkaiz2026" />
      <SelectField
        label="Vận chuyển"
        value={ship}
        onChange={setShip}
        options={[
          { value: 'std', label: 'Tiêu chuẩn', description: '3–5 ngày · Miễn phí', icon: IconTruckLine },
          { value: 'fast', label: 'Hoả tốc', description: '2 giờ · 30.000đ', icon: IconTruckLine },
        ]}
      />
      <TextArea label="Đánh giá sản phẩm" placeholder="Chia sẻ trải nghiệm của bạn" size="sm" className="sm:col-span-2" />
    </div>
  );
}

// DỰNG: phòng ban mẫu cho Select nhiều + nhóm
const TEAMS = [
  { value: 'po', label: 'Product Owner', group: 'Sản phẩm' },
  { value: 'ux', label: 'UX Designer', group: 'Sản phẩm' },
  { value: 'fe', label: 'Frontend', group: 'Kỹ thuật' },
  { value: 'be', label: 'Backend', group: 'Kỹ thuật' },
  { value: 'qa', label: 'QA', group: 'Kỹ thuật', disabled: true, description: 'Đã đủ người' },
];

export function SelectMulti() {
  const [one, setOne] = useState<string>();
  const [many, setMany] = useState<string[]>(['po']);
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <SelectField label="Vai trò (chọn 1, có nhóm)" options={TEAMS} value={one} onChange={setOne} dataId="input-select-group" />
      <SelectField label="Người duyệt (chọn nhiều)" multiple options={TEAMS} value={many} onChange={setMany} helpText="Chọn từ 3 người trở lên sẽ gộp thành số đếm" dataId="input-select-multi" />
    </div>
  );
}

export function TextAreaRows() {
  const [a, setA] = useState('');
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <TextArea label="Tự giãn 2 → 6 dòng" autoResize minRows={2} maxRows={6} placeholder="Gõ nhiều dòng để thấy ô cao dần…" value={a} onChange={(e) => setA(e.target.value)} dataId="input-area-auto" />
      <TextArea label="Cố định, không kéo" resize="none" placeholder="Ghi chú ngắn" dataId="input-area-fixed" />
      <TextArea label="Lỗi" error="Nội dung không được để trống" dataId="input-area-error" />
      <TextArea label="Disabled" disabled value="Không sửa được" dataId="input-area-disabled" />
    </div>
  );
}
