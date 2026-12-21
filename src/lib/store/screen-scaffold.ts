/**
 * Khung màn TSX mới (plan-modules P13 · lệnh `ws_screen_add`) — 1 khuôn / Template của ds-dmx. Màn sinh ra = Template + data chuẩn
 * (lấy y như `examples.tsx` của Template đó) + vùng mở (`ACTIVE`) + nối màn kế (`next`) + `screen.md` đủ 6 mục.
 * Template mới trong ds-dmx/templates → thêm 1 mục vào SCAFFOLDS (ws_screen_add từ chối Template chưa có khuôn; ds-tiers nhắc thiếu khuôn).
 * Khuôn lệch API Template (đổi prop / data) → màn sinh ra không qua `npx tsc --noEmit` → sửa khuôn ở đây cùng lúc sửa Template.
 */
import { SCREEN_SECTIONS, type ScreenState } from './screens.ts';

type Scaffold = {
  /** Component + kiểu data export ở `@dmx/templates/<thư mục>` (index.ts) */
  component: string;
  /** Hằng bảng vùng trong `@dmx/templates/_zone` › zones.ts */
  zones: string;
  /** File trong ds-dmx/data đang dùng — khoá `data` của screen.md */
  data: string[];
  imports: string[];
  /** Khai data ở đầu file (sau import) */
  decl: string;
  /** Prop truyền Template ngoài `active` · `onNavigate` · `key` */
  props: string;
};

const CART_BASE = 'lines: CART_SEED,\n  customer: CART_CUSTOMER,\n  addresses: CART_ADDRESSES,';

export const SCAFFOLDS: Record<string, Scaffold> = {
  'home-template': {
    component: 'HomeTemplate',
    zones: 'HOME_ZONES',
    data: ['home'],
    imports: ["import { HOME_BEST_SELLERS, homeProducts } from '@dmx/data/home';"],
    decl: '/** "Sản phẩm đã xem" — [Mock] lịch sử xem = 6 SP bán chạy; `[]` = ẩn khối */\nconst VIEWED = homeProducts(HOME_BEST_SELLERS.slice(0, 6));',
    props: 'viewed={VIEWED}',
  },
  'listing-template': {
    component: 'ListingTemplate',
    zones: 'LISTING_ZONES',
    data: ['listing', 'home'],
    imports: ["import { HOME_LIVE } from '@dmx/data/home';", "import { LISTING_TIVI, TIVI_FACETS, TIVI_FILTER_GROUPS, TIVI_NEEDS } from '@dmx/data/listing';"],
    decl: '/** Ngành tivi — 98 SP THẬT */\nconst DATA: ListingTemplateData = { products: LISTING_TIVI, facets: TIVI_FACETS, filterGroups: TIVI_FILTER_GROUPS, needs: TIVI_NEEDS, live: HOME_LIVE };',
    props: 'data={DATA}',
  },
  'pdp-template': {
    component: 'PDPTemplate',
    zones: 'PDP_ZONES',
    data: ['listing', 'index', 'home'],
    imports: ["import { CORE_PRODUCTS } from '@dmx/data/index';", "import { HOME_LIVE } from '@dmx/data/home';", "import { LISTING_TIVI } from '@dmx/data/listing';"],
    decl:
      "/** SP chuẩn: tivi LG QNED 43 inch. Video tivi tạm là ảnh động (user 2026-12-14) */\nconst PRODUCT = CORE_PRODUCTS.find((p) => p.id === '3041094002208') ?? LISTING_TIVI[0];\nconst DATA: PDPTemplateData = { product: PRODUCT, pool: LISTING_TIVI, video: '/ds-assets/ds-dmx/media/tivi-samsung-gallery.webp', live: HOME_LIVE };",
    props: 'data={DATA}',
  },
  'cart-template': {
    component: 'CartTemplate',
    zones: 'CART_ZONES',
    data: ['cart', 'index'],
    imports: ["import { CORE_PRODUCTS } from '@dmx/data/index';", "import { CART_ADDRESSES, CART_CHANGES, CART_CUSTOMER, CART_ORDER_GIFTS, CART_ORDER_PROMO, CART_SEED, CART_STORES, CART_VOUCHERS } from '@dmx/data/cart';"],
    decl: `/** Bộ giỏ chuẩn — 3 SP */\nconst DATA: CartTemplateData = {\n  ${CART_BASE}\n  products: CORE_PRODUCTS,\n  stores: CART_STORES,\n  vouchers: CART_VOUCHERS,\n  orderPromo: CART_ORDER_PROMO,\n  orderGifts: CART_ORDER_GIFTS,\n  changes: CART_CHANGES,\n};`,
    props: 'data={DATA}',
  },
  'checkout-template': {
    component: 'CheckoutTemplate',
    zones: 'CHECKOUT_ZONES',
    data: ['cart'],
    imports: ["import { CART_ADDRESSES, CART_CONSENT, CART_CUSTOMER, CART_DELIVERY_SLOTS, CART_PICKUP_SLOTS, CART_SEED, CART_STORES, CART_VOUCHERS, PAY_METHODS } from '@dmx/data/cart';"],
    decl: `/** Bộ giỏ chuẩn — 3 SP, 2 lần giao */\nconst DATA: CheckoutTemplateData = {\n  ${CART_BASE}\n  stores: CART_STORES,\n  deliverySlots: CART_DELIVERY_SLOTS,\n  pickupSlots: CART_PICKUP_SLOTS,\n  vouchers: CART_VOUCHERS,\n  payMethods: PAY_METHODS,\n  consent: CART_CONSENT,\n};`,
    props: 'data={DATA}',
  },
  'order-template': {
    component: 'OrderTemplate',
    zones: 'ORDER_ZONES',
    data: ['cart'],
    imports: ["import { CART_ADDRESSES, CART_CUSTOMER, CART_DELIVERY_SLOTS, CART_SEED, ORDER_DEMO, PAY_METHODS } from '@dmx/data/cart';"],
    decl: '/** Đơn của bộ giỏ chuẩn */\nconst DATA: OrderTemplateData = { lines: CART_SEED, customer: CART_CUSTOMER, addresses: CART_ADDRESSES, deliverySlots: CART_DELIVERY_SLOTS, order: ORDER_DEMO, payMethods: PAY_METHODS };',
    props: "status=\"pending\" data={DATA}",
  },
};

