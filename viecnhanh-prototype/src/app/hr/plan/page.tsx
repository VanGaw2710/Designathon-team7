"use client";
// H07 · Gói & thanh toán (docs/prd/L8-hr-goi-day-tin.md §6 H07). Giá minh hoạ, thanh toán mô phỏng (LC-12), số tiết kiệm ước tính (LC-04).
// URL: ?change=fast|basic mở sẵn bước đổi gói · ?boost=<jobId> mở sẵn bảng Đẩy tin (H08).
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Icon, InlineNote, toast, Surface, Badge } from "@vn/components/ui";
import { DataTable } from "@vn/components/DataTable";
import { BoostSheet } from "@vn/components/hr/BoostSheet";
import { AGENCY_MARKUP, PRICES, agencyCostPerHire, findJob, type HrPlan } from "@vn/lib/hr-state";
import { profileOf, simNow, urlParam, useApp } from "@vn/lib/store";

const yen = (n: number) => `¥${Math.round(n).toLocaleString("ja-JP")}`;

const T = {
  vi: {
    title: "Gói và thanh toán",
    sub: "Phí trả cho HitoGo và khoản tiết kiệm so với công ty phái cử.",
    current: "Gói đang dùng",
    plan: { basic: "Cơ bản", fast: "Tuyển nhanh" } as Record<HrPlan, string>,
    renews: (d: string) => `Gia hạn ${d} (mô phỏng)`,
    noRenew: "Không có phí tháng. Chỉ trả khi tuyển được người.",
    change: "Đổi gói",
    compare: "So sánh gói",
    illustrative: "Giá minh hoạ, chưa chốt giá chính thức.",
    feeBoth: "Cả hai gói đều có phí giới thiệu cho mỗi người tuyển được. Phí tháng của Tuyển nhanh tính thêm, không thay phí giới thiệu.",
    rows: [
      ["Đăng tin có AI hỗ trợ", true, true],
      ["AI xếp ứng viên theo số yêu cầu đạt", true, true],
      ["Kiểm tra tư cách lưu trú từng hồ sơ", true, true],
      ["Trả lời trong 24 giờ, có nhắc hạn", true, true],
      ["Tin tài trợ (trong cùng mức đạt yêu cầu)", false, true],
      ["Mời người phù hợp qua Zalo", false, true],
      ["Nhãn “Tuyển gấp”", false, true],
      ["Tặng người được tuyển 3 tháng HitoGo Plus", false, true],
    ] as [string, boolean, boolean][],
    monthly: "Phí tháng",
    perHire: "Phí giới thiệu mỗi người",
    zero: "¥0",
    choose: (p: string) => `Đổi sang ${p}`,
    using: "Đang dùng",
    confirmTitle: (p: string) => `Đổi sang gói ${p}?`,
    terms: (p: HrPlan) =>
      p === "fast"
        ? ["¥49,800 mỗi tháng (minh hoạ), thu theo tháng", "Tự gia hạn ngày 1 hằng tháng", "Huỷ lúc nào cũng được, gói chạy tới hết tháng đã trả", "Vẫn tính phí giới thiệu mỗi người tuyển được"]
        : ["Không có phí tháng", "Đẩy tin (tài trợ, mời Zalo, tuyển gấp, tặng Plus) dừng khi hết tháng đã trả", "Vẫn tính phí giới thiệu mỗi người tuyển được"],
    payment: "Thanh toán (mô phỏng)",
    paymentNote: "Gửi hoá đơn về địa chỉ công ty. Bản demo không nhập thẻ.",
    cancel: "Huỷ",
    confirm: "Xác nhận đổi gói",
    switched: (p: string) => `Đã đổi sang gói ${p}`,
    fees: "Phí giới thiệu",
    feesSub: "Mỗi người tuyển qua HitoGo là một dòng. Chỉ hiện tên và việc, không hiện giấy tờ cá nhân.",
    th: { name: "Người được tuyển", job: "Việc", date: "Ngày vào làm", fee: "Phí (minh hoạ)", inv: "Hoá đơn" },
    invStatus: { due: "Chờ xuất", sent: "Đã xuất" },
    noHires: "Chưa tuyển được ai. Có người nhận việc mới tính phí.",
    invoices: "Hoá đơn theo tháng (mô phỏng)",
    thInv: { month: "Tháng", plan: "Phí tháng", fees: "Phí giới thiệu", total: "Tổng" },
    savings: "Tiết kiệm so với công ty phái cử (ước tính)",
    savingsNone: "Hiện khi đã tuyển được người.",
    howCalc: "Cách tính",
    calc: (h: number, hourly: number, pct: number, fee: string) =>
      `${h} người × lương giờ ¥${hourly.toLocaleString("en-US")} × 8 giờ × 21 ngày × 3 tháng × ${pct}% phí phái cử (thường 25 đến 35%, ở đây lấy ${pct}%) − phí HitoGo ${fee}.`,
    plus: "HitoGo Plus đã tặng",
    plusLine: (n: number, d: string) => `${n} người được tặng 3 tháng Plus, tới ${d}`,
    plusNone: "Chưa có. Bật “Tặng Plus” trong phần đẩy tin (gói Tuyển nhanh).",
    zalo: "Lời mời Zalo",
    zaloLeft: (n: number, q: number) => `Tháng này còn ${n} / ${q} lời mời (hạn mức minh hoạ)`,
    zaloBasic: "Có ở gói Tuyển nhanh.",
    boost: "Đẩy tin",
    posts: "Quản lý tin",
  },
  ja: {
    title: "プラン・請求",
    sub: "HitoGoへのお支払いと、派遣会社と比べた削減額。",
    current: "現在のプラン",
    plan: { basic: "ベーシック", fast: "スピード採用" } as Record<HrPlan, string>,
    renews: (d: string) => `次回更新 ${d}（シミュレーション）`,
    noRenew: "月額料金なし。採用が決まった時のみお支払い。",
    change: "プラン変更",
    compare: "プラン比較",
    illustrative: "価格は例示です（正式価格は未確定）。",
    feeBoth: "採用1名ごとの紹介手数料は両プラン共通です。スピード採用の月額は紹介手数料に追加されるもので、置き換えるものではありません。",
    rows: [
      ["求人掲載（AIアシスト）", true, true],
      ["適合度によるAI順位付け", true, true],
      ["在留資格確認済みの応募のみ表示", true, true],
      ["24時間ルールとリマインド", true, true],
      ["スポンサー表示（同じ適合度内のみ）", false, true],
      ["Zaloで適合者を招待", false, true],
      ["「急募」ラベル", false, true],
      ["採用者へHitoGo Plus 3ヶ月プレゼント", false, true],
    ] as [string, boolean, boolean][],
    monthly: "月額",
    perHire: "採用1名あたり紹介手数料",
    zero: "¥0",
    choose: (p: string) => `${p}に変更`,
    using: "利用中",
    confirmTitle: (p: string) => `${p}に変更しますか？`,
    terms: (p: HrPlan) =>
      p === "fast"
        ? ["月額 ¥49,800（例示）、毎月請求", "毎月1日に自動更新", "このページからいつでも解約可。支払済みの月末まで有効", "採用ごとの紹介手数料は別途発生"]
        : ["月額料金なし", "ブースト（スポンサー・Zalo招待・急募・Plus付与）は支払済みの月末で停止", "採用ごとの紹介手数料は別途発生"],
    payment: "お支払い（シミュレーション）",
    paymentNote: "登録住所宛に請求書を発行。このデモではカード番号は入力しません。",
    cancel: "キャンセル",
    confirm: "変更を確定",
    switched: (p: string) => `${p}に変更しました`,
    fees: "紹介手数料",
    feesSub: "HitoGo経由で採用された1名ごとに1行。氏名と求人のみ表示（個人書類は表示しません）。",
    th: { name: "採用者", job: "求人", date: "入社日", fee: "手数料（例示）", inv: "請求" },
    invStatus: { due: "請求予定", sent: "請求済み" },
    noHires: "まだ採用者はいません。採用が決まるまで費用はかかりません。",
    invoices: "月次請求書（シミュレーション）",
    thInv: { month: "月", plan: "月額", fees: "紹介手数料", total: "合計" },
    savings: "派遣会社と比べた削減額（推定）",
    savingsNone: "採用が決まると表示されます。",
    howCalc: "計算方法",
    calc: (h: number, hourly: number, pct: number, fee: string) =>
      `${h}名 × 時給¥${hourly.toLocaleString("ja-JP")} × 8時間 × 21日 × 3ヶ月 × 派遣マージン${pct}%（派遣は25〜35%上乗せ、ここでは${pct}%）− HitoGo手数料 ${fee}。`,
    plus: "HitoGo Plus プレゼント",
    plusLine: (n: number, d: string) => `${n}名にPlus 3ヶ月を付与 · ${d}まで`,
    plusNone: "まだありません。求人のブースト設定で「Plusプレゼント」をオンにしてください（スピード採用）。",
    zalo: "Zalo招待",
    zaloLeft: (n: number, q: number) => `今月の残り ${n} / ${q}（例示の上限）`,
    zaloBasic: "スピード採用で利用できます。",
    boost: "求人をブースト",
    posts: "求人管理",
  },
};

