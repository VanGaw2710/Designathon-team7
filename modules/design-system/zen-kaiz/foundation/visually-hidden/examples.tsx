'use client';

import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconSearchMdLine, IconSettings01Line } from '@zen/foundation/icon/icons';
import { VisuallyHidden } from '@zen/foundation/visually-hidden/VisuallyHidden';

/** Skip link: bấm Tab khi đang ở khung này → nhãn "Bỏ qua tới nội dung" hiện ở góc trên trái */
export function Demo() {
  return (
    <div className="flex w-96 flex-col gap-3" data-id="visually-hidden-demo">
      <VisuallyHidden focusable href="#visually-hidden-demo-main" dataId="visually-hidden-demo-skip">
        Bỏ qua tới nội dung
      </VisuallyHidden>
      <p className="text-zen-body_sm zen-object-tertiary">Bấm vào đây rồi nhấn Tab — skip link hiện ở góc trên trái màn hình.</p>
      <div id="visually-hidden-demo-main" tabIndex={-1} className="rounded-zen-md border zen-border-neutral_pale p-4 text-zen-body_md zen-object-secondary">
        Nội dung chính
      </div>
    </div>
  );
}

/** Nhãn chỉ trình đọc màn hình nghe được: số chưa đọc, tiêu đề vùng */
export function Usage() {
  return (
    <div className="flex items-center gap-6" data-id="visually-hidden-usage">
      <IconButton icon={IconSearchMdLine} label="Tìm trong workspace" level="flat" dataId="visually-hidden-usage-search" />
      <IconButton icon={IconSettings01Line} label="Cài đặt" level="flat" dataId="visually-hidden-usage-settings" />
      <span className="inline-flex items-center gap-1 text-zen-body_md zen-object-secondary" data-id="visually-hidden-usage-count">
        Ghi chú <span className="rounded-zen-pill zen-bg-brand-primary px-1.5 text-zen-caption zen-object-onbrand">3</span>
        <VisuallyHidden>chưa xử lý</VisuallyHidden>
      </span>
    </div>
  );
}
