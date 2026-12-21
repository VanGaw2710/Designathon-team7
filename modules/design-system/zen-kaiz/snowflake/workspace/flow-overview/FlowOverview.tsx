'use client';

/**
 * DỰNG — trang Tổng quan của 1 luồng (Flow viewer v2, 2026-11-23 user): ẢNH chụp tĩnh mọi màn (modules/prototype/scripts/flow-shots.ts) trên 1 canvas, KHÔNG iframe.
 *   Bấm thường / kéo = di canvas · cuộn = di · Ctrl/Cmd + cuộn (pinch) = zoom quanh con trỏ · Shift+1 vừa khung · Shift+0 = 100% ·
 *   BẤM ĐÚP 1 ảnh = mở canvas tương tác của màn đó (/flow/{flow}/{state}). Mỗi khung là link (Tab + Enter, Cmd/Ctrl + bấm = tab mới).
 * Ảnh: thumb 0.5x luôn có (nhẹ khi zoom nhỏ) · zoom > 0.5 điểm ảnh / px CSS thì ảnh 2x đè lên — chỉ khung đang trong vùng nhìn.
 * Xếp kệ theo nhóm (tiêu đề trước " · "), dải ảnh cao khác nhau → mỗi hàng cao theo ảnh cao nhất, canh đỉnh. Số cột tự chọn theo vùng nhìn.
 * Nhãn (tên nhóm + số + tên màn) cỡ chữ cố định ngoài lớp scale, chỉ hiện khi khe trên khung đủ chỗ.
 * v2 bước 2 (2026-11-23): side panel / Thông tin luồng ở layout — trang này chỉ canvas ảnh.
 * v3 (2026-11-29, D13): bỏ tiêu đề luồng bám khung — hàng điều khiển cố định ở mép canvas (CanvasBar) như trang màn: pill breadcrumb
 *   `Nhóm › Flow › Tổng quan` (+ dòng phụ: số màn · ngày chụp · ảnh cũ · cách mở) · đổi thiết bị trên-giữa · zoom dưới-phải.
 *   Cột phải vẫn là Thông tin luồng như cũ (không có DOM sống để Inspect). Nhãn nhỏ trên từng ảnh giữ (tên frame), số màn trong flow.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconAlertTriangleLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { DeviceSwitch, useBreakpoint } from '@zen/snowflake/workspace/breakpoint-switch/BreakpointSwitch';
import { CanvasBar } from '@zen/snowflake/workspace/canvas-bar/CanvasBar';
import { FlowBreadcrumb } from '@zen/snowflake/workspace/flow-breadcrumb/FlowBreadcrumb';
import { ZoomControls } from '@zen/snowflake/workspace/zoom-controls/ZoomControls';
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
import { clampZoom, useCanvasView, type View } from '@zen/recipes/structure/canvas-viewport/useCanvasView';
import { deviceHeight, deviceName } from '@/lib/device';
import { titleGroup } from '@/lib/format';

export type OverviewShot = { thumb: string; full: string; h: number; at: string; warn?: string; cut?: boolean; /** prototype đổi sau lúc chụp (store/shots.ts shotStatus) */ stale?: boolean };
export type OverviewItem = { id: string; title: string; /** số màn trong flow, từ 1 */ no: number; href: string; /** theo breakpoint */ shots: Record<number, OverviewShot> };

/** Chừa chỗ hàng điều khiển (trên) + zoom (đáy) khi "vừa khung" · khoảng cách (px canvas — giãn theo bề ngang khung) · nhãn (px màn hình) */
const FIT_PAD = { top: 116, bottom: 64, side: 48 };
const GAP = { x: 64, y: 96, group: 200, groupX: 240 };
const LABEL = { minW: 96, twoLines: 46, oneLine: 20 };
const GRID = 24;
/** Trần số cột khi tự chọn (bestCols trong layout effect) — dải desktop gần vuông, 28 màn cần ~6 cột mới vừa khung > 5% */
const MAX_COLS = (w: number) => (w >= 1024 ? 8 : 16);

