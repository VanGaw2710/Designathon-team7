---
ten: Auth Template
tang: template
vai_tro: Màn đăng nhập, đăng ký, quên mật khẩu — thẻ form giữa vùng có logo, tiêu đề, mô tả, chân; có aside thì khung rộng chia 2 cột minh hoạ và form.
muc: nhap
slug: auth-template
level: Template
group: Components
order: 128
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: đăng nhập, đăng ký, quên mật khẩu, auth, login, sign in, sign up
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Auth Template: màn đăng nhập với thẻ form giữa trang, tuỳ chọn cột minh hoạ."
aid_usage: Form đặt làm children (ô nhập, nút chính). footer cho link đăng ký, điều khoản. aside là cột minh hoạ, chỉ hiện khi khung đủ rộng.
aid_use_when:
  - "Màn đăng nhập, đăng ký, đặt lại mật khẩu"
  - "Màn xác nhận 1 bước cần tập trung"
aid_dont:
  - text: "Form dài nhiều nhóm"
    use: "form"
  - text: "Cài đặt tài khoản"
    use: "settings-template"
aid_keywords:
  - "đăng nhập"
  - "đăng ký"
  - "quên mật khẩu"
  - "auth"
aid_anatomy:
  - part: "Aside"
    desc: "Cột minh hoạ khi khung ≥ 56rem."
  - part: "Card"
    desc: "Thẻ giữa: đầu thẻ + form."
  - part: "Head"
    desc: "Logo, h1, mô tả."
  - part: "Footer"
    desc: "Dưới thẻ."
---
## Import
```tsx
import { AuthTemplate } from '@zen/templates/auth-template/AuthTemplate';
```

## Anatomy
[`Aside`] · `Main` (`Card` (`Head` · `Form`) · `Footer`).

## Token naming
| Phần | Class |
|---|---|
| Thẻ | `zen-bg-layer-3 rounded-zen-2xl zen-border-neutral_pale shadow-zen-bottom_02 p-8` |
| Aside | `zen-bg-brand-primary_subtle` |

## Do / Don't
- **Do:** 1 nút chính duy nhất trong form.
- **Do:** Lỗi hiện ngay dưới ô (TextField error).
- **Don't:** Nhập mật khẩu thật vào demo.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Thẻ đăng nhập — bấm Đăng nhập khi trống email để thấy lỗi.

## @WithAside Biến thể · Có aside
Khung rộng chia 2 cột minh hoạ và form.
