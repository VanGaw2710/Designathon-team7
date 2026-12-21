/**
 * Cả bộ icon ZEN (1.585 glyph) cho chế độ Asset (PLAN §5.11 B) — file DUY NHẤT (ngoài docs Iconography) được `import * as icons` ở client.
 * next.config.ts thêm file này vào luật `?all` → bản đủ chỉ nằm ở chunk trang /design-system/asset; bản chính vẫn tree-shake ở mọi route khác.
 * CHỈ import từ: AssetNavPanel · AssetGrid · trang asset (server, đếm số). Import ở chỗ khác = kéo 237KB gzip vào route đó.
 */
import * as icons from '@zen/foundation/icon/icons';
import type { IconGlyph } from '@zen/foundation/icon/types';
import type { AssetItem } from '@/lib/store/ds-assets';

export const ICON_GLYPHS: Record<string, IconGlyph> = {};

/** Mỗi glyph = 1 ô (nhóm ZEN Kaiz · loại Icon). Thứ tự icons.ts (A–Z → cặp Line / Solid đứng cạnh nhau). Chép = dòng JSX */
export const ICON_ITEMS: AssetItem[] = Object.entries(icons as Record<string, IconGlyph>).map(([exp, g]) => {
  ICON_GLYPHS[`icon-${g.name}`] = g;
  return { id: `icon-${g.name}`, group: 'zen-kaiz', kind: 'icon', name: g.name.replace(/^icon-/, ''), copy: `<Icon glyph={${exp}} />`, hint: exp };
});