type Frame = { item: OverviewItem; shot?: OverviewShot; x: number; y: number; h: number; group: string; label: string; first: boolean; top: boolean; above: number; span: number };

function layoutFrames(items: OverviewItem[], bp: number, cols: number) {
  const gapY = Math.max(GAP.y, Math.round(bp * 0.12));
  const groupGap = Math.max(GAP.group, Math.round(bp * 0.25));
  const groups: { name: string; items: OverviewItem[] }[] = [];
  for (const it of items) {
    const g = titleGroup(it.title);
    const last = groups[groups.length - 1];
    if (last?.name === g) last.items.push(it);
    else groups.push({ name: g, items: [it] });
  }
  const hOf = (it: OverviewItem) => it.shots[bp]?.h ?? deviceHeight(bp);
  const frames: Frame[] = [];
  let width = 0;
  let bandY = groupGap;
  let bandX = 0;
  let bandCols = 0;
  let bandH = 0;
  const closeBand = () => {
    bandY += bandH + groupGap;
    bandX = bandCols = bandH = 0;
  };
  for (const g of groups) {
    const gc = Math.min(g.items.length, cols);
    if (bandCols && bandCols + gc > cols) closeBand();
    const span = gc * (bp + GAP.x) - GAP.x;
    let y = bandY;
    for (let r = 0; r * cols < g.items.length; r++) {
      const row = g.items.slice(r * cols, r * cols + cols);
      const rowH = Math.max(...row.map(hOf));
      row.forEach((it, i) => {
        const x = bandX + i * (bp + GAP.x);
        const label = it.title.length > g.name.length ? it.title.slice(g.name.length + 3) : it.title;
        frames.push({ item: it, shot: it.shots[bp], x, y, h: hOf(it), group: g.name, label, first: r === 0 && i === 0, top: r === 0, above: r === 0 ? groupGap : gapY, span });
        width = Math.max(width, x + bp);
      });
      y += rowH + gapY;
    }
    bandH = Math.max(bandH, y - gapY - bandY);
    bandCols += gc;
    bandX += span + GAP.groupX;
  }
  if (bandCols) closeBand();
  return { frames, width, height: bandY - groupGap };
}

