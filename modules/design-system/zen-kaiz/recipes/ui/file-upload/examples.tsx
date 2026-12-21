'use client';

import { useEffect, useRef, useState } from 'react';
import { FileUpload, type UploadItem } from '@zen/recipes/ui/file-upload/FileUpload';

/** Giả lập upload: tăng 10% mỗi 200ms, file tên có "loi" thì hỏng ở 60% */
function useFakeUpload(initial: UploadItem[] = []) {
  const [items, setItems] = useState<UploadItem[]>(initial);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const run = (id: string, fail: boolean) => {
    timers.current[id] = setInterval(() => {
      setItems((list) =>
        list.map((it) => {
          if (it.id !== id || it.status !== 'uploading') return it;
          const p = (it.progress ?? 0) + 10;
          if (fail && p >= 60) {
            clearInterval(timers.current[id]);
            return { ...it, status: 'error', error: 'Mất kết nối khi tải lên' };
          }
          if (p >= 100) {
            clearInterval(timers.current[id]);
            return { ...it, status: 'done', progress: 100 };
          }
          return { ...it, progress: p };
        }),
      );
    }, 200);
  };
  useEffect(() => () => Object.values(timers.current).forEach(clearInterval), []);
  return {
    items,
    onAdd: (files: File[]) => {
      const add = files.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, size: f.size, status: 'uploading' as const, progress: 0 }));
      setItems((l) => [...l, ...add]);
      add.forEach((a) => run(a.id, /loi/i.test(a.name)));
    },
    onRetry: (id: string) => {
      setItems((l) => l.map((it) => (it.id === id ? { ...it, status: 'uploading', progress: 0, error: undefined } : it)));
      run(id, false);
    },
    onRemove: (id: string) => {
      clearInterval(timers.current[id]);
      setItems((l) => l.filter((it) => it.id !== id));
    },
  };
}

/** Tải tài liệu dự án: kéo thả hoặc Chọn file — tên có "loi" sẽ lỗi ở 60%, bấm Thử lại */
export function Demo() {
  const up = useFakeUpload();
  return (
    <div className="w-[28rem]" data-id="file-upload-demo">
      <FileUpload label="Tài liệu dự án" accept=".pdf,.md,.docx,image/*" maxSize={10 * 1024 * 1024} maxFiles={5} {...up} dataId="file-upload-demo-field" />
    </div>
  );
}

/** Mọi trạng thái hàng: đang tải (rõ % / không rõ %) · xong · lỗi + Thử lại */
export function States() {
  const up = useFakeUpload([
    { id: 'a', name: 'PRD-gio-hang-v3.pdf', size: 2_400_000, status: 'uploading', progress: 45 },
    { id: 'b', name: 'bien-ban-hop-12-11.md', size: 12_800, status: 'uploading' },
    { id: 'c', name: 'flow-thanh-toan.png', size: 845_000, status: 'done', progress: 100 },
    { id: 'd', name: 'research-phong-van-khach-hang-dot-2-ban-day-du.docx', size: 5_300_000, status: 'error', error: 'Máy chủ từ chối (413)' },
  ]);
  return (
    <div className="w-[28rem]" data-id="file-upload-states">
      <FileUpload accept=".pdf,.md" {...up} dataId="file-upload-states-field" />
    </div>
  );
}

/** Bản nút gọn (vẫn thả được lên nút) · 1 file · disabled */
export function Variants() {
  const one = useFakeUpload();
  return (
    <div className="flex w-[28rem] flex-col gap-6" data-id="file-upload-variants">
      <FileUpload variant="button" label="Ảnh bìa" accept="image/*" multiple={false} maxSize={2 * 1024 * 1024} {...one} dataId="file-upload-variants-button" />
      <FileUpload label="Khoá (chưa có quyền)" items={[]} onAdd={() => {}} disabled dataId="file-upload-variants-disabled" />
    </div>
  );
}
