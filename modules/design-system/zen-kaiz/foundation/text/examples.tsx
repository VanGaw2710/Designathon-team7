'use client';

import { Prose, Text, type TextTone, type TextVariant } from '@zen/foundation/text/Text';

/** Đầu trang tài liệu: tiêu đề · mô tả · dòng meta */
export function Demo() {
  return (
    <article className="flex w-[32rem] max-w-full flex-col gap-2" data-id="text-demo">
      <Text variant="caps" tone="accent">Tài liệu dự án</Text>
      <Text variant="heading-2" as="h2">PRD — Bộ lọc tìm kiếm v3</Text>
      <Text tone="light" lines={2}>
        Người mua lọc theo hãng, giá và tính năng trong một bảng trượt; kết quả cập nhật ngay khi chọn, không cần bấm Áp dụng. Bản này
        thay bộ lọc dạng trang riêng ở v2 và gộp hai bước chọn giá thành một thanh kéo.
      </Text>
      <Text variant="body-small" tone="light" tabular>Cập nhật 14/12/2026 · 12 phút đọc</Text>
    </article>
  );
}

const SCALE: { v: TextVariant; sample: string }[] = [
  { v: 'display', sample: 'Workspace' },
  { v: 'heading-1', sample: 'Tổng quan dự án' },
  { v: 'heading-2', sample: 'Flow viewer' },
  { v: 'heading-3', sample: 'Design System' },
  { v: 'heading-4', sample: 'Research' },
  { v: 'subheading', sample: 'Màn chi tiết sản phẩm' },
  { v: 'body-extra', sample: 'Chữ thân lớn cho đoạn mở đầu' },
  { v: 'body', sample: 'Chữ thân mặc định cho nội dung' },
  { v: 'body-small', sample: 'Chữ nhỏ cho ghi chú, meta' },
  { v: 'caption', sample: 'Chú thích dưới ảnh' },
  { v: 'caps', sample: 'Nhãn nhóm' },
];

export function Scale() {
  return (
    <div className="flex w-[36rem] max-w-full flex-col gap-3" data-id="text-scale">
      {SCALE.map((s) => (
        <div key={s.v} className="flex items-baseline gap-4">
          <code className="w-24 shrink-0 font-mono text-zen-body_sm zen-object-tertiary">{s.v}</code>
          <Text variant={s.v} as="span" truncate>
            {s.sample}
          </Text>
        </div>
      ))}
    </div>
  );
}

const TONES: TextTone[] = ['strongest', 'base', 'light', 'placeholder', 'disabled', 'accent', 'positive', 'negative', 'warning'];

export function Tones() {
  return (
    <div className="grid w-[32rem] max-w-full grid-cols-3 gap-3" data-id="text-tones">
      {TONES.map((t) => (
        <Text key={t} tone={t} weight="medium">
          {t}
        </Text>
      ))}
    </div>
  );
}

const MD = `## Mục tiêu
Giảm số bước từ **4 xuống 2** khi lọc theo giá. Xem [research Mobbin](#) để so cách làm của các app khác.

- Thanh kéo giá thay cho 2 ô nhập
- Chip hãng xếp theo lượt mua
- Kết quả cập nhật ngay, có \`aria-live\`

> Chốt 12/12: bỏ nút Áp dụng trên mobile.

| Chỉ số | v2 | v3 |
|---|---|---|
| Số bước | 4 | 2 |
| Thời gian lọc | 18s | 9s |

\`\`\`tsx
<RangeSlider min={0} max={50} step={1} />
\`\`\``;

/** Render markdown read-only — heading · list · link · code · bảng · trích dẫn */
export function ProseDemo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="text-prose">
      <Prose markdown={MD} dataId="text-prose-body" />
    </div>
  );
}
