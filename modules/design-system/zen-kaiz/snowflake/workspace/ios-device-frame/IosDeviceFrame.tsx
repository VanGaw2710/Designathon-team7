/**
 * DỰNG — khung iPhone (thư viện iOS · Device, QC 2026-11-29): viền máy + màn bo + tai thỏ / Dynamic Island + Status bar + Home Indicator.
 * Kích thước theo đời máy (`IOS_MODELS` ở src/lib/device.ts) — `width` / `height` đè cỡ màn khi cần đúng breakpoint (Flow viewer).
 * `safeArea`: `true` (mặc định) nội dung nằm giữa status bar và home indicator · `'top'` chỉ chừa status bar (home indicator đè đáy như máy thật)
 *   · `false` nội dung tràn cả màn, 2 thanh đè lên trên. 2 thanh không nhận chuột — bấm xuyên xuống nội dung.
 * Dùng chung (QC 2026-11-29): trang docs thư viện iOS · vỏ iPhone của Flow viewer (breakpoint Mobile, `statusBg` = màu đỉnh prototype, bấm vỏ ở mode Dev).
 * data-id theo tiền tố `dataId`: `-device` · `-screen` · `-statusbar` · `-island` (mọi kiểu cắt màn — `data-cutout` = notch | island) · `-content` · `-home-indicator`.
 */
import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IosHomeIndicator } from '@zen/snowflake/workspace/ios-home-indicator/IosHomeIndicator';
import { IosStatusBar } from '@zen/snowflake/workspace/ios-status-bar/IosStatusBar';
import { IOS_BEZEL, IOS_HOME_INDICATOR, IOS_MODELS, type IosModel } from '@/lib/device';

export type IosDeviceFrameProps = {
  model?: IosModel;
  /** Đè cỡ màn của đời máy (px) */
  width?: number;
  height?: number;
  /** Màu chữ / thanh của status bar + home indicator */
  content?: 'dark' | 'light';
  /** Màu thanh home indicator — mặc định theo `content`. QC 2026-11-29: Flow viewer luôn `dark` (đáy prototype nền sáng, status bar nền tối vẫn chữ trắng) */
  homeContent?: 'dark' | 'light';
  safeArea?: boolean | 'top';
  /** Nền dải status bar (giá trị động, vd màu đỉnh prototype) — mặc định trong suốt */
  statusBg?: string;
  /** Tỉ lệ thu nhỏ khi xem trong docs (1 = đúng pt) */
  scale?: number;
  /** Bấm vỏ máy (Flow viewer mode Dev: chép context cả màn) */
  onClick?: () => void;
  title?: string;
  /** Chỉ cho con trỏ / bố cục */
  className?: string;
  children?: ReactNode;
  dataId?: string;
};

export function IosDeviceFrame({
  model = 'iphone-16-pro',
  width,
  height,
  content = 'dark',
  homeContent,
  safeArea = true,
  statusBg,
  scale = 1,
  onClick,
  title,
  className,
  children,
  dataId = 'ios',
}: IosDeviceFrameProps) {
  const m = IOS_MODELS[model];
  const screen = { w: width ?? m.w, h: height ?? m.h };
  const outer = { w: screen.w + IOS_BEZEL * 2, h: screen.h + IOS_BEZEL * 2 };
  const c = m.cutout;
  const pad = safeArea === false ? undefined : { paddingTop: m.statusBar, paddingBottom: safeArea === 'top' ? undefined : IOS_HOME_INDICATOR.area };

  return (
    /* Ô giữ chỗ theo cỡ đã thu → bố cục quanh khung đúng kích thước khi scale < 1 */
    <div data-id={`${dataId}-device-box`} className="shrink-0" style={{ width: outer.w * scale, height: outer.h * scale }}>
      <div
        data-id={`${dataId}-device`}
        data-device={model}
        onClick={onClick}
        title={title}
        className={cn('origin-top-left zen-bg-black shadow-zen-bottom_04 ring-1 ring-(color:--zen-border-color-neutral_subtle)', className)}
        style={{ width: outer.w, height: outer.h, padding: IOS_BEZEL, borderRadius: m.screenRadius + IOS_BEZEL, transform: scale === 1 ? undefined : `scale(${scale})` }}
      >
        <div
          data-id={`${dataId}-screen`}
          className={cn('relative flex flex-col overflow-hidden', content === 'light' ? 'zen-bg-black' : 'zen-bg-white')}
          style={{ width: screen.w, height: screen.h, borderRadius: m.screenRadius }}
        >
          {/* QC 2026-11-30 (đợt 9 #1): khung nằm ở toạ độ lẻ .5px → mép status bar / nội dung khử răng cưa lộ 1 vệt nền màn → tràn màu status bar thêm 1px đè lên */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10" style={{ background: statusBg, boxShadow: statusBg ? `0 1px 0 ${statusBg}` : undefined }}>
            <IosStatusBar model={model} content={content} dataId={`${dataId}-statusbar`} />
          </div>
          <span
            data-id={`${dataId}-island`}
            data-cutout={c.kind}
            className={cn('pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 zen-bg-black', c.kind === 'island' ? 'rounded-zen-pill' : 'rounded-b-zen-3xl')}
            style={{ top: c.top, width: c.w, height: c.h }}
          />
          <div data-id={`${dataId}-content`} className="min-h-0 flex-1 overflow-hidden" style={pad}>
            {children}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
            <IosHomeIndicator content={homeContent ?? content} dataId={`${dataId}-home-indicator`} />
          </div>
        </div>
      </div>
    </div>
  );
}
