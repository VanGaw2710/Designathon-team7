import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type AuthTemplateProps = {
  /** Logo đầu thẻ (ZenLogo) */
  logo?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Slot form — ô nhập, nút chính, đăng nhập bằng bên thứ 3 */
  children: ReactNode;
  /** Dưới thẻ — "Chưa có tài khoản? Đăng ký", điều khoản */
  footer?: ReactNode;
  /** Panel minh hoạ bên trái khi khung rộng (≥ @4xl) — ảnh, lời giới thiệu. Không có = thẻ giữa trang */
  aside?: ReactNode;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * Auth Template — màn đăng nhập / đăng ký / quên mật khẩu: thẻ form giữa vùng (logo · tiêu đề · mô tả · form · chân).
 * Có aside thì khung rộng chia 2 cột (minh hoạ | form), khung hẹp chỉ còn form.
 */
export function AuthTemplate({ logo, title, description, children, footer, aside, className, dataId = 'auth-template' }: AuthTemplateProps) {
  return (
    <div data-ds="AuthTemplate" data-id={dataId} className={cn('@container flex min-h-0 overflow-y-auto zen-bg-layer-1', className)}>
      <div className={cn('grid min-h-full w-full', !!aside && '@4xl:grid-cols-2')}>
        {aside && (
          <aside data-id={`${dataId}-aside`} className="hidden flex-col justify-end gap-4 zen-bg-brand-primary_subtle p-10 @4xl:flex">
            {aside}
          </aside>
        )}
        <main data-id={`${dataId}-main`} className="flex items-center justify-center p-6">
          <div className="flex w-full max-w-[24rem] flex-col gap-6">
            <div data-id={`${dataId}-card`} className="flex flex-col gap-6 rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-3 p-8 shadow-zen-bottom_02">
              <header data-id={`${dataId}-head`} className="flex flex-col items-center gap-3 text-center">
                {logo}
                <h1 className="text-zen-heading_4 zen-object-primary">{title}</h1>
                {description && <p className="text-zen-body_md zen-object-tertiary">{description}</p>}
              </header>
              <div data-id={`${dataId}-form`}>{children}</div>
            </div>
            {footer && <div data-id={`${dataId}-footer`} className="text-center text-zen-body_sm zen-object-tertiary">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
