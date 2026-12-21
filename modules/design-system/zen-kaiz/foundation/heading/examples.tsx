'use client';

import { Heading } from '@zen/foundation/heading/Heading';

/** Tiêu đề có neo: rê chuột vào tiêu đề → nút link hiện, bấm để chép link tới mục */
export function Demo() {
  return (
    <div className="flex w-[28rem] flex-col gap-4" data-id="heading-demo">
      <Heading level={2} id="heading-demo-pham-vi" anchor description="Những gì bản phát hành 1.2 làm và không làm." dataId="heading-demo-title">
        Phạm vi phát hành
      </Heading>
      <Heading level={3} id="heading-demo-ngoai-pham-vi" anchor dataId="heading-demo-sub">
        Ngoài phạm vi
      </Heading>
    </div>
  );
}

/** Cấp 1–6 với cỡ mặc định */
export function Levels() {
  return (
    <div className="flex flex-col gap-3" data-id="heading-levels">
      {([1, 2, 3, 4, 5, 6] as const).map((l) => (
        <Heading key={l} level={l} dataId={`heading-levels-h${l}`}>
          Tiêu đề cấp {l}
        </Heading>
      ))}
    </div>
  );
}

/** Cấp tách khỏi cỡ: h2 nhỏ trong panel hẹp · h3 cỡ lớn ở trang landing */
export function Sizes() {
  return (
    <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3" data-id="heading-sizes">
      {(['display', 'xl', 'lg', 'md', 'sm', 'xs'] as const).map((s) => (
        <span key={s} className="contents">
          <code className="font-mono text-zen-body_sm zen-object-tertiary">h2 · size={s}</code>
          <Heading level={2} size={s} truncate dataId={`heading-sizes-${s}`}>
            Tổng quan dự án
          </Heading>
        </span>
      ))}
    </div>
  );
}
