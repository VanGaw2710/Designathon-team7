/**
 * Khung Design System theo ZEN Kaiz (2026-11-22 user: "từ ZEN Kaiz dựng 1 template — dựng DS khác sẽ follow theo structure và UI của ZEN").
 * MỌI thư viện ở tab Design System dùng chung 1 mục lục (DsNavPanel) + cùng cấu trúc trang:
 *
 *   Mục lục 3 tầng như ZEN: Bắt đầu · Foundation · Components. v2 (2026-11-29, PLAN §5.11 A): tầng = tab có số, trong tab là cây kẻ dọc
 *   TẦNG → nhóm (`sections`, vd ZEN Components theo cấp Atom · Molecule · Organism) → trang. Bỏ nhãn cấp bên phải từng dòng.
 *   Trang: breadcrumb {thư viện / DS} › {tầng} › {tên} · tiêu đề · mô tả · chip (cấp…) · từng mục = tiêu đề trái + Segmented Hiển thị · Rule · Code phải
 *          + khung nội dung · cột "Trong trang này" · Trước / Tiếp.
 *
 * Thêm 1 DS mới:
 *   1. modules/design-system/libraries.json: `{ id, label, "route": true }` → route riêng `src/app/(workspace)/design-system/<id>/[...path]/page.tsx`
 *      (rail đi thẳng trang đầu của DS đó → thêm case ở `design-system/entry.ts`)
 *   2. Adapter: dữ liệu mục lục của DS → `DsNavTier[]` (gom theo 3 tầng; nhóm con = `sections`) — mẫu: zenTiers (dưới) ·
 *      `dsTiers7` (dưới) cho DS ĐMX 7 tầng · repo DMX-AI-UI có `dmxTiers` cho DS nhiều nhóm con
 *   3. Nội dung: docs viết trong repo theo cấu trúc trang trên (mẫu ZEN: DocsArticle + DocSection) hoặc trang docs của chính DS nhúng iframe
 *      cùng origin (mẫu ở repo DMX-AI-UI: `DmxDsFrame` — trang docs của DS khác đã dựng theo cấu trúc ZEN)
 * File này không đọc fs — dùng được ở server lẫn client.
 */
import type { DocEntry, NavEntry } from '@zen/docs/data/types';
import { matchQuery } from '@/lib/format';
import type { AssetItem, AssetKind } from '@/lib/store/ds-assets';
import type { DmxComponent } from '@/lib/store/ds-dmx';

export type DsNavItem = {
  /** Đuôi data-id `…-item-{id}` */
  id: string;
  name: string;
  /** Link trang trong workspace */
  href: string;
  /** Chữ thêm cho ô tìm (keywords, mô tả, tên section…) */
  keywords?: string;
};

/** Nhóm con trong 1 tầng — `title` rỗng = danh sách phẳng (không tiêu đề nhóm) */
export type DsNavSection = { id: string; title?: string; items: DsNavItem[] };

export type DsNavTier = { id: string; title: string; sections: DsNavSection[] };

/** 3 tầng của ZEN Kaiz — DS khác gom về đúng các tầng này */
export const DS_TIER = { start: 'Bắt đầu', foundation: 'Foundation', component: 'Components' } as const;

