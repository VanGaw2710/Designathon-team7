"use client";
// N18 · Gợi ý Plus (PRD L4-R07): chỉ mở khi người dùng bấm một mục "Có trong Plus" ở N05, N14, N16.
// Không tự bật lên, không dùng ở N06 · N07 · N08 · N11 · N13 (LC-02). Không nhắc nhà máy tặng Plus (LC-09).
import Link from "next/link";
import { Icon, Sheet } from "../ui";
import { PRICES } from "@vn/lib/hr-state";
import { yen } from "@vn/lib/pay";
import { useT } from "@vn/lib/i18n";

export type PlusReason = "learn" | "cv" | "docs" | "payslip" | "interview";

export function PlusSheet({ open, onClose, reason = "learn" }: { open: boolean; onClose: () => void; reason?: PlusReason }) {
  const t = useT();
  const feat = {
    learn: { icon: "graduation-hat", name: t("Ôn thi chứng chỉ", "資格試験対策", "Certificate exam prep"), what: t("Toàn bộ câu luyện theo đề thật, giải thích bằng tiếng Việt, nhắc lịch thi ở Aichi.", "本試験形式の全問題とベトナム語解説、愛知の試験日リマインダー。", "All practice questions from real tests, explained in Vietnamese, with Aichi exam reminders.") },
    cv: { icon: "file-check", name: t("CV tiếng Nhật (履歴書)", "履歴書の作成", "Japanese CV (履歴書)"), what: t("Điền bằng tiếng Việt, AI dịch và trình bày đúng mẫu 履歴書 để nộp nơi khác hoặc mang theo khi phỏng vấn.", "ベトナム語で入力すると、AIが履歴書の書式に整えて翻訳します。", "Write in Vietnamese; AI translates and formats it as a proper 履歴書.") },
    docs: { icon: "file-shield", name: t("Trợ lý giấy tờ", "書類アシスタント", "Paperwork assistant"), what: t("Đọc giúp thư từ cục xuất nhập cảnh, thuế, bảo hiểm và nhắc hạn gia hạn thẻ cư trú.", "入管・税金・保険の書類を読み解き、在留カード更新期限をお知らせ。", "Reads immigration, tax and insurance letters for you and reminds you to renew your residence card.") },
    payslip: { icon: "receipt", name: t("Soi phiếu lương", "給与明細チェック", "Payslip check"), what: t("Chụp phiếu lương, AI giải thích từng dòng khấu trừ và báo chỗ bất thường.", "給与明細を撮影すると、控除の内訳をAIが説明し、異常を知らせます。", "Snap your payslip; AI explains each deduction and flags anything unusual.") },
    interview: { icon: "message-chat-circle", name: t("Luyện phỏng vấn", "面接練習", "Interview practice"), what: t("Luyện câu hỏi phỏng vấn nhà máy bằng tiếng Nhật, có gợi ý trả lời.", "工場面接の質問を日本語で練習、回答例つき。", "Practise factory interview questions in Japanese with sample answers.") },
  }[reason];

  return (
    <Sheet open={open} onClose={onClose} title={<span className="flex items-center gap-2"><span className="badge badge-solid">Plus</span>{feat.name}</span>}
      footer={
        <div className="grid gap-2">
          <Link href="/worker/plus" onClick={onClose} className="btn btn-lg btn-primary pressable">{t("Xem gói Plus", "Plusプランを見る", "See the Plus plan")}<Icon name="arrow-right" /></Link>
          <button className="btn btn-lg btn-flat pressable" onClick={onClose}>{t("Để sau", "あとで", "Not now")}</button>
        </div>
      }>
      <div className="grid gap-4">
        <div className="flex gap-3 items-start">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-subtle"><Icon name={feat.icon as "graduation-hat"} size={22} /></span>
          <p>{feat.what}</p>
        </div>
        <p className="t-sm text-muted">{t(`${yen(PRICES.plusMonthly)}/tháng · giá minh hoạ · dùng thử 1 tháng`, `月${yen(PRICES.plusMonthly)}・価格は例示・1ヶ月無料体験`, `${yen(PRICES.plusMonthly)}/month · illustrative price · 1-month trial`)}</p>
        <p className="flex gap-2 font-medium"><Icon name="shield-tick" />{t("Tìm việc và ứng tuyển vẫn miễn phí.", "求人検索と応募はずっと無料です。", "Finding and applying for jobs stays free.")}</p>
      </div>
    </Sheet>
  );
}
