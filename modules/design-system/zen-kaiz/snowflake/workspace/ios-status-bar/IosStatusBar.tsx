/**
 * DỰNG — Status bar iOS (thư viện iOS · Device, QC 2026-11-29). Giờ trái · sóng di động + Wi-Fi + pin phải, chừa giữa cho tai thỏ / Dynamic Island.
 * `content` theo cách gọi của Apple: `dark` = chữ đen trên nền sáng (mặc định) · `light` = chữ trắng trên nền tối.
 * Nền trong suốt — đặt đè lên đầu màn (khung iPhone tự đặt), cao = safe area trên của đời máy (`IOS_MODELS`).
 * QC 2026-11-29 (user: status bar bé): theo cỡ thật của Apple — giờ 17pt semibold · sóng 4 vạch · Wi-Fi · pin. Trước: chữ 14 · Wi-Fi 16 · pin 24.
 * QC 2026-11-29 (đợt 10, perfect pixel theo Figma "Status Bar - iPhone" node 3001:161): số đo lấy nguyên từ Figma (pt Apple = px CSS, giá trị lẻ
 *   như 17.67 / 3.333 không có token ZEN tương ứng → để ở `SPEC`, áp bằng style — cùng cách `IOS_MODELS`):
 *   khung pt 3 · px 8 · 3 cột (giờ | khe đảo | cụm icon) — 2 cột bên chia đều, nội dung căn giữa cột ·
 *   giờ 17.67 / 22 semibold · khe đảo 95 (Figma) — đời tai thỏ giữ bề rộng notch thật để icon không đè ·
 *   cụm icon cách 8 · sóng 4 vạch 3.333 rộng, cao 6.333 / 8.67 / 11 / 13.667, cách 2.333, bo 4, đệm trên 1.333 ·
 *   Wi-Fi 19.333×14.333 · pin 29.333×13.667 — 2 glyph vẽ lại đúng path Figma (ZEN không có glyph khớp), fill currentColor để đổi được `content`.
 */
import { cn } from '@zen/lib/cn';
import { IOS_MODELS, type IosModel } from '@/lib/device';

export type IosStatusBarProps = {
  model?: IosModel;
  content?: 'dark' | 'light';
  time?: string;
  dataId?: string;
};

/** Số đo Figma (pt) — xem comment đầu file */
const SPEC = {
  padTop: 3,
  padX: 8,
  time: { size: 17.67, line: 22 },
  islandSlot: 95,
  iconGap: 8,
  bars: { w: 3.333, gap: 2.333, padTop: 1.333, radius: 4, h: [6.333, 8.67, 11, 13.667] },
  wifi: { w: 19.333, h: 14.3333 },
  battery: { w: 29.333, h: 13.6667 },
} as const;

export function IosStatusBar({ model = 'iphone-16-pro', content = 'dark', time = '9:41', dataId = 'ios-status-bar' }: IosStatusBarProps) {
  const m = IOS_MODELS[model];
  const slot = m.cutout.kind === 'island' ? SPEC.islandSlot : m.cutout.w;
  return (
    <div
      data-id={dataId}
      aria-hidden
      className={cn(
        'flex w-full items-center justify-center font-zen-semibold tabular-nums',
        content === 'light' ? 'zen-object-onoverlay-dark_strong' : 'zen-object-onoverlay-white_strong',
      )}
      style={{ height: m.statusBar, paddingTop: SPEC.padTop, paddingInline: SPEC.padX }}
    >
      <span data-id={`${dataId}-time`} className="flex min-w-0 flex-1 justify-center whitespace-nowrap" style={{ fontSize: SPEC.time.size, lineHeight: `${SPEC.time.line}px` }}>
        {time}
      </span>
      <span className="shrink-0" style={{ width: slot }} />
      <span data-id={`${dataId}-icons`} className="flex min-w-0 flex-1 items-center justify-center" style={{ gap: SPEC.iconGap }}>
        <span data-id={`${dataId}-cellular`} className="flex items-end" style={{ gap: SPEC.bars.gap, paddingTop: SPEC.bars.padTop }}>
          {SPEC.bars.h.map((h) => (
            <span key={h} className="shrink-0 bg-current" style={{ width: SPEC.bars.w, height: h, borderRadius: SPEC.bars.radius }} />
          ))}
        </span>
        <svg data-id={`${dataId}-wifi`} width={SPEC.wifi.w} height={SPEC.wifi.h} viewBox="0 0 19.333 14.3333" fill="currentColor" className="block shrink-0">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0.415933 5.54283C0.902185 6.04412 1.66017 5.95818 2.27513 5.41393C4.30595 3.58064 6.83731 2.63535 9.66901 2.63535C12.5007 2.63535 15.0464 3.60928 17.0629 5.41393C17.6636 5.97251 18.4215 6.0298 18.9221 5.54283C19.4226 5.02722 19.4942 4.2538 18.9793 3.70954C16.8341 1.51819 13.3302 0 9.66901 0C6.00783 0 2.48965 1.53251 0.358727 3.72387C-0.156127 4.2538 -0.0989213 5.02722 0.415933 5.55715V5.54283ZM3.94841 9.13779C4.50617 9.68205 5.22124 9.62476 5.85051 9.10915C6.88022 8.29276 8.25316 7.73418 9.66901 7.7485C11.0706 7.7485 12.4435 8.29276 13.4875 9.12347C14.1168 9.63908 14.8605 9.66773 15.4039 9.12347C15.9331 8.57921 16.0189 7.7485 15.4611 7.23289C14.0739 5.98683 11.9859 5.11315 9.68332 5.11315C7.38077 5.11315 5.27845 5.98683 3.9055 7.23289C3.41925 7.69121 3.31914 8.47896 3.96271 9.13779H3.94841ZM8.72511 13.8929C9.34008 14.4801 9.98365 14.4801 10.5986 13.8929L11.757 12.7757C12.372 12.1742 12.5007 11.4151 11.7999 10.8995C11.2136 10.4841 10.4699 10.212 9.66901 10.212C8.86813 10.212 8.11015 10.4841 7.53809 10.9138C6.83731 11.4151 6.98033 12.1885 7.59529 12.7757L8.73942 13.8929H8.72511Z"
          />
        </svg>
        <svg data-id={`${dataId}-battery`} width={SPEC.battery.w} height={SPEC.battery.h} viewBox="0 0 29.333 13.6667" fill="currentColor" className="block shrink-0">
          <path d="M0 6.4C0 4.15979 0 3.03969 0.435974 2.18404C0.819467 1.43139 1.43139 0.819467 2.18404 0.435974C3.03969 0 4.15979 0 6.4 0H19.933C22.1732 0 23.2933 0 24.149 0.435974C24.9016 0.819467 25.5135 1.43139 25.897 2.18404C26.333 3.03969 26.333 4.15979 26.333 6.4V7.26666C26.333 9.50687 26.333 10.627 25.897 11.4826C25.5135 12.2353 24.9016 12.8472 24.149 13.2307C23.2933 13.6667 22.1732 13.6667 19.933 13.6667H6.4C4.15979 13.6667 3.03969 13.6667 2.18404 13.2307C1.43139 12.8472 0.819467 12.2353 0.435974 11.4826C0 10.627 0 9.50687 0 7.26666V6.4Z" />
          <path fillRule="evenodd" clipRule="evenodd" d="M27.333 4.33333V9.33333C27.9345 9.19583 29.333 8.08333 29.333 6.83333C29.333 5.58333 27.9345 4.47083 27.333 4.33333Z" />
        </svg>
      </span>
    </div>
  );
}
