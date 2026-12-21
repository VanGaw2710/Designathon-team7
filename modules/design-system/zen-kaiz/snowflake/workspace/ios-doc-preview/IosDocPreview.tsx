/**
 * DỰNG — phần "Hiển thị" của từng section trang docs thư viện iOS · Device (QC 2026-11-29). Khoá = `{slug}/{section id}` trong src/lib/ios-ds.ts.
 * Khung iPhone thu nhỏ (scale) để vừa vùng docs — số đo trong Rule là số thật.
 */
import { IosHomeIndicator } from '@zen/snowflake/workspace/ios-home-indicator/IosHomeIndicator';
import { IosStatusBar } from '@zen/snowflake/workspace/ios-status-bar/IosStatusBar';
import { IosDeviceFrame } from '@zen/snowflake/workspace/ios-device-frame/IosDeviceFrame';
import { IOS_MODELS, type IosModel } from '@/lib/device';

/** Màn mẫu trong khung — khối xám giữ chỗ */
function Placeholder({ dataId }: { dataId: string }) {
  return (
    <div data-id={dataId} className="flex size-full flex-col gap-3 p-4">
      <div className="h-8 w-2/3 rounded-zen-md zen-bg-neutral_subtle" />
      <div className="h-40 rounded-zen-md zen-bg-neutral_pale" />
      <div className="h-4 w-full rounded-zen-md zen-bg-neutral_pale" />
      <div className="h-4 w-4/5 rounded-zen-md zen-bg-neutral_pale" />
    </div>
  );
}

/** Mẫu 2 nền: sáng (content dark) · tối (content light) */
function OnBoth({ dataId, render }: { dataId: string; render: (content: 'dark' | 'light') => React.ReactNode }) {
  return (
    <div data-id={dataId} className="flex max-w-full flex-col gap-3" style={{ width: IOS_MODELS['iphone-16-pro'].w }}>
      <div data-id={`${dataId}-light`} className="overflow-hidden rounded-zen-md border zen-bg-white">{render('dark')}</div>
      <div data-id={`${dataId}-dark`} className="overflow-hidden rounded-zen-md zen-bg-black">{render('light')}</div>
    </div>
  );
}

export function IosDocPreview({ slug, id, dataId = 'ios-doc-preview' }: { slug: string; id: string; dataId?: string }) {
  const key = `${slug}/${id}`;
  const d = `${dataId}-${slug}-${id}`;
  switch (key) {
    case 'iphone-frame/mac-dinh':
      return (
        <IosDeviceFrame model="iphone-16-pro" scale={0.6} dataId={d}>
          <Placeholder dataId={`${d}-screen`} />
        </IosDeviceFrame>
      );
    case 'iphone-frame/doi-may':
      return (
        <div data-id={d} className="flex flex-wrap items-end justify-center gap-6">
          {(Object.keys(IOS_MODELS) as IosModel[]).map((m) => (
            <figure key={m} data-id={`${d}-${m}`} className="flex flex-col items-center gap-2">
              <IosDeviceFrame model={m} scale={0.4} dataId={`${d}-${m}`} />
              <figcaption className="text-zen-body_sm zen-object-secondary">
                {IOS_MODELS[m].label} · {IOS_MODELS[m].w}×{IOS_MODELS[m].h}
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case 'iphone-frame/nen-toi':
      return (
        <IosDeviceFrame model="iphone-16-pro" content="light" safeArea={false} scale={0.6} dataId={d}>
          <div data-id={`${d}-screen`} className="size-full zen-bg-brand-primary" />
        </IosDeviceFrame>
      );
    case 'status-bar/mau-chu':
      return <OnBoth dataId={d} render={(c) => <IosStatusBar model="iphone-16-pro" content={c} dataId={`${d}-${c}-bar`} />} />;
    case 'home-indicator/mau-thanh':
      return <OnBoth dataId={d} render={(c) => <IosHomeIndicator content={c} dataId={`${d}-${c}-bar`} />} />;
    default:
      return null;
  }
}
