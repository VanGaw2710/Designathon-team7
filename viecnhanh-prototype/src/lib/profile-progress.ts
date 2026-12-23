// Hồ sơ đã đủ để nộp chưa, còn thiếu mục nào. Dùng ở trang Tôi. Mục app chưa có chỗ nhập (ảnh, nơi đã làm) vẫn hiện để biết là cần.
import type { Profile } from "./data";

export type ProfileItem = { key: string; ok: boolean; vi: string; ja: string; en: string };
export function profileItems(p: Profile, x: { scanned: boolean; phone: boolean }): ProfileItem[] {
  return [
    { key: "visa", ok: !!p.visa && !!p.cardExpiry, vi: "Visa và hạn thẻ", ja: "在留資格・期限", en: "Visa and expiry" },
    { key: "card", ok: x.scanned, vi: "Quét thẻ cư trú", ja: "在留カードの撮影", en: "Residence card scan" },
    { key: "skills", ok: Object.keys(p.skills).length > 0, vi: "Tay nghề", ja: "スキル", en: "Skills" },
    { key: "jp", ok: p.jlpt > 0, vi: "Tiếng Nhật", ja: "日本語", en: "Japanese" },
    { key: "place", ok: !!(p.city || p.prefecture), vi: "Nơi ở", ja: "居住地", en: "Location" },
    { key: "phone", ok: x.phone, vi: "Số điện thoại", ja: "電話番号", en: "Phone number" },
    { key: "photo", ok: false, vi: "Ảnh chân dung", ja: "証明写真", en: "Photo" },
    { key: "history", ok: false, vi: "Nơi đã làm", ja: "職務経歴", en: "Work history" },
  ];
}
