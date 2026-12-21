/**
 * Dữ liệu panel "Thông tin luồng" (FlowInfoPanel) — flow/[flow]/layout.tsx (chung trang Tổng quan + trang màn).
 * Thân flow.md theo khung TEMPLATE.md, markdown render ở server · docs → drawer tài liệu.
 */
import { marked } from 'marked';
import { flowInfoSections, type Flow } from '@/lib/store/flows';
import type { LibraryItem } from '@/lib/store/project';
import { flowFile } from '@/lib/store/root';

export function flowInfo(flow: Flow, library: LibraryItem[]) {
  const docById = new Map(library.map((d) => [d.id, d]));
  return {
    flowTitle: flow.title,
    stateCount: flow.states.length,
    file: flowFile(flow.id),
    sections: flowInfoSections(flow).map((s) => ({ key: s.key, title: s.title, html: s.markdown ? marked.parse(s.markdown, { async: false }) : '' })),
    // id không có trong library.md → vẫn hiện id để thấy chỗ sai (ws_check báo lỗi)
    docs: flow.docs.map((id) => {
      const d = docById.get(id);
      return d ? { id, title: d.title, type: d.type, href: d.href } : { id, title: id, type: '', href: '', missing: true };
    }),
  };
}
