'use client';

import { useMemo, useRef, useState } from 'react';
import { SearchBar, type SearchSuggestion } from '@zen/recipes/ui/search-bar/SearchBar';
import { Kbd } from '@zen/foundation/kbd/Kbd';
import { IconFileDocLine, IconLightning01Line, IconReceiptLine, IconSunLine } from '@zen/foundation/icon/icons';

/* DỰNG — danh mục mock của ZEN Store */
const CATALOG: SearchSuggestion[] = [
  { id: 'solar-1', label: 'Tấm pin mặt trời 450W', category: 'Năng lượng', icon: IconSunLine },
  { id: 'solar-2', label: 'Bộ lưu điện mặt trời 5kWh', category: 'Năng lượng', icon: IconLightning01Line },
  { id: 've-1', label: 'Vé xe buýt điện tháng', category: 'Giao thông', icon: IconReceiptLine },
  { id: 've-2', label: 'Vé tàu metro 1 lượt', category: 'Giao thông', icon: IconReceiptLine },
  { id: 'dien-1', label: 'Hoá đơn điện tháng 10', category: 'Hoá đơn', icon: IconReceiptLine },
  { id: 'dien-2', label: 'Điện kế thông minh', category: 'Năng lượng', icon: IconLightning01Line },
];
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function Demo() {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const suggestions = useMemo(() => CATALOG.filter((c) => fold(c.label).includes(fold(q.trim()))).slice(0, 6), [q]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 pb-64">
      <SearchBar
        value={q}
        onChange={setQ}
        suggestions={suggestions}
        recentSearches={['pin mặt trời', 'vé metro']}
        onSelectSuggestion={(s) => setPicked(s.label)}
        onSubmit={(v) => setPicked(`Tìm "${v}"`)}
        placeholder="Tìm sản phẩm, vé, hoá đơn…"
        dataId="sb-demo"
      />
      {picked && (
        <p key={picked} className="animate-zen-fade-in text-zen-body_sm zen-object-tertiary" data-id="sb-demo-result">
          Đã chọn: <span className="font-zen-medium zen-object-primary">{picked}</span>
        </p>
      )}
    </div>
  );
}

export function States() {
  const [a, setA] = useState('');
  const [b, setB] = useState('pin mặt trời');
  const [c, setC] = useState('');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchBar size="lg" value={a} onChange={setA} placeholder="Size lg" dataId="sb-lg" />
      <SearchBar size="md" value={b} onChange={setB} loading placeholder="Size md · đang tải" dataId="sb-loading" />
      <SearchBar size="sm" value={c} onChange={setC} disabled placeholder="Size sm · disabled" dataId="sb-disabled" />
    </div>
  );
}

const DOCS = ['PRD — Bộ lọc tìm kiếm v3', 'Biên bản họp 12/12', 'Research Mobbin — bộ lọc', 'SAS — Thanh toán trả góp'];
const foldVi = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();

/** Tìm tài liệu trong panel: đang tìm → "Đang tìm…", không khớp → emptyText, slot cuối = Kbd phím tắt, persistKey giữ từ khoá khi đổi pane */
export function Results() {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<SearchSuggestion[]>([]);
  const seq = useRef(0);
  const change = (v: string) => {
    setQ(v);
    setLoading(true);
    setList([]);
    const n = ++seq.current;
    setTimeout(() => {
      if (n !== seq.current) return; /* bỏ kết quả của lần gõ cũ */
      setList(DOCS.filter((d) => v && foldVi(d).includes(foldVi(v))).map((d) => ({ id: d, label: d, icon: IconFileDocLine })));
      setLoading(false);
    }, 600);
  };
  return (
    <div className="w-[24rem] max-w-full" data-id="search-bar-results">
      <SearchBar
        value={q}
        onChange={change}
        suggestions={list}
        loading={loading}
        emptyText="Không có tài liệu khớp"
        trailing={<Kbd keys={['mod', 'K']} size="sm" />}
        persistKey="docs-demo"
        placeholder="Tìm tài liệu"
        dataId="search-bar-results-input"
      />
    </div>
  );
}
