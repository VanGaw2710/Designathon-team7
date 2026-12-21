'use client';

import { useState } from 'react';
import { Modal, ModalPanel } from '@zen/foundation/modal/Modal';
import { Button } from '@zen/foundation/button/Button';

export function Demo() {
  const [open, setOpen] = useState<null | 'delete' | 'info'>(null);
  return (
    <div className="flex flex-wrap gap-3">
      <Button level="danger-subtle" onClick={() => setOpen('delete')}>Huỷ đơn hàng</Button>
      <Button level="tertiary" onClick={() => setOpen('info')}>Chính sách đổi trả</Button>
      <Modal
        open={open === 'delete'}
        onClose={() => setOpen(null)}
        tone="negative"
        title="Huỷ đơn #A1029?"
        description="Đơn hàng và ưu đãi đi kèm sẽ bị huỷ. Tiền sẽ hoàn về tài khoản trong 3–5 ngày làm việc."
        actions={[{ label: 'Huỷ đơn' }, { label: 'Giữ lại' }]}
      />
      <Modal
        open={open === 'info'}
        onClose={() => setOpen(null)}
        title="Đổi trả trong 30 ngày"
        description="Lỗi do nhà sản xuất được đổi mới miễn phí. Sản phẩm cần còn đủ hộp và phụ kiện."
        actions={[{ label: 'Đã hiểu' }]}
      />
    </div>
  );
}

export function Themes() {
  return (
    <div className="grid w-full justify-items-center gap-6 lg:grid-cols-2">
      <ModalPanel title="Default" description="Hộp thoại thông thường." actions={[{ label: 'Xác nhận' }, { label: 'Huỷ' }]} onClose={() => {}} />
      <ModalPanel tone="negative" title="Xoá tài khoản?" description="Không thể hoàn tác." actions={[{ label: 'Xoá' }, { label: 'Huỷ' }]} onClose={() => {}} />
      <ModalPanel tone="warning" title="Chưa lưu thay đổi" description="Rời trang sẽ mất dữ liệu." actions={[{ label: 'Rời trang' }, { label: 'Ở lại' }]} onClose={() => {}} />
      <ModalPanel tone="info" title="Có bản cập nhật" description="Phiên bản 2.1 đã sẵn sàng." actions={[{ label: 'Cập nhật' }]} onClose={() => {}} />
      <ModalPanel tone="positive" title="Đặt hàng thành công" description="Mã đơn #A1029." actions={[{ label: 'Xem đơn' }, { label: 'Tiếp tục mua' }]} onClose={() => {}} />
    </div>
  );
}

export function Actions() {
  return (
    <div className="grid w-full justify-items-center gap-6 lg:grid-cols-2">
      <ModalPanel title="Single" actions={[{ label: 'Đồng ý' }]} />
      <ModalPanel title="Dual · Horizontal" actions={[{ label: 'Lưu' }, { label: 'Huỷ' }]} />
      <ModalPanel title="Triple · Horizontal" actions={[{ label: 'Lưu' }, { label: 'Lưu nháp' }, { label: 'Huỷ' }]} />
      <ModalPanel title="Triple · Vertical" direction="vertical" actions={[{ label: 'Lưu' }, { label: 'Lưu nháp' }, { label: 'Huỷ' }]} />
    </div>
  );
}

/** Demo nhỏ ở trang tổng quan component (plan-zen Z8) — panel tĩnh, không cần bấm mở */
export function Thumb() {
  return <ModalPanel tone="negative" title="Xoá tài khoản?" description="Không thể hoàn tác." actions={[{ label: 'Xoá' }, { label: 'Huỷ' }]} onClose={() => {}} />;
}
