/** Nhãn tab của rail (D4: 4 tab khung + tab `writing` UX Writing, mọi repo — user chốt 2026-12-16) — 1 nguồn cho rail (WorkspaceRail) + đầu side panel (v3, 2026-11-29: tiêu đề panel = tên tab, dòng phụ = tên dự án).
 *  File thường (không 'use client') → server component đọc được giá trị */
export type TabId = 'overview' | 'flow' | 'design-system' | 'research' | 'writing';

export const TAB_LABEL: Record<TabId, string> = {
  overview: 'Tổng quan dự án',
  flow: 'Flow viewer',
  'design-system': 'Design System',
  research: 'Research',
  writing: 'UX Writing',
};
