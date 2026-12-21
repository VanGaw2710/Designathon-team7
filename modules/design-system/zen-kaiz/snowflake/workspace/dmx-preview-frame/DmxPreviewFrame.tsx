'use client';

/**
 * DỰNG — 1 demo ĐMX trong khung docs ZEN (plan-dmx-docs D2): DotGrid ở trang này, iframe trong suốt `/ds/dmx-preview/…` đè lên (Q7).
 *   - Nạp lười + giới hạn (Q2): mọi khung trên trang chung 1 nhóm `live-slots` — chỉ giữ 4 iframe gần vùng nhìn nhất; khung ĐANG THẤY luôn sống.
 *   - Tự cao theo tin `size` của iframe; gỡ iframe vẫn giữ chiều cao cũ → trang không nhảy khi cuộn.
 *   - UI Annotate: bắc cầu mỗi lần nạp, ghi chú nhớ path trang này + `frameId`.
 */
import { useEffect, useRef, useState } from 'react';
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
import { cn } from '@zen/lib/cn';
import { PREVIEW_MSG, type PreviewMsg } from '@/lib/ds-preview';
import { bridgeUiAnnotateNow } from '@/lib/ui-annotate-bridge';
import { createLiveSlots } from './live-slots';

/** Cao tối thiểu — như DsComponentShell: modal / bottom sheet trong demo có chỗ mở */
const MIN_H = 360;
/** Tối đa 4 iframe sống, nạp trước 600px */
const addSlot = createLiveSlots({ max: 4, preload: 600 });

export type DmxPreviewFrameProps = {
  /** `dmxEmbedHref(slug, demo)` */
  src: string;
  title: string;
  /** Id demo trong ghi chú UI Annotate, vd `foundation/button#DemoSize` — không trùng trong 1 trang */
  frameId: string;
  /** Nằm trong khung ví dụ DocSection (đã có viền) → bỏ viền, chỉ bo góc trên */
  inSection?: boolean;
  dataId?: string;
};

export function DmxPreviewFrame({ src, title, frameId, inSection = false, dataId = 'dmx-preview' }: DmxPreviewFrameProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [live, setLive] = useState(false);
  const [height, setHeight] = useState(MIN_H);

  useEffect(() => (boxRef.current ? addSlot(boxRef.current, setLive) : undefined), []);

  useEffect(() => {
    const onMsg = (e: MessageEvent<PreviewMsg>) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow || e.data?.source !== PREVIEW_MSG) return;
      if (e.data.type === 'size' && e.data.height) setHeight(Math.max(MIN_H, e.data.height));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  return (
    <div ref={boxRef} data-id={dataId} className={cn('relative w-full overflow-hidden zen-bg-layer-1_alt', inSection ? 'rounded-t-zen-2xl' : 'rounded-zen-2xl border zen-border-layer-3')}>
      <DotGrid dataId={`${dataId}-dots`} />
      {/* Giữ chỗ bằng chiều cao đã biết kể cả khi iframe bị gỡ */}
      <div className="relative" style={{ height }}>
        {live && (
          <iframe
            ref={frameRef}
            data-id={`${dataId}-frame`}
            data-uia-frame={frameId}
            title={title}
            src={src}
            onLoad={(e) => bridgeUiAnnotateNow(e.currentTarget, frameId)}
            className="block size-full border-0 bg-transparent"
          />
        )}
      </div>
    </div>
  );
}
