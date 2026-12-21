/**
 * Thư viện iOS · Device (tab Design System, QC 2026-11-29 — user: "khung device dự án nào cũng cần"): 3 component của Apple dựng lại bằng token ZEN.
 * Route riêng `src/app/(workspace)/design-system/ios/` (`"route": true` trong modules/design-system/libraries.json) — mục lục gom về 3 tầng như ZEN (ds-nav.ts).
 * Mỗi trang: các section Hiển thị (IosDocPreview theo `slug` + `id`) · Rule · Code. File không đọc fs.
 */
import { DS_TIER, type DsNavTier } from '@/lib/ds-nav';
import { IOS_MODELS } from '@/lib/device';

export const IOS_LIB = 'ios';

export type IosSection = { id: string; title: string; rule: string; code: string };
export type IosEntry = { slug: string; name: string; level: 'Atom' | 'Organism'; description: string; sections: IosSection[] };

const models = Object.entries(IOS_MODELS)
  .map(([id, m]) => `<li><code>${id}</code> — ${m.label}: ${m.w}×${m.h} · status bar ${m.statusBar} · bo màn ${m.screenRadius} · ${m.cutout.kind === 'island' ? 'Dynamic Island' : 'tai thỏ'}</li>`)
  .join('');

export const IOS_ENTRIES: IosEntry[] = [
  {
    slug: 'iphone-frame',
    name: 'Khung iPhone',
    level: 'Organism',
    description: 'Viền máy + màn bo + tai thỏ / Dynamic Island, gắn sẵn Status bar và Home Indicator. Dùng để trình bày màn mobile trong prototype, slide, ảnh hand-off.',
    sections: [
      {
        id: 'mac-dinh',
        title: 'Mặc định',
        rule: `<p>Kích thước theo đời máy (pt của Apple, 1pt = 1px CSS):</p><ul>${models}</ul><p>Nội dung đặt trong <code>children</code>. Mặc định chừa safe area: không có gì nằm dưới status bar hay home indicator.</p>`,
        code: `import { IosDeviceFrame } from '@zen/snowflake/workspace/ios-device-frame/IosDeviceFrame';

<IosDeviceFrame model="iphone-16-pro">
  {/* màn của mày */}
</IosDeviceFrame>`,
      },
      {
        id: 'doi-may',
        title: 'Đời máy',
        rule: '<p>2 đời có tai thỏ (13 mini · 14), 2 đời có Dynamic Island (16 Pro · 16 Pro Max). Chọn theo breakpoint của flow: 375 → <code>iphone-13-mini</code>, 390 → <code>iphone-14</code>.</p>',
        code: `<IosDeviceFrame model="iphone-13-mini" />
<IosDeviceFrame model="iphone-14" />
<IosDeviceFrame model="iphone-16-pro" />
<IosDeviceFrame model="iphone-16-pro-max" />`,
      },
      {
        id: 'nen-toi',
        title: 'Nền tối · tràn màn',
        rule: '<p><code>content="light"</code>: chữ status bar + thanh home trắng, nền màn tối. <code>safeArea={false}</code>: nội dung tràn cả màn (ảnh nền, video), 2 thanh đè lên trên.</p>',
        code: `<IosDeviceFrame content="light" safeArea={false}>
  <img src="/assets/…" className="size-full object-cover" alt="" />
</IosDeviceFrame>`,
      },
    ],
  },
  {
    slug: 'status-bar',
    name: 'Status bar',
    level: 'Atom',
    description: 'Thanh trạng thái đầu màn: giờ bên trái, sóng di động + Wi-Fi + pin bên phải, chừa giữa cho tai thỏ / Dynamic Island.',
    sections: [
      {
        id: 'mau-chu',
        title: 'Màu chữ',
        rule: '<p>Theo cách gọi của Apple: <code>content="dark"</code> (mặc định) = chữ đen trên nền sáng · <code>content="light"</code> = chữ trắng trên nền tối. Nền luôn trong suốt — lấy màu của màn bên dưới.</p><p>Cao = safe area trên của đời máy (<code>model</code>). Giờ mặc định <code>9:41</code> như ảnh marketing của Apple.</p>',
        code: `import { IosStatusBar } from '@zen/snowflake/workspace/ios-status-bar/IosStatusBar';

<IosStatusBar model="iphone-16-pro" />
<IosStatusBar model="iphone-16-pro" content="light" />`,
      },
    ],
  },
  {
    slug: 'home-indicator',
    name: 'Home Indicator',
    level: 'Atom',
    description: 'Thanh vuốt về màn hình chính ở đáy màn các đời iPhone có Face ID.',
    sections: [
      {
        id: 'mau-thanh',
        title: 'Màu thanh',
        rule: '<p>Vùng cao 34pt dính đáy màn, thanh 134×5 bo tròn cách đáy 8pt. Không đặt nút hay nội dung bấm được trong vùng này.</p><p><code>content="dark"</code> (mặc định) = thanh đen trên nền sáng · <code>content="light"</code> = thanh trắng trên nền tối.</p>',
        code: `import { IosHomeIndicator } from '@zen/snowflake/workspace/ios-home-indicator/IosHomeIndicator';

<IosHomeIndicator />
<IosHomeIndicator content="light" />`,
      },
    ],
  },
];

/** Mục lục: chỉ tầng Components, nhóm theo cấp như ZEN */
export function iosTiers(): DsNavTier[] {
  const levels = ['Atom', 'Organism'] as const;
  return [
    {
      id: 'component',
      title: DS_TIER.component,
      sections: levels.map((lv) => ({
        id: `component-${lv.toLowerCase()}`,
        title: lv,
        items: IOS_ENTRIES.filter((e) => e.level === lv).map((e) => ({
          id: e.slug,
          name: e.name,
          href: `/design-system/${IOS_LIB}/${e.slug}`,
          keywords: [e.slug, e.level, e.description, 'ios iphone apple device', ...e.sections.map((s) => s.title)].join(' '),
        })),
      })),
    },
  ];
}
