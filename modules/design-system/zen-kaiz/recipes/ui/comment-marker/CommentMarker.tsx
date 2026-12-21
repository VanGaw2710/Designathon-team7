'use client';

import { forwardRef, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { IconCheckLine, IconPlusLine } from '@zen/foundation/icon/icons';

export type CommentMarkerStatus = 'open' | 'resolved' | 'draft';

export type CommentMarkerProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Số thứ tự ghi chú (hiện trong pin) — bỏ trống thì hiện avatar tác giả */
  index?: number;
  /** Tác giả — ảnh / chữ cái đầu khi không có index; luôn đọc trong nhãn */
  author?: { name: string; src?: string };
  /** open = đang mở (Brand) · resolved = đã xử lý (xám + dấu check) · draft = ghi chú mới đang viết (viền đứt, dấu +) */
  status?: CommentMarkerStatus;
  /** Đang chọn — pin phóng to, có vòng sáng */
  active?: boolean;
  /** Số ghi chú gộp ở cùng chỗ (cụm) — ≥ 2 hiện badge đếm */
  count?: number;
  /** Có ghi chú mới chưa đọc — chấm đỏ góc */
  unread?: boolean;
  /** Toạ độ trên canvas (% hoặc token độ dài) — có thì pin tự đặt absolute, mũi pin chỉ đúng điểm */
  x?: string;
  y?: string;
  /** Nhãn trình đọc màn hình — mặc định "Ghi chú 3 của Mai, đang mở" */
  label?: string;
  dataId?: string;
};

const STATUS_LABEL: Record<CommentMarkerStatus, string> = { open: 'đang mở', resolved: 'đã xử lý', draft: 'đang viết' };

/**
 * CommentMarker — pin ghi chú trên canvas / ảnh màn hình (giọt nước, mũi nhọn góc dưới trái chỉ đúng điểm x/y).
 * Trạng thái open · resolved · draft × active · cụm (count) · chưa đọc. Chỉ là cái pin — khung đọc / trả lời ghi chú đặt trong Popover / panel.
 * Hiện: pop từ mũi pin (spring) · active phóng 1.15.
 */
export const CommentMarker = forwardRef<HTMLButtonElement, CommentMarkerProps>(function CommentMarker(
  { index, author, status = 'open', active, count, unread, x, y, label, className, style, dataId = 'comment-marker', ...rest },
  ref,
) {
  const placed = x != null && y != null;
  const name = label ?? [`Ghi chú${index != null ? ` ${index}` : ''}`, author && `của ${author.name}`, STATUS_LABEL[status], count && count > 1 ? `${count} ghi chú` : '', unread ? 'có ghi chú mới' : '']
    .filter(Boolean)
    .join(', ');
  const pos: CSSProperties | undefined = placed ? { left: x, top: y, ...style } : style;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={name}
      aria-pressed={active}
      data-ds="CommentMarker"
      data-id={dataId}
      style={pos}
      className={cn(
        'group/pin pressable inline-flex origin-bottom-left animate-zen-pop',
        // Mũi pin ở góc dưới trái = điểm (x, y)
        placed && 'absolute -translate-y-full',
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          'relative inline-flex size-8 origin-bottom-left items-center justify-center rounded-zen-pill rounded-bl-none border-2 shadow-zen-bottom_02 transition-[transform,box-shadow] duration-(--transition-duration-zen-base) ease-zen-spring',
          status === 'open' && 'border-(color:--zen-bg-color-layer-2) zen-bg-brand-primary zen-object-onbrand',
          status === 'resolved' && 'border-(color:--zen-bg-color-layer-2) zen-bg-neutral_subtle zen-object-secondary',
          status === 'draft' && 'border-dashed zen-border-brand-primary zen-bg-layer-2 zen-object-brand-primary',
          active ? 'scale-115 shadow-[0_0_0_4px_var(--zen-border-color-selected-neutral_subtle)]' : 'group-hover/pin:scale-110',
        )}
      >
        {status === 'draft' ? (
          <Icon glyph={IconPlusLine} size={16} />
        ) : index != null ? (
          <span className="text-zen-body_sm font-zen-bold tabular-nums">{index}</span>
        ) : author ? (
          <Avatar src={author.src} name={author.name} size="xs" />
        ) : null}
        {status === 'resolved' && (
          <span className="absolute -right-1 -bottom-1 inline-flex size-4 items-center justify-center rounded-zen-pill border-2 border-(color:--zen-bg-color-layer-2) zen-bg-success zen-object-onbrand">
            <Icon glyph={IconCheckLine} size={12} />
          </span>
        )}
        {count != null && count > 1 && (
          <span className="absolute -top-2 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-zen-pill zen-bg-neutral px-1 text-zen-caption font-zen-medium zen-object-inverse_strong tabular-nums">{count}</span>
        )}
        {unread && !(count != null && count > 1) && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-zen-pill border-2 border-(color:--zen-bg-color-layer-2) zen-bg-error" />}
      </span>
    </button>
  );
});
