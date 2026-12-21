/**
 * Type trang component Design System v2 (PLAN §5.11 C · E — D14, 2026-11-29). KHÔNG import gì (store chạy thẳng bằng Node dùng type này).
 *   - ComponentDoc: phần tách riêng từ md ZEN + props sinh từ TypeScript — `modules/design-system/scripts/gen-docs-registry.mjs` → `component-docs.generated.ts`
 *     (type `DocEntry` của ZEN ở `modules/design-system/zen-kaiz/docs/data/types.ts` — field trang v2 để ở đây)
 *   - DsGuide: hướng dẫn AID (mẫu skill `ds-audit-description`) — khoá `aid_*` trong `doc.md` của component ZEN (plan-zen Z2), đọc lúc request (`src/lib/store/ds-guide.ts`)
 */

/** 1 prop sinh từ TypeScript: tên · kiểu (chữ trong source) · kiểu mở rộng (alias union literal) · mặc định (destructuring) · JSDoc */
export type DocProp = {
  name: string;
  type: string;
  /** Alias union literal mở ra (`AvatarSize` → `'2xs' | 'xs' | …`) — chỉ khi `type` là tên alias */
  expanded?: string;
  required: boolean;
  default?: string;
  description?: string;
};

export type DocPropsTable = {
  /** Tên component export (Avatar, AvatarGroup…) */
  component: string;
  /** Đường dẫn import trong workspace */
  from: string;
  /** Kiểu kế thừa ngoài ZEN — vd `Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>` */
  extends: string[];
  props: DocProp[];
};

export type ComponentDoc = {
  slug: string;
  /** Khối `## Import` — đường dẫn đã đổi sang chỗ ZEN nằm trong workspace (`@zen/…`) */
  importCode: string;
  /** Chữ thường trong khối Import (ngoài code) */
  importNoteHtml: string;
  anatomyHtml: string;
  /** `## Do / Don't` — từng dòng `**Do:**` / `**Don't:**` */
  practices: Array<{ kind: 'do' | 'dont' | 'note'; html: string }>;
  tokenNamingHtml: string;
  /** Mục a11y của doc.md (`## A11y` · `## Bàn phím` · `## Tương tác & a11y`…) — tab Accessibility (plan-zen Z8) */
  a11y: Array<{ title: string; html: string }>;
  /** Mục overview còn lại (Kích thước · Animation · Props API viết tay…) — tab Properties */
  rest: Array<{ title: string; html: string }>;
  props: DocPropsTable[];
};

/** Phần docs ĐMX sinh từ code (`modules/design-system/scripts/gen-dmx-docs.mjs` → `ds-dmx/docs/component-meta.generated.ts`, plan-dmx-docs D1) */
export type DmxComponentMeta = {
  demos: Array<{ id: string; title: string; code: string }>;
  /** Hằng / hàm phụ trợ dùng chung của examples.tsx */
  helpers: string;
  props: DocPropsTable[];
};

/** Khoá `aid_*` trong doc.md ZEN (trước là guide/<slug>.json) — schema chốt ở PLAN §5.11 E */
export type DsGuide = {
  slug: string;
  type: 'main' | 'element';
  /** Câu mở đầu "Tên: nó là gì + để làm gì" (DE7) */
  summary: string;
  usage: string;
  useWhen: string[];
  /** `use` = slug comp dùng thay (DE4) */
  dont: Array<{ text: string; use: string }>;
  /** Việt có dấu + Anh (DE8) */
  keywords: string[];
  /** NOT PROPS (preview only) — trạng thái chỉ để xem, không phải prop */
  notProps?: string[];
  anatomy?: Array<{ part: string; desc: string }>;
};
