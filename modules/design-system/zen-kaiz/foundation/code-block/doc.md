---
ten: Code Block
tang: foundation
vai_tro: Hiển thị mã — Code nằm trong câu, CodeBlock nhiều dòng có tên file, nhãn ngôn ngữ, số dòng, cuộn ngang hoặc xuống dòng, nút copy.
muc: nhap
slug: code-block
level: Molecule
group: Components
order: 95
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: khối mã, đoạn mã, copy code, mã nguồn, lệnh terminal, code block, code snippet, inline code, pre
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Code Block: khối hiển thị mã nhiều dòng có nút copy, kèm Code cho đoạn mã ngắn trong câu."
aid_usage: Dùng CodeBlock cho lệnh hoặc đoạn mã nhiều dòng, truyền title là tên file và language là nhãn ngôn ngữ. Mã dài mặc định cuộn ngang để giữ thụt lề, bật wrap cho lệnh một dòng rất dài. Tên prop hay đường dẫn trong câu thì dùng Code.
aid_use_when:
  - "Ví dụ import component trong trang tài liệu"
  - "Lệnh terminal để chạy kiểm tra"
  - "Tên prop hoặc đường dẫn file nằm trong đoạn văn"
aid_dont:
  - text: "Hiển thị phím tắt bàn phím"
    use: "kbd"
  - text: "Ô cho người dùng nhập nhiều dòng"
    use: "input"
aid_keywords:
  - "khối mã"
  - "đoạn mã"
  - "copy code"
  - "lệnh terminal"
  - "code block"
  - "code snippet"
  - "inline code"
aid_anatomy:
  - part: "Bar"
    desc: "Thanh trên có title và nhãn language, chỉ hiện khi có ít nhất một trong hai."
  - part: "Copy Button"
    desc: "Nút copy toàn bộ mã, đổi sang dấu check trong 1,6 giây. Không có thanh trên thì nổi ở góc phải."
  - part: "Code Area"
    desc: "Vùng pre font mono, cuộn ngang hoặc xuống dòng theo wrap, giới hạn cao bằng maxLines."
  - part: "Line Number"
    desc: "Số dòng dính bên trái khi bật lineNumbers, không chọn được khi bôi đen."
---
## Import
```tsx
import { Code, CodeBlock } from '@zen/foundation/code-block/CodeBlock';
```

## Anatomy
`Bar` (title · language · Copy) + `pre` (font mono, Body/Small) · mỗi dòng 1 hàng, số dòng `sticky left-0`.
`Code` inline: nền Neutral/Pale, viền mảnh, cỡ chữ 0.875em theo chữ xung quanh.

## Props CodeBlock
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `code` | `string` | — | Bỏ 1 dòng trống cuối |
| `language` · `title` | `string` | — | Có 1 trong 2 → hiện thanh trên |
| `wrap` | `boolean` | `false` | false = cuộn ngang |
| `copyable` · `lineNumbers` | `boolean` | `true` · `false` | |
| `maxLines` | `number` | — | Quá thì cuộn dọc |
| `dataId` | `string` | `'code-block'` | `-bar` `-copy` |

## Token naming
| Phần | Class |
|---|---|
| Khung | `zen-bg-layer-2_alt zen-border-neutral_pale rounded-zen-md` |
| Mã | `font-mono text-zen-body_sm zen-object-primary` |
| Inline | `zen-bg-neutral_pale zen-border-neutral_pale rounded-zen-xs` |

## Do / Don't
- **Do:** mã docs nhiều dòng luôn có `language` để người đọc biết dán vào đâu.
- **Don't:** tô màu cú pháp bằng hex — Foundation chỉ dùng token semantic. Khối mã tối có tô màu của trang docs (`docs/CodeBlock.tsx`) là lớp docs, chưa gộp (Z8).

## A11y
`pre` có `tabIndex=0` + `aria-label` → Tab vào rồi cuộn ngang bằng phím mũi tên. Nút copy đổi `aria-label` "Đã copy".

## @Demo UI Demo
Tên file + ngôn ngữ + copy.

## @Variants Biến thể · Số dòng · cuộn · xuống dòng · giới hạn cao
`lineNumbers` · cuộn ngang (mặc định) · `wrap` · `maxLines={5}`.

## @Inline Biến thể · Code trong câu