/** Tầng component ZEN (plan-zen Z8 — thay nhóm theo cấp atomic Atom · Molecule · Organism cũ). Thứ tự = thứ tự hiện ở mục lục + trang tổng quan */
export const ZEN_DOC_TIERS: Array<{ id: string; no: string; title: string; hint: string }> = [
  { id: 'foundation', no: 'T2', title: 'Foundation', hint: 'Khối nền dùng mọi nơi — nút, ô nhập, nhãn, lớp phủ' },
  { id: 'recipe-ui', no: 'T3a', title: 'Recipe UI', hint: 'Ghép Foundation thành khối có việc rõ — tìm kiếm, chỉ số, biểu đồ' },
  { id: 'recipe-structure', no: 'T3b', title: 'Recipe Structure', hint: 'Khung bố cục — thẻ, thanh điều hướng, vùng cuộn, canvas' },
  { id: 'template', no: 'T5', title: 'Template', hint: 'Bố cục cả trang ghép sẵn — workspace, docs, dashboard' },
];
/** Tầng component ĐMX ở trang tổng quan (plan-dmx-docs D3) — id + số tầng khớp `DMX_TIERS` (src/lib/store/ds-dmx.ts, đọc fs nên không import ở client) */
export const DMX_DOC_TIERS: typeof ZEN_DOC_TIERS = [
  { id: 'foundation', no: 'T2', title: 'Foundation', hint: 'Khối gốc chưa gắn nghiệp vụ — nút, ô nhập, nhãn, lớp phủ' },
  { id: 'recipe-ui', no: 'T3', title: 'Recipe UI', hint: 'Foundation đã gắn vai trò, dùng ở nhiều ngữ cảnh' },
  { id: 'recipe-structure', no: 'T3', title: 'Recipe Structure', hint: 'Khung bố cục có chỗ trống để đặt nội dung' },
  { id: 'snowflake', no: 'T4', title: 'Snowflake', hint: 'Khối riêng của 1 ngữ cảnh, mang nội dung thật' },
  { id: 'template', no: 'T5', title: 'Template', hint: 'Bố cục cả màn, từng vùng là chỗ trống' },
];
const OTHER = { id: 'other', title: 'Khác' };

/** Link trang tổng quan component của 1 thư viện ZEN-like — trang gốc thư viện (`[lib]/page.tsx`) */
export const zenOverviewHref = (lib: string) => `/design-system/${lib}`;

/** ZEN Kaiz: nav sinh bởi gen-docs-registry (kind = start · foundation · component) → 3 tab.
 *  Bắt đầu = "Tổng quan" (trang catalog, Z8) + trang Bắt đầu · Foundation = danh sách phẳng · Components = nhóm theo tầng (ZEN_DOC_TIERS), giữ thứ tự docs trong nhóm */
export function zenTiers(nav: NavEntry[], lib: string): DsNavTier[] {
  const item = (e: NavEntry): DsNavItem => ({
    id: e.slug,
    name: e.name,
    href: `/design-system/${lib}/${e.slug}`,
    keywords: [e.slug, e.group, e.level, e.tier, e.keywords, e.description, ...e.sections.map((s) => s.title)].join(' '),
  });
  const overview: DsNavItem = { id: 'overview', name: 'Tổng quan component', href: zenOverviewHref(lib), keywords: 'overview catalog danh sach tat ca component' };
  return (Object.keys(DS_TIER) as Array<keyof typeof DS_TIER>)
    .map((kind): DsNavTier => {
      const entries = nav.filter((e) => e.kind === kind);
      if (kind === 'start') return { id: kind, title: DS_TIER[kind], sections: [{ id: kind, items: [overview, ...entries.map(item)] }] };
      if (kind !== 'component') return { id: kind, title: DS_TIER[kind], sections: [{ id: kind, items: entries.map(item) }] };
      const groups = [...ZEN_DOC_TIERS, OTHER];
      const known = new Set(ZEN_DOC_TIERS.map((t) => t.id));
      return {
        id: kind,
        title: DS_TIER[kind],
        sections: groups
          .map((g) => ({
            id: `${kind}-${g.id}`,
            title: g.title,
            items: entries.filter((e) => (g.id === OTHER.id ? !known.has(e.tier) : e.tier === g.id)).map(item),
          }))
          .filter((s) => s.items.length),
      };
    })
    .filter((t) => t.sections.some((s) => s.items.length));
}

/* ───────────── DS ĐMX 7 tầng (plan-modules P7) — route /design-system/ds-dmx/… ───────────── */

export const DMX_DS_BASE = '/design-system/ds-dmx';

