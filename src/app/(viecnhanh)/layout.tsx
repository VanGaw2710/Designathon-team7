// Route mỏng — app Việc Nhanh (viecnhanh-prototype/) chạy cùng origin với workspace để Flow viewer nạp được. Sửa giao diện ở viecnhanh-prototype/src.
import type { ReactNode } from 'react';
import AppLayout from '@vn/app/layout';
import { UiAnnotate } from '@zen/snowflake/workspace/ui-annotate/UiAnnotate';

export { metadata, viewport } from '@vn/app/layout';

/** Kèm UI Annotate để mở thẳng app vẫn ghi chú QC được. Mặc định tắt: Alt+Shift+H hoặc `?annotate=1`. Trong iframe Flow viewer nó tự đứng ngoài. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AppLayout>
      {children}
      <UiAnnotate />
    </AppLayout>
  );
}
