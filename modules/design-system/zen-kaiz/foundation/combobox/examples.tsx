'use client';

import { useEffect, useState } from 'react';
import { Combobox, foldVi, type ComboboxOption } from '@zen/foundation/combobox/Combobox';
import { IconMarkerPin01Line } from '@zen/foundation/icon/icons';

// DỰNG: dữ liệu mẫu
const CITIES: ComboboxOption[] = [
  { value: 'hn', label: 'Hà Nội', group: 'Miền Bắc' },
  { value: 'hp', label: 'Hải Phòng', group: 'Miền Bắc' },
  { value: 'qn', label: 'Quảng Ninh', group: 'Miền Bắc' },
  { value: 'dn', label: 'Đà Nẵng', group: 'Miền Trung' },
  { value: 'hue', label: 'Huế', group: 'Miền Trung' },
  { value: 'kh', label: 'Khánh Hoà', group: 'Miền Trung', disabled: true, description: 'Tạm ngưng' },
  { value: 'hcm', label: 'TP. Hồ Chí Minh', group: 'Miền Nam' },
  { value: 'ct', label: 'Cần Thơ', group: 'Miền Nam' },
  { value: 'dna', label: 'Đồng Nai', group: 'Miền Nam' },
];
const PEOPLE: ComboboxOption[] = [
  { value: 'mai', label: 'Mai Trần', description: 'Product Owner' },
  { value: 'an', label: 'An Nguyễn', description: 'UX Designer' },
  { value: 'duc', label: 'Đức Lê', description: 'Frontend' },
  { value: 'linh', label: 'Linh Phạm', description: 'Backend' },
  { value: 'hoa', label: 'Hoà Võ', description: 'QA' },
];

export function Demo() {
  const [city, setCity] = useState<string>();
  return (
    <div className="w-full max-w-sm" data-id="combobox-demo">
      <Combobox label="Tỉnh / thành" required leadingIcon={IconMarkerPin01Line} options={CITIES} value={city} onChange={setCity} helpText='Gõ "da nang" (không dấu) để thử' dataId="combobox-demo-city" />
    </div>
  );
}

export function Multiple() {
  const [people, setPeople] = useState<string[]>(['mai']);
  return (
    <div className="w-full max-w-md" data-id="combobox-multiple">
      <Combobox label="Người phụ trách" multiple options={PEOPLE} value={people} onChange={setPeople} placeholder="Thêm người…" dataId="combobox-multiple-people" />
    </div>
  );
}

export function States() {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [found, setFound] = useState<ComboboxOption[]>(PEOPLE);
  /* Giả lập gọi API: 800ms sau mỗi lần gõ */
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      setFound(PEOPLE.filter((p) => foldVi(p.label).includes(foldVi(q))));
      setLoading(false);
    }, 800);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2" data-id="combobox-states">
      <Combobox label="Tìm qua API (loading)" options={found} loading={loading} onQueryChange={setQ} dataId="combobox-states-api" />
      <Combobox label="Không có kết quả" options={[]} emptyText="Chưa có tài liệu nào" dataId="combobox-states-empty" />
      <Combobox label="Lỗi" options={CITIES} error="Chọn tỉnh / thành nhận hàng" dataId="combobox-states-error" />
      <Combobox label="Disabled" options={CITIES} value="hn" disabled dataId="combobox-states-disabled" />
    </div>
  );
}