/** QC 2026-12-20 đợt 13 #1: Token ĐMX chia 8 trang con (trước gộp 1 trang) — `groups` = nhóm luật tên (`TokenGroup`), Color kèm bảng màu gốc (theme + primitive) */
export const DMX_TOKEN_PAGES = [
  { slug: 'color', name: 'Color', groups: ['bg'], palette: true, lead: 'Màu nền khối, thẻ, nút (semantic) và bảng màu gốc: theme thương hiệu · primitive theo sắc.' },
  { slug: 'typography', name: 'Typography', groups: ['text'], lead: 'Cỡ chữ kèm line-height, độ đậm, font.' },
  { slug: 'object', name: 'Object', groups: ['object'], lead: 'Màu chữ, icon, hình trang trí.' },
  { slug: 'border', name: 'Border', groups: ['border'], lead: 'Màu viền, đường chia, vòng focus.' },
  { slug: 'shadow', name: 'Shadow', groups: ['shadow'], lead: 'Bóng đổ, bóng trong, làm mờ nền.' },
  { slug: 'radius', name: 'Radius', groups: ['radius'], lead: 'Bo góc — class rounded-….' },
  { slug: 'spacing', name: 'Spacing', groups: ['space', 'size'], lead: 'Khoảng cách (đệm, khoảng giữa, lề) và kích thước (cao nút / ô, cỡ icon, độ rộng khung).' },
  { slug: 'motion', name: 'Motion', groups: ['motion'], lead: 'Thời lượng, đường cong, hiệu ứng chuyển động.' },
] as const;
export type DmxTokenPage = (typeof DMX_TOKEN_PAGES)[number];

/**
 * Adapter mục lục ĐMX → Bắt đầu (trang tổng quan · Giới thiệu) + 8 nhánh theo 7 tầng (Recipe tách UI · Structure). Snowflake nhóm theo context; Token = trang tổng quan + 8 trang con (DMX_TOKEN_PAGES);
 * Screen · Flow là link sang Flow viewer (file ở modules/prototype — Q4). Tầng rỗng giữ lại (DsNavPanel ghi "Chưa có component").
 * `list` = component đọc từ đĩa (src/lib/store/ds-dmx.ts) · `flows` = luồng của Flow viewer · `screens` = màn TSX (P13, đã gắn href:
 * màn có trong 1 luồng → `/flow/<luồng>/<màn>`, chưa thuộc luồng nào → mở thẳng `/s/<tên>`). Chỉ nhận dữ liệu thuần → chạy được ở client.
 */
