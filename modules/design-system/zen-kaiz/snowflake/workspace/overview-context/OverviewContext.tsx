/**
 * DỰNG — khung "Context dự án" (wireframe Frame 1): thân context/project.md render markdown ở server.
 * Bảng (vd "Người liên quan") trải full chiều ngang khung — zen-prose để table `display: block` nên co theo nội dung.
 * 2026-11-22 (user): bỏ tiêu đề "Context dự án" — heading trong project.md đã đủ; nhãn cho trình đọc màn hình giữ ở aria-label.
 */
import { marked } from 'marked';

export type OverviewContextProps = { markdown: string; dataId?: string };

export function OverviewContext({ markdown, dataId = 'overview-context' }: OverviewContextProps) {
  const html = marked.parse(markdown, { async: false });
  return (
    <section data-id={dataId} id="context" aria-label="Context dự án" className="flex min-w-0 flex-col gap-3 ws-float p-(--zen-space-inset_xl)">
      {markdown ? (
        <div data-id={`${dataId}-body`} className="zen-prose text-zen-body_md [&_table]:table [&_table]:w-full" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <p data-id={`${dataId}-empty`} className="text-zen-body_md zen-object-tertiary">
          Chưa có nội dung — viết vào phần thân <code>context/project.md</code>.
        </p>
      )}
    </section>
  );
}