export default function PlanPage() {
  const s = useApp();
  const lang = s.config.hrLang;
  const t = T[lang];
  const now = simNow(s.clock, s.config.speed);
  const [change, setChange] = useState<HrPlan | null>(null);
  const [boost, setBoost] = useState<string | null>(null);
  useEffect(() => {
    const c = urlParam("change");
    if (c === "fast" || c === "basic") setChange(c);
    const b = urlParam("boost");
    if (b) setBoost(b);
  }, []);

  const dfmt = (ms: number) => new Date(ms).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { year: "numeric", month: "short", day: "numeric" });
  const d = new Date(now);
  const renew = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();

  const hires = s.apps
    .filter((a) => a.accepted)
    .map((a) => ({ a, job: findJob(a.jobId, s.customJobs), name: profileOf(a.candidateId, s.profile)?.name ?? "—" }))
    .filter((r) => r.job);
  const feeTotal = hires.length * PRICES.referralFee;
  const agency = hires.reduce((sum, r) => sum + agencyCostPerHire(r.job!), 0);
  const saved = agency - feeTotal;
  const avgHourly = hires.length ? Math.round(hires.reduce((x, r) => x + r.job!.hourly, 0) / hires.length) : 0;
  const gifted = hires.filter((r) => s.posts[r.a.jobId]?.boost?.giftPlus);
  const left = Math.max(0, PRICES.zaloQuota - s.zaloUsed);
  const fast = s.hrPlan === "fast";
  const monthLabel = (offset: number) => new Date(d.getFullYear(), d.getMonth() - offset, 1).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { year: "numeric", month: "long" });
  const invoices = [
    { m: monthLabel(0), plan: fast ? PRICES.fastMonthly : 0, fees: feeTotal },
    { m: monthLabel(1), plan: 0, fees: 0 },
  ];
  const confirmChange = () => {
    if (!change) return;
    s.setHrPlan(change);
    toast(t.switched(t.plan[change]), "check-verified");
    setChange(null);
  };
  const firstOpen = Object.values(s.posts).find((p) => p.status === "open")?.jobId;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div>
        <h1 className="t-h2">{t.title}</h1>
        <p className="text-muted mt-1">{t.sub}</p>
      </div>

      <Surface as="section" className="p-3 md:p-4 flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-2xl bg-subtle"><Icon name={fast ? "rocket" : "briefcase"} /></span>
        <div className="flex-1 min-w-48">
          <p className="t-sm text-muted">{t.current}</p>
          <p className="t-h4">{t.plan[s.hrPlan]}</p>
          <p className="t-sm text-muted">{fast ? t.renews(dfmt(renew)) : t.noRenew}</p>
        </div>
        <Button variant="secondary" icon="sliders-02" onClick={() => setChange(fast ? "basic" : "fast")}>{t.change}</Button>
        {fast && firstOpen && <Button icon="rocket" onClick={() => setBoost(firstOpen)}>{t.boost}</Button>}
      </Surface>

      {change && (
        <Surface as="section" className="p-3 md:p-4 ring-2 ring-[var(--color-border-accent-solid)]" aria-live="polite">
          <h2 className="t-h4">{t.confirmTitle(t.plan[change])}</h2>
          <ul className="mt-3 grid gap-2">{t.terms(change).map((x) => <li key={x} className="flex gap-2"><Icon name="check" size={18} className="shrink-0" />{x}</li>)}</ul>
          <Surface variant="inset" pad="sm" className="mt-3 rounded-2xl">
            <p className="font-semibold flex items-center gap-2"><Icon name="receipt" size={18} />{t.payment}</p>
            <p className="t-sm text-muted mt-1">{t.paymentNote}</p>
          </Surface>
          <p className="t-sm text-muted mt-3">{t.illustrative}</p>
          <div className="mt-3 flex gap-2"><Button variant="secondary" onClick={() => setChange(null)}>{t.cancel}</Button><Button icon="check" onClick={confirmChange}>{t.confirm}</Button></div>
        </Surface>
      )}

      <Surface as="section" className="p-3 md:p-4">
        <h2 className="t-h4">{t.compare}</h2>
        <p className="t-sm text-muted mt-1">{t.illustrative}</p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full t-sm">
            <thead>
              <tr className="hair-b text-left">
                <th className="py-2 pr-4 font-medium text-muted" />
                {(["basic", "fast"] as HrPlan[]).map((p) => (
                  <th key={p} className="py-2 px-3 font-semibold min-w-36">{t.plan[p]}{s.hrPlan === p && <Badge tone="solid" className="ml-2">{t.using}</Badge>}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map(([label, b, f]) => (
                <tr key={label} className="hair-b">
                  <td className="py-2 pr-4">{label}</td>
                  {[b, f].map((v, i) => <td key={i} className="py-2 px-3">{v ? <Icon name="check" size={18} label={lang === "ja" ? "あり" : "Có"} /> : <span className="text-muted">{lang === "ja" ? "なし" : "Không"}</span>}</td>)}
                </tr>
              ))}
              <tr className="hair-b"><td className="py-2 pr-4 font-medium">{t.monthly}</td><td className="py-2 px-3 tnum">{t.zero}</td><td className="py-2 px-3 tnum">{yen(PRICES.fastMonthly)}</td></tr>
              <tr><td className="py-2 pr-4 font-medium">{t.perHire}</td><td className="py-2 px-3 tnum">{yen(PRICES.referralFee)}</td><td className="py-2 px-3 tnum">{yen(PRICES.referralFee)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3"><InlineNote icon="info-circle">{t.feeBoth}</InlineNote></div>
        <div className="mt-3 flex gap-2">
          {(["basic", "fast"] as HrPlan[]).filter((p) => p !== s.hrPlan).map((p) => <Button key={p} variant={p === "fast" ? "primary" : "secondary"} onClick={() => setChange(p)}>{t.choose(t.plan[p])}</Button>)}
        </div>
      </Surface>

      <div className="grid md:grid-cols-2 gap-4">
        <Surface as="section" className="p-3 md:p-4">
          <h2 className="t-h4">{t.savings}</h2>
          {hires.length ? (
            <>
              <p className="t-h2 tnum mt-2">{yen(saved)}</p>
              <details className="mt-3">
                <summary className="cursor-pointer font-medium">{t.howCalc}</summary>
                <p className="t-sm text-muted mt-2">{t.calc(hires.length, avgHourly, Math.round(AGENCY_MARKUP * 100), yen(feeTotal))}</p>
              </details>
            </>
          ) : <p className="text-muted mt-2">{t.savingsNone}</p>}
        </Surface>
        <Surface as="section" className="p-3 md:p-4 grid gap-3">
          <div>
            <h2 className="t-h4">{t.plus}</h2>
            <p className="text-muted mt-1">{gifted.length ? t.plusLine(gifted.length, dfmt(now + 90 * 864e5)) : t.plusNone}</p>
          </div>
          <div>
            <h2 className="t-h4">{t.zalo}</h2>
            <p className="text-muted mt-1">{fast ? t.zaloLeft(left, PRICES.zaloQuota) : t.zaloBasic}</p>
          </div>
        </Surface>
      </div>

      <Surface as="section" className="p-3 md:p-4">
        <h2 className="t-h4">{t.fees}</h2>
        <p className="t-sm text-muted mt-1">{t.feesSub}</p>
        <DataTable size="sm" className="mt-3" caption={t.fees} rows={hires} rowKey={(r) => r.a.id} empty={<p className="text-muted">{t.noHires}</p>} columns={[
          { key: "name", header: t.th.name, rowHeader: true, cell: (r) => r.name },
          { key: "job", header: t.th.job, wrap: true, cell: (r) => (lang === "ja" ? r.job!.titleJa : r.job!.title) },
          { key: "date", header: t.th.date, className: "tnum", cell: (r) => r.a.startDate ?? "—" },
          { key: "fee", header: t.th.fee, className: "tnum", cell: () => yen(PRICES.referralFee) },
          { key: "inv", header: t.th.inv, cell: () => <Badge>{t.invStatus.due}</Badge> },
        ]} />
      </Surface>

      <Surface as="section" className="p-3 md:p-4">
        <h2 className="t-h4">{t.invoices}</h2>
        <DataTable size="sm" className="mt-3" caption={t.invoices} rows={invoices} rowKey={(v) => v.m} columns={[
          { key: "month", header: t.thInv.month, rowHeader: true, cell: (v) => v.m },
          { key: "plan", header: t.thInv.plan, className: "tnum", cell: (v) => yen(v.plan) },
          { key: "fees", header: t.thInv.fees, className: "tnum", cell: (v) => yen(v.fees) },
          { key: "total", header: t.thInv.total, className: "tnum", cell: (v) => <b className="font-semibold">{yen(v.plan + v.fees)}</b> },
        ]} />
        <p className="t-sm text-muted mt-3">{t.illustrative} <Link href="/hr/jobs" className="underline underline-offset-2">{t.posts}</Link></p>
      </Surface>

      {boost && <BoostSheet open={!!boost} onClose={() => setBoost(null)} jobId={boost} />}
    </div>
  );
}
