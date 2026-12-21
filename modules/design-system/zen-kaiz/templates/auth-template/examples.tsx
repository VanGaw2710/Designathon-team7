'use client';

import { useState } from 'react';
import { AuthTemplate } from '@zen/templates/auth-template/AuthTemplate';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { TextField } from '@zen/foundation/input/Input';
import { Button } from '@zen/foundation/button/Button';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { Link } from '@zen/foundation/link/Link';
import { IconLock01Line, IconMail01Line } from '@zen/foundation/icon/icons';

function LoginForm({ dataId }: { dataId: string }) {
  const [error, setError] = useState<string>();
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get('email');
        setError(email ? undefined : 'Nhập email để đăng nhập');
      }}
      data-id={dataId}
    >
      <TextField name="email" type="email" label="Email" leadingIcon={IconMail01Line} placeholder="ban@congty.vn" error={error} dataId={`${dataId}-email`} />
      <TextField name="password" type="password" label="Mật khẩu" leadingIcon={IconLock01Line} dataId={`${dataId}-password`} />
      <div className="flex items-center justify-between">
        <Checkbox label="Ghi nhớ" dataId={`${dataId}-remember`} />
        <Link href="#" dataId={`${dataId}-forgot`}>Quên mật khẩu?</Link>
      </div>
      <Button type="submit" level="primary" dataId={`${dataId}-submit`}>Đăng nhập</Button>
    </form>
  );
}

/** Thẻ đăng nhập giữa vùng — bấm Đăng nhập khi trống email để thấy lỗi */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale" data-id="auth-template-demo">
      <AuthTemplate
        className="h-160"
        logo={<ZenLogo variant="mark" size={40} />}
        title="Đăng nhập workspace"
        description="Dùng tài khoản công ty để tiếp tục."
        footer={<>Chưa có tài khoản? <Link href="#" dataId="auth-template-demo-signup">Đăng ký</Link></>}
        dataId="auth-template-demo-page"
      >
        <LoginForm dataId="auth-template-demo-form" />
      </AuthTemplate>
    </div>
  );
}

/** Có aside — khung rộng chia 2 cột (minh hoạ | form) */
export function WithAside() {
  return (
    <div className="w-[64rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale" data-id="auth-template-aside">
      <AuthTemplate
        className="h-160"
        logo={<ZenLogo variant="mark" size={40} />}
        title="Đăng nhập workspace"
        aside={
          <>
            <ZenLogo variant="full" size={28} />
            <p className="text-zen-heading_4 zen-object-primary">Mọi thứ của một dự án ở một chỗ.</p>
            <p className="text-zen-body_md zen-object-tertiary">Tài liệu, luồng, Design System và research — cùng một nơi.</p>
          </>
        }
        dataId="auth-template-aside-page"
      >
        <LoginForm dataId="auth-template-aside-form" />
      </AuthTemplate>
    </div>
  );
}
