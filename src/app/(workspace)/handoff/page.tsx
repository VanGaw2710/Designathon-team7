import type { Metadata } from 'next';
import Link from 'next/link';
import { HandoffMap } from '@/components/handoff/HandoffMap';

export const metadata: Metadata = { title: 'Sơ đồ cổng bàn giao' };

/** [BTCK] Trang giải thích luồng cổng bàn giao — mở từ khối Cổng bàn giao (tab Tổng quan). Không thêm tab rail (luật 5 tab). */
export default function HandoffPage() {
  return (
    <main data-id="handoff-content" className="-my-3 min-w-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-4 py-3">
        <div className="flex flex-col gap-1">
          <Link data-id="handoff-back" href="/overview" className="self-start text-zen-body_sm zen-object-link underline-offset-2 hover:underline">
            Về Tổng quan
          </Link>
          <h1 data-id="handoff-title" className="text-zen-heading_4 font-zen-bold zen-object-primary">
            Sơ đồ cổng bàn giao
          </h1>
          <p data-id="handoff-intro" className="text-zen-body_md zen-object-secondary">
            Người viết tài liệu như cũ, AI chỉ suy luận ở 1 chỗ (khung tím), kết quả hiện ở Tổng quan và quay về đúng người phải làm. Bấm 1 node để xem nó là gì và nối với đâu.
          </p>
        </div>
        <HandoffMap />
      </div>
    </main>
  );
}
