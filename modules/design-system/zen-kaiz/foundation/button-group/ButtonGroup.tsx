import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ButtonGroupProps = {
  /** Các Button / IconButton — thứ tự đọc = thứ tự hiển thị */
  children: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  /** Dính liền: bỏ khoảng cách + bo góc ở chỗ nối (thanh công cụ, phân trang). Tắt = cách nhau gap */
  attached?: boolean;
  /** Mỗi nút giãn đều full chiều ngang khung — dùng cho mobile */
  block?: boolean;
  /** Thiếu chỗ: wrap = xuống dòng · scroll = cuộn ngang (giữ 1 hàng). Nhiều lệnh hơn chỗ → gom phần thừa vào PopoverMenu "…" làm nút cuối */
  overflow?: 'wrap' | 'scroll';
  /** Nhãn nhóm cho trình đọc màn hình (vd "Định dạng chữ") */
  label?: string;
  className?: string;
  dataId?: string;
};

/* Bo góc chỗ nối: con giữa vuông, con đầu / cuối giữ bo phía ngoài. -ml-px / -mt-px để viền tertiary không dày đôi */
const ATTACHED = {
  horizontal:
    'gap-0 [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>*:focus-visible]:z-10',
  vertical:
    'gap-0 [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:focus-visible]:z-10',
};

/**
 * Button Group — gom các nút cùng chủ đề thành 1 khối (role="group").
 * Không đổi style nút bên trong — chỉ lo khoảng cách, bo góc chỗ nối, chiều xếp và cách tràn.
 */
export function ButtonGroup({ children, orientation = 'horizontal', attached, block, overflow = 'wrap', label, className, dataId }: ButtonGroupProps) {
  const vertical = orientation === 'vertical';
  return (
    <div
      role="group"
      aria-label={label}
      data-ds="ButtonGroup"
      data-id={dataId}
      className={cn(
        'flex',
        vertical ? 'flex-col items-stretch' : 'flex-row items-center',
        !vertical && (overflow === 'scroll' ? 'flex-nowrap overflow-x-auto [scrollbar-width:none]' : 'flex-wrap'),
        attached ? ATTACHED[orientation] : 'gap-2',
        attached && !vertical && overflow === 'wrap' && 'flex-nowrap',
        block && (vertical ? 'w-full' : 'w-full [&>*]:flex-1'),
        className,
      )}
    >
      {children}
    </div>
  );
}
