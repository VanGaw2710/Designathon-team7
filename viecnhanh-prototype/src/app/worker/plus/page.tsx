"use client";
// N17 · Gói HitoGo Plus (PRD L4 §6 N17, report §4.1 W3). Plus bán HỌC + GIẤY TỜ, không bán việc giới thiệu việc làm:
// tìm việc / ứng tuyển luôn miễn phí (LC-02), Plus không làm hồ sơ được ưu tiên. Giá + thanh toán là minh hoạ / mô phỏng (LC-12).
// URL: ?demo=profile (chưa dùng) · ?demo=plus-trial · ?demo=plus-gifted · ?state=expired · ?sheet=open (mở sẵn bảng mua).
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Icon, InlineNote, Dialog, toast, Surface, Badge } from "@vn/components/ui";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { PRICES, type PlusState } from "@vn/lib/hr-state";
import { useLang, useT } from "@vn/lib/i18n";
import { yen } from "@vn/lib/pay";
import { simNow, urlParam, useApp } from "@vn/lib/store";

export default function PlusPage() {
  const t = useT();
  const lang = useLang();
  const s = useApp();
  const now = simNow(s.clock, s.config.speed);
  const [override, setOverride] = useState<PlusState | null>(null);
  const [sheet, setSheet] = useState(false);
  const [justBought, setJustBought] = useState(false);
  useEffect(() => {
    if (urlParam("state") === "expired") setOverride({ status: "expired", until: now - 3 * 864e5 });
    if (urlParam("sheet") === "open") setSheet(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const plus = override ?? s.plus;
  const st = plus.status === "trial" || plus.status === "gifted" ? (plus.until && plus.until < now ? "expired" : plus.status) : plus.status;
  const daysLeft = plus.until ? Math.max(0, Math.ceil((plus.until - now) / 864e5)) : 0;
  const dateStr = (ms?: number) => (ms ? new Date(ms).toLocaleDateString(lang === "vi" ? "vi-VN" : lang === "ja" ? "ja-JP" : "en-GB") : "");
  const price = yen(PRICES.plusMonthly);

  const startTrial = () => {
    s.setPlus({ status: "trial", until: now + 30 * 864e5 });
    setOverride(null);
    setSheet(false);
    setJustBought(true);
    toast(t("Đã bật dùng thử Plus (mô phỏng)", "Plus無料体験を開始しました（シミュレーション）", "Plus trial started (simulated)"), "check-circle");
  };

  const perks = [
    { icon: "graduation-hat", n: t("Ôn thi chứng chỉ", "資格試験対策", "Certificate exam prep"), d: t("Xe nâng, móc cẩu, hàn, tiện, tiếng Nhật — giải thích bằng tiếng Việt", "フォークリフト・玉掛け・溶接・旋盤・日本語をベトナム語で解説", "Forklift, slinging, welding, lathe, Japanese — explained in Vietnamese") },
    { icon: "file-check", n: t("CV tiếng Nhật (履歴書)", "履歴書の作成", "Japanese CV (履歴書)"), d: t("Viết bằng tiếng Việt, AI dịch và trình bày đúng mẫu", "ベトナム語で入力、AIが書式どおりに翻訳", "Write in Vietnamese, AI formats and translates") },
    { icon: "message-chat-circle", n: t("Luyện phỏng vấn", "面接練習", "Interview practice"), d: t("Câu hỏi phỏng vấn nhà máy bằng tiếng Nhật, có gợi ý trả lời", "工場面接の質問を日本語で、回答例つき", "Factory interview questions in Japanese, with sample answers") },
    { icon: "receipt", n: t("Soi phiếu lương", "給与明細チェック", "Payslip check"), d: t("AI giải thích từng dòng khấu trừ, báo chỗ bất thường", "控除の内訳をAIが説明し、異常を通知", "AI explains each deduction and flags anything odd") },
    { icon: "file-shield", n: t("Trợ lý giấy tờ", "書類アシスタント", "Paperwork assistant"), d: t("Đọc thư cục xuất nhập cảnh, thuế, bảo hiểm; nhắc hạn thẻ cư trú", "入管・税・保険の書類を読み解き、在留カード期限を通知", "Reads immigration, tax, insurance letters; card renewal reminders") },
  ] as const;

  const free = [
    t("Xem việc, AI chấm mức phù hợp", "求人閲覧・AI適合判定", "Browse jobs, AI fit check"),
    t("Ứng tuyển, theo dõi hồ sơ, HR trả lời trong 24 giờ", "応募・状況確認・HRは24時間以内に返信", "Apply, track, HR replies within 24h"),
    t("Hỏi trợ lý AI", "AIアシスタントへの質問", "Ask the AI assistant"),
    t("Học an toàn trước ngày đầu", "初日前の安全教育", "Safety training before day 1"),
    t("Báo việc qua Zalo, ứng lương đã làm", "Zalo通知・勤務済み給与の前払い", "Zalo job alerts, earned-wage access"),
  ];

  return (
    <Screen className="max-w-[760px] lg:mx-auto lg:pt-3">
      <TopBar back="/worker/profile" title="HitoGo Plus" />
      <div className="px-3 lg:px-0 pb-28 lg:pb-10 grid gap-3">
        <Surface as="section" pad="lg" data-reveal data-id="plus-status">
          <Badge tone="solid" className="mb-3">Plus</Badge>
          <h1 className="t-h3">{t("Gói học và giấy tờ cho người đi làm ở Nhật", "日本で働く人のための学習・書類サポート", "Learning and paperwork help for working in Japan")}</h1>
          <p className="text-muted mt-2">{t("Plus giúp bạn học thêm chứng chỉ và lo giấy tờ. Plus không làm hồ sơ được ưu tiên hay xếp cao hơn khi ứng tuyển.", "Plusは資格学習と書類手続きを助けます。応募時にプロフィールが優先・上位表示されることはありません。", "Plus helps you earn certificates and handle paperwork. It never prioritises or ranks your applications higher.")}</p>

          <div className="mt-3 rounded-2xl bg-subtle p-3" aria-live="polite">
            {st === "none" && <p><b>{t("Bạn chưa dùng Plus.", "Plusは未利用です。", "You're not on Plus.")}</b> {t("Dùng thử miễn phí 1 tháng.", "1ヶ月無料でお試しできます。", "Try it free for 1 month.")}</p>}
            {st === "trial" && <p><b>{justBought ? t("Đã bật dùng thử (mô phỏng).", "無料体験を開始しました（シミュレーション）。", "Trial started (simulated).") : t("Đang dùng thử.", "無料体験中。", "On a free trial.")}</b> {t(`Còn ${daysLeft} ngày, tới ${dateStr(plus.until)}.`, `残り${daysLeft}日（${dateStr(plus.until)}まで）。`, `${daysLeft} days left, until ${dateStr(plus.until)}.`)}</p>}
            {st === "gifted" && <p><b>{t(`Được ${plus.by} tặng.`, `${plus.by}からのプレゼント。`, `Gifted by ${plus.by}.`)}</b> {t(`Dùng tới ${dateStr(plus.until)}. Bạn không phải trả gì.`, `${dateStr(plus.until)}まで無料で利用できます。`, `Yours until ${dateStr(plus.until)}, nothing to pay.`)}</p>}
            {st === "expired" && <p><b>{t("Gói Plus đã hết hạn.", "Plusの有効期限が切れました。", "Your Plus has expired.")}</b> {t("Tiến độ học vẫn được giữ. Gia hạn để học tiếp.", "学習の進捗は保存されています。更新すると続きから再開できます。", "Your progress is saved. Renew to continue.")}</p>}
          </div>
        </Surface>

        <Surface as="section" pad="lg" data-reveal>
          <h2 className="t-h4 mb-3">{t("5 quyền lợi của Plus", "Plusの5つの特典", "5 things Plus gives you")}</h2>
          <ul className="grid gap-3">
            {perks.map((p) => (
              <li key={p.n} className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-subtle"><Icon name={p.icon} size={18} /></span><span><b className="block">{p.n}</b><span className="t-sm text-muted">{p.d}</span></span></li>
            ))}
          </ul>
        </Surface>

        <Surface as="section" pad="lg" data-reveal data-id="plus-compare">
          <h2 className="t-h4 mb-3">{t("Miễn phí và Plus", "無料とPlusの比較", "Free vs Plus")}</h2>
          <table className="w-full t-sm">
            <thead><tr className="text-left text-muted"><th className="py-2 font-medium" /><th className="py-2 font-medium w-20 text-center">{t("Miễn phí", "無料", "Free")}</th><th className="py-2 font-medium w-20 text-center">Plus</th></tr></thead>
            <tbody>
              <tr className="hair-b"><td className="py-2 font-semibold">{t("Tìm việc và ứng tuyển luôn miễn phí", "求人検索と応募はずっと無料", "Finding and applying for jobs is always free")}</td><td className="text-center"><Icon name="check" label="✓" className="mx-auto" /></td><td className="text-center"><Icon name="check" label="✓" className="mx-auto" /></td></tr>
              {free.map((f) => <tr key={f} className="hair-b"><td className="py-2">{f}</td><td className="text-center"><Icon name="check" label="✓" className="mx-auto" /></td><td className="text-center"><Icon name="check" label="✓" className="mx-auto" /></td></tr>)}
              {perks.map((p) => <tr key={p.n} className="hair-b last:border-0"><td className="py-2">{p.n}</td><td className="text-center text-faint">—</td><td className="text-center"><Icon name="check" label="✓" className="mx-auto" /></td></tr>)}
            </tbody>
          </table>
        </Surface>

        <div data-reveal><InlineNote icon="info-circle">{t(`${price}/tháng · giá minh hoạ, team chưa chốt giá. Thanh toán trong bản demo là mô phỏng.`, `月${price}・価格は例示（未確定）。デモの決済はシミュレーションです。`, `${price}/month · illustrative price, not final. Payment in this demo is simulated.`)}</InlineNote></div>
      </div>

      {(st === "none" || st === "expired") && (
        <div className="fixed lg:sticky bottom-0 inset-x-0 z-20 bg-canvas border-t border-hair lg:border-0">
          <div className="px-3 lg:px-0 pt-3 pb-3 safe-b">
            <Button size="lg" block onClick={() => setSheet(true)}>{st === "expired" ? t("Gia hạn Plus", "Plusを更新", "Renew Plus") : t("Dùng thử 1 tháng", "1ヶ月無料で試す", "Try 1 month free")}</Button>
          </div>
        </div>
      )}

      <Dialog open={sheet} onClose={() => setSheet(false)} title={t("Xác nhận gói Plus", "Plusの確認", "Confirm Plus")}
        footer={<Button size="lg" block onClick={startTrial}>{st === "expired" ? t(`Gia hạn · ${price}/tháng`, `更新する・月${price}`, `Renew · ${price}/month`) : t("Bắt đầu dùng thử", "無料体験を開始", "Start free trial")}</Button>}>
        <dl className="grid gap-3">
          {[
            [t("Giá", "料金", "Price"), t(`${price}/tháng (giá minh hoạ)`, `月${price}（例示価格）`, `${price}/month (illustrative)`)],
            [t("Chu kỳ", "請求周期", "Billing cycle"), st === "expired" ? t("Hằng tháng", "毎月", "Monthly") : t("Miễn phí 30 ngày đầu, sau đó hằng tháng", "最初の30日無料、以降毎月", "First 30 days free, then monthly")],
            [t("Tự gia hạn", "自動更新", "Auto-renew"), t("Không. Hết hạn thì tự dừng, không tự trừ tiền", "なし。期限で自動終了し、自動課金はしません", "No. It stops on its own, no automatic charge")],
            [t("Huỷ", "解約", "Cancel"), t("Huỷ bất cứ lúc nào ở mục Tôi → Gói Plus", "マイページ → Plusでいつでも解約可", "Any time from Me → Plus")],
          ].map(([k, v]) => <div key={k} className="flex justify-between gap-3 hair-b pb-2"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <div className="mt-3"><InlineNote icon="lock-01">{t("Thanh toán mô phỏng: bản demo không hỏi số thẻ và không trừ tiền thật.", "決済はシミュレーションです。カード番号の入力や実際の請求はありません。", "Simulated payment: the demo never asks for a card number or charges you.")}</InlineNote></div>
        <p className="t-sm text-muted mt-3">{t("Tìm việc và ứng tuyển vẫn miễn phí dù bạn có Plus hay không.", "Plusの有無にかかわらず、求人検索と応募は無料です。", "Finding and applying for jobs stays free with or without Plus.")}</p>
      </Dialog>
      <p className="sr-only"><Link href="/worker/learn">learn</Link></p>
    </Screen>
  );
}
