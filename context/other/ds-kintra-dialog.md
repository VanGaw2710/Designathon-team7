---
title: Bảng bật lên KINTRA (Dialog) — bước 4 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Bảng bật lên KINTRA (Dialog) — bước 4

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/Dialog.tsx` · CSS: `app/globals.css` › Dialog · cỡ: `--dialog-*`, `--drawer-w` ở `styles/kintra-tokens.css`.
> Thay cho `Sheet` và `Drawer` cũ. Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Hai kiểu

| `variant` | Hiện ra | Dùng cho |
|---|---|---|
| `sheet` (mặc định) | Mobile trượt từ đáy, từ 744px nằm giữa màn, rộng 480 | Xác nhận, chọn, form ngắn |
| `drawer` | Trượt từ phải, rộng 420 | Bảng cài đặt dài |

## 2. Cách dùng

```tsx
<Dialog open={open} onClose={close} title="Gửi hồ sơ cho nhà máy?" busy={sending} footer={<Button size="lg" block>Gửi hồ sơ</Button>}>
  …
</Dialog>
```

| Prop | Ý nghĩa |
|---|---|
| `title` | Bắt buộc. Trình đọc màn hình đọc câu này đầu tiên |
| `footer` | Nút hành động, luôn thấy ở đáy dù nội dung dài |
| `busy` | Đang gửi: khoá Esc, nút đóng và chạm ra ngoài |
| `dirty` | Đã nhập dở: chạm ra ngoài không đóng, Esc và nút đóng vẫn đóng |

## 3. Bảng tự lo

| Việc | Cách làm |
|---|---|
| Mở | Con trỏ vào ô có `autoFocus`, không có thì vào tiêu đề |
| Tab | Đi vòng trong bảng, không lọt ra trang |
| Đóng | Con trỏ về nút đã mở. Nút đó không còn thì về đầu nội dung trang |
| Nội dung đổi, nút vừa bấm biến mất | Con trỏ về tiêu đề, trình đọc màn hình đọc tiêu đề mới |
| Bảng B mở từ bảng A | Đóng B thì về nút đã mở A |
| Cuộn | Trang phía sau đứng yên, đóng xong giữ nguyên chỗ |
| Đang trượt ra | Giữ nội dung cuối, không nháy chữ |
| Xoay ngang (cao dưới 480) | Cả bảng cuộn, nút nằm cuối nội dung |

## 4. Luật dùng

- Không viết `<dialog>` hay lớp phủ riêng trong màn
- Giữ `<Dialog open={…}>` luôn có mặt. Viết `{open && <Dialog open />}` thì mất chuyển động lúc đóng
- Có hẹn giờ hoặc gọi mạng trong bảng thì phải truyền `busy`
- Có ô nhập hoặc lựa chọn chưa lưu thì truyền `dirty`

## 5. Còn lại

- Vạch ngang ở đầu bảng mobile chỉ để trang trí, chưa vuốt xuống để đóng được
- Toast nằm trên bảng đang mở: xem `ds-kintra-phan-hoi-tien-do.md`
