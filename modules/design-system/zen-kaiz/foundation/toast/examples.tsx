'use client';

import { Toaster, useToast } from '@zen/foundation/toast/Toaster';
import { Toast } from '@zen/foundation/toast/Toast';
import { Button } from '@zen/foundation/button/Button';

function Triggers() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button size="sm" onClick={() => toast({ tone: 'positive', title: 'Đã thêm vào giỏ', description: 'Tivi Samsung 55 inch', actionLabel: 'Xem giỏ' })}>Thêm vào giỏ</Button>
      <Button size="sm" level="tertiary" onClick={() => toast({ tone: 'subtle', title: 'Đã xoá 1 sản phẩm', actionLabel: 'Hoàn tác' })}>Xoá</Button>
      <Button size="sm" level="danger-subtle" onClick={() => toast({ tone: 'negative', title: 'Không thể kết nối', description: 'Kiểm tra mạng và thử lại' })}>Lỗi</Button>
      <Button size="sm" level="flat" onClick={() => toast({ tone: 'neutral', title: 'Đã copy mã giảm giá' })}>Copy mã</Button>
    </div>
  );
}

export function Demo() {
  return (
    <div className="relative h-80 w-full max-w-sm overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-1">
      <Toaster contained>
        <div className="p-6">
          <Triggers />
        </div>
      </Toaster>
    </div>
  );
}

export function Types() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Toast tone="neutral" title="Neutral" description="Thông báo trung tính" onClose={() => {}} />
      <Toast tone="info" title="Info" description="Đơn hàng đang giao" onClose={() => {}} />
      <Toast tone="positive" title="Positive" description="Thanh toán thành công" onClose={() => {}} />
      <Toast tone="warning" title="Warning" description="Sắp hết phiên đăng nhập" onClose={() => {}} />
      <Toast tone="negative" title="Negative" description="Thanh toán thất bại" onClose={() => {}} />
      <Toast tone="subtle" title="Subtle" description="Nền popover kính mờ" onClose={() => {}} />
    </div>
  );
}

export function Content() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Toast title="Chỉ tiêu đề" />
      <Toast tone="info" title="Tiêu đề + mô tả" description="Mô tả ngắn 1 dòng" />
      <Toast tone="positive" title="Có hành động" actionLabel="Hoàn tác" onClose={() => {}} />
      <Toast tone="subtle" title="Có thanh thời gian" description="Tự đóng sau 6 giây" duration={6000} onClose={() => {}} />
    </div>
  );
}

/** Demo nhỏ ở trang tổng quan component (plan-zen Z8) — toast tĩnh */
export function Thumb() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Toast tone="positive" title="Đã thêm vào giỏ" description="iPhone 16 Pro Max 256GB" onClose={() => {}} />
      <Toast tone="info" title="Đơn hàng đang giao" description="Dự kiến 14:00 hôm nay" onClose={() => {}} />
    </div>
  );
}
