/**
 * DỰNG — hàng điều khiển cố định ở mép vùng canvas Flow viewer (v3, 2026-11-29, D13 — mẫu của thầy: canvas chỉ chứa khung màn):
 * trên-trái (breadcrumb) · trên-giữa (đổi thiết bị) · trên-phải (nút) · dưới-giữa (toolbar 4 mode, D7) · dưới-phải (zoom).
 * Nằm trong `main` (vùng nhìn thấy giữa side panel và cột phải) → đứng yên khi pan / zoom, không bị nút "Ghi chú UI" của UI Annotate đè.
 * Vùng canvas hẹp (< @2xl — vd 1280 có đủ 2 panel): cụm giữa dồn sang phải để breadcrumb đủ chỗ; rộng thì cụm giữa nằm chính giữa.
 * Cha phải có class `@container`. `data-chrome` → Cmd/Ctrl + \ ẩn được. Chuột xuyên qua chỗ trống xuống canvas. Chỉ bố cục — nội dung do trang truyền vào.
 */
import type { ReactNode } from 'react';

export type CanvasBarProps = {
  topLeft?: ReactNode;
  topCenter?: ReactNode;
  topRight?: ReactNode;
  bottomCenter?: ReactNode;
  bottomRight?: ReactNode;
  dataId: string;
};

export function CanvasBar({ topLeft, topCenter, topRight, bottomCenter, bottomRight, dataId }: CanvasBarProps) {
  return (
    <>
      <div data-id={`${dataId}-top`} data-chrome="" className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-3 @2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col items-start gap-1 [&>*]:pointer-events-auto">{topLeft}</div>
        <div className="flex justify-center [&>*]:pointer-events-auto">{topCenter}</div>
        <div className="flex min-w-0 justify-end [&>*]:pointer-events-auto">{topRight}</div>
      </div>
      <div data-id={`${dataId}-bottom`} data-chrome="" className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center">
        <div className="pointer-events-auto">{bottomCenter}</div>
        {bottomRight && <div className="pointer-events-auto absolute bottom-0 right-0">{bottomRight}</div>}
      </div>
    </>
  );
}