export function dsTiers7(
  list: Array<Pick<DmxComponent, 'slug' | 'tier' | 'context' | 'name' | 'role'>>,
  flows: Array<{ id: string; title: string }>,
  tiers: Array<{ id: string; no: string; title: string }>,
  screens: Array<{ name: string; title: string; href: string }> = [],
): DsNavTier[] {
  const item = (c: (typeof list)[number]): DsNavItem => ({ id: c.slug.replace(/\//g, '-'), name: c.name, href: `${DMX_DS_BASE}/${c.slug}`, keywords: `${c.slug} ${c.role}` });
  const overview: DsNavItem = { id: 'overview', name: 'Tổng quan component', href: DMX_DS_BASE, keywords: 'overview catalog danh sach tat ca component' };
  const intro: DsNavItem = { id: 'introduction', name: 'Giới thiệu', href: `${DMX_DS_BASE}/introduction`, keywords: 'bat dau 7 tang cach dung ai prompt llms luat' };
  const start: DsNavTier = { id: 'start', title: DS_TIER.start, sections: [{ id: 'start', items: [overview, intro] }] };
  return [start, ...tiers.map((t): DsNavTier => {
    const title = `${t.no} ${t.title}`;
    if (t.id === 'token')
      return {
        id: t.id,
        title,
        sections: [
          {
            id: t.id,
            items: [
              { id: 'tokens', name: 'Tổng quan token', href: `${DMX_DS_BASE}/tokens`, keywords: 'luật tên token semantic primitive tên cũ' },
              ...DMX_TOKEN_PAGES.map((p) => ({ id: `tokens-${p.slug}`, name: p.name, href: `${DMX_DS_BASE}/tokens/${p.slug}`, keywords: `token ${p.groups.join(' ')} ${p.lead}` })),
            ],
          },
        ],
      };
    if (t.id === 'screen') return { id: t.id, title, sections: screens.length ? [{ id: t.id, items: screens.map((x) => ({ id: `screen-${x.name}`, name: x.title, href: x.href, keywords: x.name })) }] : [] };
    if (t.id === 'flow') return { id: t.id, title, sections: flows.length ? [{ id: t.id, items: flows.map((f) => ({ id: `flow-${f.id}`, name: f.title, href: `/flow/${f.id}`, keywords: f.id })) }] : [] };
    const own = list.filter((c) => c.tier === t.id);
    if (t.id !== 'snowflake') return { id: t.id, title, sections: own.length ? [{ id: t.id, items: own.map(item) }] : [] };
    const ctxs = [...new Set(own.map((c) => c.context ?? ''))];
    return { id: t.id, title, sections: ctxs.map((ctx) => ({ id: `snowflake-${ctx}`, title: ctx, items: own.filter((c) => c.context === ctx).map(item) })) };
  })];
}

/** Số kiểu Việt: 1585 → "1.585" */
export const fmtCount = (n: number) => n.toLocaleString('vi-VN');

/** Chân panel ZEN — đếm từ registry + token, không gõ tay: `37 component · 37 có ví dụ · 26 cấp chữ` */
export function zenStats(entries: DocEntry[], typeScale: number): string[] {
  const comps = entries.filter((e) => e.kind === 'component');
  return [`${comps.length} component`, `${comps.filter((e) => e.hasExamples).length} có ví dụ`, `${typeScale} cấp chữ`];
}

/* ───────────── Chế độ Asset (PLAN §5.11 B) — route /design-system/asset ───────────── */

export const DS_ASSET_HREF = '/design-system/asset';

/** Nhóm → loại, theo thứ tự cây. Nhãn loại theo nhóm (ảnh của ZEN là ảnh demo, của dự án là ảnh thật) */
// Nhóm = 1 DS (plan-modules P7: chọn DS → ảnh của DS đó). ĐMX là DS mặc định → đứng đầu
export const ASSET_GROUPS: Array<{ id: string; label: string; kinds: Array<{ id: AssetKind; label: string }> }> = [
  { id: 'ds-dmx', label: 'ĐMX', kinds: [{ id: 'anh', label: 'Ảnh' }] },
  // Kho ảnh của repo tắt ds-dmx (package.json › workspace.modulesOff) — nhóm rỗng thì cây tự ẩn
  { id: 'du-an', label: 'Dự án', kinds: [{ id: 'anh', label: 'Ảnh' }] },
  { id: 'zen-kaiz', label: 'ZEN Kaiz', kinds: [{ id: 'icon', label: 'Icon' }, { id: 'anh', label: 'Ảnh demo' }, { id: 'font', label: 'Font' }] },
];

export type AssetTree = {
  total: number;
  groups: Array<{ id: string; label: string; count: number; kinds: Array<{ id: AssetKind; label: string; count: number }> }>;
};

/** Cây Tất cả → nhóm → loại kèm số — bỏ loại / nhóm rỗng */
export function assetTree(items: AssetItem[]): AssetTree {
  const n = new Map<string, number>();
  for (const a of items) n.set(`${a.group}/${a.kind}`, (n.get(`${a.group}/${a.kind}`) ?? 0) + 1);
  const groups = ASSET_GROUPS.map((g) => {
    const kinds = g.kinds.map((k) => ({ ...k, count: n.get(`${g.id}/${k.id}`) ?? 0 })).filter((k) => k.count);
    return { id: g.id, label: g.label, count: kinds.reduce((s, k) => s + k.count, 0), kinds };
  }).filter((g) => g.count);
  return { total: items.length, groups };
}

/** Ô tìm Asset: tên file + gợi ý (tên export icon, thư mục, vai trò font), bỏ dấu */
export const matchAsset = (a: AssetItem, q: string) => matchQuery(`${a.name} ${a.hint ?? ''}`, q);

/** Bộ lọc Asset nằm ở query `?nhom=&loai=&q=` — reload giữ chỗ, 2 khối client (AssetNavPanel · AssetGrid) đọc chung */
export type AssetFilter = { group: string; kind: string; q: string };

export function readAssetFilter(sp: { get(key: string): string | null }): AssetFilter {
  return { group: sp.get('nhom') ?? '', kind: sp.get('loai') ?? '', q: sp.get('q') ?? '' };
}

/** Ghi bộ lọc vào URL bằng history.replaceState — Next đồng bộ useSearchParams, không hỏi lại server, không thêm mục lịch sử. Chỉ gọi ở client */
export function writeAssetFilter(f: AssetFilter) {
  const p = new URLSearchParams();
  if (f.group) p.set('nhom', f.group);
  if (f.kind) p.set('loai', f.kind);
  if (f.q) p.set('q', f.q);
  const qs = p.toString();
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
}