/** Khung + ảnh — tách memo: kéo / zoom không dựng lại cây ảnh, chỉ khi đổi bố cục hoặc tập khung dùng ảnh 2x */
const Frames = memo(function Frames({ frames, bp, hi, dataId }: { frames: Frame[]; bp: number; hi: ReadonlySet<string>; dataId: string }) {
  return frames.map((f) => (
    <Link
      key={f.item.id}
      href={f.item.href}
      draggable={false}
      data-id={`${dataId}-frame-${f.item.id}`}
      aria-label={`${f.item.title} — mở prototype`}
      // Bấm thường = di canvas (không mở). Enter (detail 0) / Cmd·Ctrl·Shift + bấm = hành vi link mặc định
      onClick={(e) => {
        if (e.detail > 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) e.preventDefault();
      }}
      className="absolute block overflow-hidden rounded-zen-md border zen-bg-layer-3 shadow-zen-bottom_03"
      style={{ left: f.x, top: f.y, width: bp, height: f.h }}
    >
      {f.shot ? (
        <>
          <img src={f.shot.thumb} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full" />
          {hi.has(f.item.id) && <img src={f.shot.full} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full" />}
          {f.shot.cut && <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/6 bg-linear-to-b from-transparent to-(color:--zen-bg-color-layer-3)" />}
        </>
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 zen-bg-neutral_flat_hover p-6 text-center zen-object-tertiary" style={{ fontSize: bp / 16 }}>
          <span className="font-zen-bold">{f.label}</span>
          <span style={{ fontSize: bp / 28 }}>Chưa có ảnh · node modules/prototype/scripts/flow-shots.ts</span>
        </div>
      )}
    </Link>
  ));
});

export type FlowOverviewProps = {
  flowTitle: string;
  /** Nhóm của flow — đoạn đầu breadcrumb */
  group: string;
  items: OverviewItem[];
  dataId?: string;
};

export function FlowOverview({ flowTitle, group, items, dataId = 'flow-overview' }: FlowOverviewProps) {
  const router = useRouter();
  const { bp } = useBreakpoint();
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const { view, viewRef, setView, zoomAt, dragging, startDrag, moveDrag, endDrag } = useCanvasView(viewportRef);
  const [ready, setReady] = useState(false);
  const [cols, setCols] = useState<number | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const layout = useMemo(() => layoutFrames(items, bp, cols ?? MAX_COLS(bp)), [items, bp, cols]);
  /** Chuột trái nhấn xuống — chỉ thành kéo khi đi quá 3px (bấm thường vẫn tới link / bấm đúp) */
  const press = useRef<{ x: number; y: number; id: number } | null>(null);

  const stageRect = useCallback(() => {
    const c = viewportRef.current?.getBoundingClientRect();
    const m = stageRef.current?.getBoundingClientRect();
    return c && m ? { x: m.left - c.left, y: m.top - c.top, width: m.width, height: m.height } : null;
  }, []);

  const fitView = useCallback(
    (w: number, h: number): View | null => {
      const r = stageRect();
      if (!r) return null;
      const availH = r.height - FIT_PAD.top - FIT_PAD.bottom;
      const s = clampZoom(Math.min(1, (r.width - FIT_PAD.side * 2) / w, availH / h));
      return { s, x: r.x + Math.max(FIT_PAD.side, (r.width - w * s) / 2), y: r.y + FIT_PAD.top + Math.max(0, (availH - h * s) / 2) };
    },
    [stageRect],
  );
  const fit = useCallback(() => {
    const v = fitView(layout.width, layout.height);
    if (v) setView(v);
  }, [fitView, layout, setView]);
  const zoomCenter = useCallback(
    (next: number) => {
      const r = stageRect();
      if (r) zoomAt(r.x + r.width / 2, r.y + r.height / 2, next);
    },
    [stageRect, zoomAt],
  );

  /* Mở trang / đổi breakpoint: chọn số cột cho khung to nhất khi vừa khung, rồi đặt camera — trước khi vẽ */
  useLayoutEffect(() => {
    let best = { cols: 1, s: 0 };
    for (let c = 1; c <= Math.min(MAX_COLS(bp), items.length); c++) {
      const l = layoutFrames(items, bp, c);
      const s = fitView(l.width, l.height)?.s ?? 0;
      if (s > best.s + 1e-4) best = { cols: c, s };
    }
    setCols(best.cols);
    const l = layoutFrames(items, bp, best.cols);
    const v = fitView(l.width, l.height);
    if (v) setView(v, true);
    setReady(true);
  }, [items, bp, fitView, setView]);

  /* Phím: Shift+1 vừa khung · Shift+0 = 100% */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || t?.closest('input, textarea, [contenteditable], dialog[open]')) return;
      if (e.code === 'Digit1') fit();
      else if (e.code === 'Digit0') zoomCenter(1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fit, zoomCenter]);

  /** Khung dưới điểm (toạ độ client) */
  const frameAt = (clientX: number, clientY: number) => {
    const c = viewportRef.current?.getBoundingClientRect();
    if (!c) return null;
    const v = viewRef.current;
    const x = (clientX - c.left - v.x) / v.s;
    const y = (clientY - c.top - v.y) / v.s;
    return layout.frames.find((f) => x >= f.x && x <= f.x + bp && y >= f.y && y <= f.y + f.h) ?? null;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button === 0) press.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    else if (e.button === 1 || e.button === 2) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      startDrag(e);
    }
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 3) {
      press.current = null;
      e.currentTarget.setPointerCapture(p.id);
      startDrag({ screenX: e.screenX - (e.clientX - p.x), screenY: e.screenY - (e.clientY - p.y) });
    }
    moveDrag(e);
    if (!dragging) {
      const id = frameAt(e.clientX, e.clientY)?.item.id ?? null;
      if (id !== hover) setHover(id);
    }
  };
  const onPointerUp = () => {
    press.current = null;
    endDrag();
  };

  /* Khung trong vùng nhìn dùng ảnh 2x khi zoom đủ lớn (thumb = 0.5 điểm ảnh / px CSS) */
  const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  const hiKey = useMemo(() => {
    if (!ready || view.s * dpr <= 0.5) return '';
    const c = viewportRef.current?.getBoundingClientRect();
    if (!c) return '';
    const mx = c.width / 2;
    const my = c.height / 2;
    return layout.frames
      .filter((f) => {
        const l = view.x + f.x * view.s;
        const t = view.y + f.y * view.s;
        return f.shot && l < c.width + mx && l + bp * view.s > -mx && t < c.height + my && t + f.h * view.s > -my;
      })
      .map((f) => f.item.id)
      .join(',');
  }, [ready, view, dpr, layout, bp]);
  const hi = useMemo(() => new Set(hiKey ? hiKey.split(',') : []), [hiKey]);

  const hoverFrame = hover ? layout.frames.find((f) => f.item.id === hover) : undefined;
  const latest = items.flatMap((it) => Object.values(it.shots).map((s) => s.at)).sort().pop();
  const staleCount = items.filter((it) => it.shots[bp]?.stale).length;

  return (
    <>
      <div
        ref={viewportRef}
        data-id={`${dataId}-canvas`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setHover(null)}
        onDoubleClick={(e) => {
          const f = frameAt(e.clientX, e.clientY);
          if (f) router.push(f.item.href);
        }}
        onContextMenu={(e) => e.preventDefault()}
        /* QC 2026-11-29: canvas lùi 8px cả 4 cạnh (đợt sau thêm cạnh trái — sát rail) + bo góc (như trang màn, FlowViewer)
            QC 2026-11-29 (đợt 7): thêm viền + shadow nhẹ (shadow-zen-bottom_01) — cả trang màn
            Đợt 8: lùi / viền / shadow dời lên khung `workspace-canvas` (layout.tsx, mọi trang) — canvas chấm trải inset-0 trong khung */
        data-flow-canvas=""
        className={cn('absolute inset-0 overflow-hidden rounded-zen-lg touch-none select-none bg-ws-canvas', dragging ? 'cursor-grabbing' : hover ? 'cursor-pointer' : 'cursor-grab')}
      >
        {/* plan-zen Z7: nền chấm = DotGrid ZEN (trước là background-image ngay trên khung canvas) */}
        <DotGrid gap={GRID} scale={view.s} x={view.x} y={view.y} color="var(--ws-canvas-dot)" dataId={`${dataId}-dots`} />
        <div
          className={cn('absolute left-0 top-0 origin-top-left', !ready && 'invisible')}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
        >
          <Frames frames={layout.frames} bp={bp} hi={hi} dataId={dataId} />
        </div>

        {/* Nhãn — chữ cố định không theo zoom, chỉ chiếm khe phía trên khung: đủ 2 dòng → tên nhóm + tên màn; 1 dòng → gộp; hẹp → ẩn */}
        {ready && (
          <div data-id={`${dataId}-labels`} className="pointer-events-none">
            {layout.frames.map((f) => {
              const room = f.above * view.s;
              const two = room >= LABEL.twoLines;
              const one = room >= LABEL.oneLine;
              const single = f.span <= bp;
              const sameName = f.label === f.group;
              const groupLine = f.first && (two || (one && !single));
              const labelLine = bp * view.s >= LABEL.minW && one && !(groupLine && sameName) && (two || !f.top || single);
              const inlineGroup = f.first && !groupLine;
              const active = f.item.id === hover;
              return (
                <div key={f.item.id} className="absolute flex -translate-y-full flex-col items-start gap-0.5 pb-1" style={{ left: view.x + f.x * view.s, top: view.y + f.y * view.s, width: bp * view.s }}>
                  {groupLine && (
                    <h3 data-id={`${dataId}-group-${f.item.id}`} title={f.group} style={{ maxWidth: f.span * view.s }} className={cn('truncate font-zen-bold zen-object-primary', two ? 'text-zen-body_lg' : 'text-zen-body_sm')}>
                      {f.group}
                    </h3>
                  )}
                  {labelLine && (
                    <p data-id={`${dataId}-label-${f.item.id}`} title={f.item.title} className={cn('flex max-w-full items-center gap-1 text-zen-body_sm', active ? 'font-zen-medium zen-object-primary' : 'zen-object-secondary')}>
                      {f.shot?.warn && (
                        <span title={f.shot.warn} className="flex shrink-0">
                          <Icon glyph={IconAlertTriangleLine} size={16} className="zen-object-warning" />
                        </span>
                      )}
                      <span className="truncate">
                        <span className="tabular-nums zen-object-tertiary">{f.item.no}.</span>{' '}
                        {inlineGroup ? (
                          <>
                            <span className="font-zen-bold zen-object-primary">{f.group}</span>
                            {!sameName && ` · ${f.label}`}
                          </>
                        ) : (
                          f.label
                        )}
                      </span>
                      {f.shot?.stale && (
                        <span data-id={`${dataId}-stale-${f.item.id}`} title="Prototype đã đổi sau lúc chụp — chạy lại node modules/prototype/scripts/flow-shots.ts" className="shrink-0 font-zen-medium zen-object-warning">
                          · Ảnh cũ
                        </span>
                      )}
                    </p>
                  )}
                </div>
              );
            })}
            {hoverFrame && !dragging && (
              <div
                data-id={`${dataId}-hover`}
                aria-hidden
                className="absolute rounded-zen-sm ring-2 ring-(color:--zen-border-color-brand-primary)"
                style={{ left: view.x + hoverFrame.x * view.s, top: view.y + hoverFrame.y * view.s, width: bp * view.s, height: hoverFrame.h * view.s }}
              />
            )}
          </div>
        )}

      </div>

      {/* Vùng nhìn thấy (giữa các khối nổi) — "vừa khung" tính theo vùng này; hàng điều khiển cố định ở mép */}
      <main ref={stageRef} data-id={dataId} className="@container pointer-events-none relative z-10 min-w-0 flex-1">
        <CanvasBar
          dataId={`${dataId}-bar`}
          topLeft={
            <>
              <FlowBreadcrumb dataId={`${dataId}-breadcrumb`} group={group} flowTitle={flowTitle} current="Tổng quan" />
              <p data-id={`${dataId}-meta`} className="pl-3 text-zen-body_sm zen-object-secondary">
                {items.length} màn · {deviceName(bp)} {bp}
                {latest && <span className="zen-object-tertiary"> · ảnh chụp {new Date(latest).toLocaleDateString('vi-VN')}</span>}
                {staleCount > 0 && <span className="font-zen-medium zen-object-warning"> · {staleCount} ảnh cũ</span>}
              </p>
              <p data-id={`${dataId}-hint`} className="pl-3 text-zen-body_sm zen-object-tertiary">
                Bấm đúp một màn để mở prototype tương tác
              </p>
            </>
          }
          topCenter={
            <div className="rounded-zen-pill border zen-bg-layer-3 p-1 shadow-zen-container">
              <DeviceSwitch dataId={`${dataId}-device-switch`} />
            </div>
          }
          bottomRight={<ZoomControls dataId={`${dataId}-zoom`} scale={view.s} onZoom={zoomCenter} onFit={fit} />}
        />
      </main>
    </>
  );
}
