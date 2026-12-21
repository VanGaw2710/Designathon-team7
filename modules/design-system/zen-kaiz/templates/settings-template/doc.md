---
ten: Settings Template
tang: template
vai_tro: Trang cài đặt — header, cột mục trái, nội dung mục cuộn riêng, thanh lưu dính đáy; khung hẹp cột mục thu thành cột icon.
muc: nhap
slug: settings-template
level: Template
group: Components
order: 129
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: cài đặt, thiết lập, tuỳ chọn, settings, preferences, account settings
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Settings Template: trang cài đặt có cột mục trái và thanh lưu dính đáy."
aid_usage: Truyền các mục vào sections (cần icon), mục đang chọn qua value. Nội dung mục là children, thường FormSection. actions là thanh lưu, chỉ truyền khi có thay đổi chưa lưu.
aid_use_when:
  - "Cài đặt tài khoản, giao diện, thông báo"
  - "Trang cấu hình nhiều nhóm"
aid_dont:
  - text: "Form một lần, không chia mục"
    use: "form"
  - text: "Màn đăng nhập"
    use: "auth-template"
aid_keywords:
  - "cài đặt"
  - "thiết lập"
  - "tuỳ chọn"
  - "settings"
aid_anatomy:
  - part: "Header"
    desc: "Tiêu đề trang."
  - part: "Nav"
    desc: "SidebarNav các mục; khung hẹp thu thành icon."
  - part: "Main"
    desc: "Tiêu đề mục + nội dung cuộn."
  - part: "Actions"
    desc: "Thanh lưu dính đáy."
---
## Import
```tsx
import { SettingsTemplate } from '@zen/templates/settings-template/SettingsTemplate';
```

## Anatomy
`Header` → [`Nav` · (`Main` · `Actions`)].

## Token naming
| Phần | Class |
|---|---|
| Thanh lưu | `zen-bg-layer-3 border-t zen-border-neutral_pale` |
| Tiêu đề mục | `text-zen-heading_4` |

## Do / Don't
- **Do:** Thanh lưu chỉ hiện khi có thay đổi.
- **Do:** Mỗi mục 1 icon để cột thu gọn vẫn đọc được.
- **Don't:** Lưu tự động lẫn nút Lưu cùng lúc.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
3 mục Hồ sơ · Giao diện · Thông báo — sửa 1 ô để thanh lưu hiện; đổi 30rem để cột mục thu thành icon.