const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** index.tsx của màn mới */
export function screenIndexSource(name: string, title: string, template: string): string {
  const s = SCAFFOLDS[template];
  const usesType = s.decl.includes(`${s.component}Data`);
  return [
    "'use client';",
    '',
    ...s.imports,
    `import { ${s.component}${usesType ? `, type ${s.component}Data` : ''} } from '@dmx/templates/${template}';`,
    '',
    '/**',
    ` * Màn "${title}" — kịch bản ở screen.md. Khung sinh bởi ws_screen_add (${new Date().toISOString().slice(0, 10)}).`,
    ' * Khuôn: Template + data chuẩn + vùng mở (ACTIVE) + nối màn kế (next). KHÔNG import Recipe Structure / màn khác / ZEN / `@/…`;',
    ' * khối cần dùng lại → hạ xuống Snowflake. Thay 1 vùng cho riêng màn này → prop `slots` của Template.',
    ' */',
    s.decl,
    '',
    `/** Vùng tương tác được — id trong ${s.zones} (\`@dmx/templates/_zone\` › zones.ts). Vùng khác đóng băng: thấy, không bấm */`,
    'const ACTIVE: string[] = [];',
    '',
    '/** href Template phát ra (`#/pdp/<id>`, `#/cart`…) → route màn kế `/s/<tên>`. Không khớp = ở lại (ngoài kịch bản) */',
    'function next(href: string): string | null {',
    '  switch (href) {',
    '    default:',
    '      return null;',
    '  }',
    '}',
    '',
    `export default function ${pascal(name)}Screen({ state }: { state?: string; query: Record<string, string> }) {`,
    '  const go = (href: string) => {',
    '    const to = next(href);',
    '    if (to) location.assign(to);',
    '  };',
    '  // `state` = id trong trang_thai của screen.md (không có = trạng thái đầu) — đổi prop Template theo nó',
    `  return <${s.component} key={state} active={ACTIVE} onNavigate={go} ${s.props} />;`,
    '}',
    '',
  ].join('\n');
}

const HINT: Record<(typeof SCREEN_SECTIONS)[number], string> = {
  'Mục tiêu': 'Màn giải quyết gì cho khách · bước mấy / mấy của luồng nào',
  'Data chuẩn': 'Lấy từ đâu trong @dmx/data · phần nào [Mock]',
  'Trạng thái màn': 'Bảng: Trạng thái | URL (/s/<tên>?state=…) | Khác gì — kèm vùng mở (ACTIVE)',
  'Tương tác': 'Bảng: Sự kiện | Kết quả | Màn kế',
  'Ngoại lệ': 'Lỗi · rỗng · dữ liệu lạ · chỗ DS còn thiếu',
  'Nghiệm thu': 'Tiêu chí kiểm cho QA / Dev',
};

/** screen.md của màn mới — 6 mục trống kèm gợi ý (ws_check nhắc mục còn trống) */
export function screenDocSource(title: string, template: string, states: ScreenState[]): string {
  const list = states.map((x) => `  - id: ${x.id}\n    title: ${JSON.stringify(x.title)}`).join('\n');
  const sections = SCREEN_SECTIONS.map((t) => `## ${t}\n\n<!-- ${HINT[t]} -->\n`).join('\n');
  return `---\nten: ${JSON.stringify(title)}\ntemplate: ${template}\ndata: [${SCAFFOLDS[template].data.join(', ')}]\ntrang_thai:\n${list}\n---\n\n${sections}`;
}
