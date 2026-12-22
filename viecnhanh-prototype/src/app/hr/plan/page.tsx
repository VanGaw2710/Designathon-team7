"use client";
// H07 · Gói & thanh toán (docs/prd/L8-hr-goi-day-tin.md §6 H07). Giá minh hoạ, thanh toán mô phỏng (LC-12), số tiết kiệm ước tính (LC-04).
// URL: ?change=fast|basic mở sẵn bước đổi gói · ?boost=<jobId> mở sẵn bảng Đẩy tin (H08).
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Icon, InlineNote, toast } from "@vn/components/ui";
import { BoostSheet } from "@vn/components/hr/BoostSheet";
import { AGENCY_MARKUP, PRICES, agencyCostPerHire, findJob, type HrPlan } from "@vn/lib/hr-state";
import { profileOf, simNow, urlParam, useApp } from "@vn/lib/store";

const yen = (n: number) => `¥${Math.round(n).toLocaleString("ja-JP")}`;

const T = {
  en: {
    title: "Plan & billing",
    sub: "What you pay KINTRA, and what you save compared with a dispatch agency.",
    current: "Current plan",
    plan: { basic: "Basic", fast: "Fast Hire" } as Record<HrPlan, string>,
    renews: (d: string) => `Renews ${d} (simulated)`,
    noRenew: "No monthly fee — you only pay when someone is hired.",
    change: "Change plan",
    compare: "Compare plans",
    illustrative: "Illustrative prices — final pricing not decided yet.",
    feeBoth: "The placement fee per hire applies on both plans. Fast Hire's monthly fee is added on top — it does not replace the placement fee.",
    rows: [
      ["Post jobs (AI-assisted)", true, true],
      ["AI ranking by fit level", true, true],
      ["Applicants visa-checked before you see them", true, true],
      ["24-hour decision rule with reminders", true, true],
      ["Sponsored placement (within the same fit level)", false, true],
      ["Invite matching workers via Zalo", false, true],
      ["“Urgent” label", false, true],
      ["Gift 3 months of KINTRA Plus to hires", false, true],
    ] as [string, boolean, boolean][],
    monthly: "Monthly fee",
    perHire: "Placement fee per hire",
    zero: "¥0",
    choose: (p: string) => `Switch to ${p}`,
    using: "Current",
    confirmTitle: (p: string) => `Switch to ${p}?`,
    terms: (p: HrPlan) =>
      p === "fast"
        ? ["¥49,800 per month (illustrative), billed monthly", "Renews automatically on the 1st of each month", "Cancel anytime in this page; it stays active until the end of the paid month", "Placement fees per hire still apply"]
        : ["No monthly fee", "Boosts (Sponsored, Zalo invites, Urgent, Plus gift) turn off at the end of the paid month", "Placement fees per hire still apply"],
    payment: "Payment (simulated)",
    paymentNote: "Invoice to the registered company address. No card is entered in this demo.",
    cancel: "Cancel",
    confirm: "Confirm change",
    switched: (p: string) => `Plan changed to ${p}`,
    fees: "Placement fees",
    feesSub: "One line per worker hired through KINTRA. Names and job only — no personal documents.",
    th: { name: "Worker", job: "Job", date: "Start date", fee: "Fee (illustrative)", inv: "Invoice" },
    invStatus: { due: "To be invoiced", sent: "Invoiced" },
    noHires: "No hires yet. You pay nothing until someone accepts a job.",
    invoices: "Monthly invoices (simulated)",
    thInv: { month: "Month", plan: "Monthly fee", fees: "Placement fees", total: "Total" },
    savings: "Savings vs. dispatch agency (estimate)",
    savingsNone: "Appears once someone is hired.",
    howCalc: "How it's calculated",
    calc: (h: number, hourly: number, pct: number, fee: string) =>
      `${h} hire(s) × ¥${hourly.toLocaleString("ja-JP")}/h × 8 h × 21 days × 3 months × ${pct}% agency markup (agencies add 25–35%; we use ${pct}%) − KINTRA fee ${fee}.`,
    plus: "KINTRA Plus gifted",
    plusLine: (n: number, d: string) => `${n} worker(s) received 3 months of Plus · until ${d}`,
    plusNone: "None yet. Turn on “Gift Plus” in a post's boost settings (Fast Hire).",
    zalo: "Zalo invites",
    zaloLeft: (n: number, q: number) => `${n} of ${q} left this month (illustrative quota)`,
    zaloBasic: "Available on Fast Hire.",
    boost: "Boost a post",
    posts: "Job posts",
  },
  ja: {
    title: "プラン・請求",
    sub: "KINTRAへのお支払いと、派遣会社と比べた削減額。",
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
      ["採用者へKINTRA Plus 3ヶ月プレゼント", false, true],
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
    feesSub: "KINTRA経由で採用された1名ごとに1行。氏名と求人のみ表示（個人書類は表示しません）。",
    th: { name: "採用者", job: "求人", date: "入社日", fee: "手数料（例示）", inv: "請求" },
    invStatus: { due: "請求予定", sent: "請求済み" },
    noHires: "まだ採用者はいません。採用が決まるまで費用はかかりません。",
    invoices: "月次請求書（シミュレーション）",
    thInv: { month: "月", plan: "月額", fees: "紹介手数料", total: "合計" },
    savings: "派遣会社と比べた削減額（推定）",
    savingsNone: "採用が決まると表示されます。",
    howCalc: "計算方法",
    calc: (h: number, hourly: number, pct: number, fee: string) =>
      `${h}名 × 時給¥${hourly.toLocaleString("ja-JP")} × 8時間 × 21日 × 3ヶ月 × 派遣マージン${pct}%（派遣は25〜35%上乗せ、ここでは${pct}%）− KINTRA手数料 ${fee}。`,
    plus: "KINTRA Plus プレゼント",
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

  const dfmt = (ms: number) => new Date(ms).toLocaleDateString(lang === "ja" ? "ja-JP" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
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
  const monthLabel = (offset: number) => new Date(d.getFullYear(), d.getMonth() - offset, 1).toLocaleDateString(lang === "ja" ? "ja-JP" : "en-GB", { year: "numeric", month: "long" });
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
    <div className="grid gap-6">
      <div>
        <h1 className="t-h2">{t.title}</h1>
        <p className="text-muted mt-1">{t.sub}</p>
      </div>

      <section className="card p-5 md:p-6 flex flex-wrap items-center gap-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-subtle"><Icon name={fast ? "rocket" : "briefcase"} /></span>
        <div className="flex-1 min-w-48">
          <p className="t-sm text-muted">{t.current}</p>
          <p className="t-h4">{t.plan[s.hrPlan]}</p>
          <p className="t-sm text-muted">{fast ? t.renews(dfmt(renew)) : t.noRenew}</p>
        </div>
        <Button variant="secondary" icon="sliders-02" onClick={() => setChange(fast ? "basic" : "fast")}>{t.change}</Button>
        {fast && firstOpen && <Button icon="rocket" onClick={() => setBoost(firstOpen)}>{t.boost}</Button>}
      </section>

      {change && (
        <section className="card p-5 md:p-6 ring-2 ring-[var(--color-border-accent-solid)]" aria-live="polite">
          <h2 className="t-h4">{t.confirmTitle(t.plan[change])}</h2>
          <ul className="mt-3 grid gap-2">{t.terms(change).map((x) => <li key={x} className="flex gap-2"><Icon name="check" size={18} className="shrink-0" />{x}</li>)}</ul>
          <div className="mt-4 rounded-2xl well p-4">
            <p className="font-semibold flex items-center gap-2"><Icon name="receipt" size={18} />{t.payment}</p>
            <p className="t-sm text-muted mt-1">{t.paymentNote}</p>
          </div>
          <p className="t-sm text-muted mt-3">{t.illustrative}</p>
          <div className="mt-4 flex gap-2"><Button variant="secondary" onClick={() => setChange(null)}>{t.cancel}</Button><Button icon="check" onClick={confirmChange}>{t.confirm}</Button></div>
        </section>
      )}

      <section className="card p-5 md:p-6">
        <h2 className="t-h4">{t.compare}</h2>
        <p className="t-sm text-muted mt-1">{t.illustrative}</p>
        <div className="overflow-x-auto mt-4">
          <table className="w-full t-sm">
            <thead>
              <tr className="hair-b text-left">
                <th className="py-2 pr-4 font-medium text-muted" />
                {(["basic", "fast"] as HrPlan[]).map((p) => (
                  <th key={p} className="py-2 px-3 font-semibold min-w-36">{t.plan[p]}{s.hrPlan === p && <span className="badge badge-solid ml-2">{t.using}</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map(([label, b, f]) => (
                <tr key={label} className="hair-b">
                  <td className="py-2 pr-4">{label}</td>
                  {[b, f].map((v, i) => <td key={i} className="py-2 px-3">{v ? <Icon name="check" size={18} label="✓" /> : <span className="text-faint">—</span>}</td>)}
                </tr>
              ))}
              <tr className="hair-b"><td className="py-2 pr-4 font-medium">{t.monthly}</td><td className="py-2 px-3 tnum">{t.zero}</td><td className="py-2 px-3 tnum">{yen(PRICES.fastMonthly)}</td></tr>
              <tr><td className="py-2 pr-4 font-medium">{t.perHire}</td><td className="py-2 px-3 tnum">{yen(PRICES.referralFee)}</td><td className="py-2 px-3 tnum">{yen(PRICES.referralFee)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4"><InlineNote icon="info-circle">{t.feeBoth}</InlineNote></div>
        <div className="mt-4 flex gap-2">
          {(["basic", "fast"] as HrPlan[]).filter((p) => p !== s.hrPlan).map((p) => <Button key={p} variant={p === "fast" ? "primary" : "secondary"} onClick={() => setChange(p)}>{t.choose(t.plan[p])}</Button>)}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="card p-5 md:p-6">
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
        </section>
        <section className="card p-5 md:p-6 grid gap-4">
          <div>
            <h2 className="t-h4">{t.plus}</h2>
            <p className="text-muted mt-1">{gifted.length ? t.plusLine(gifted.length, dfmt(now + 90 * 864e5)) : t.plusNone}</p>
          </div>
          <div>
            <h2 className="t-h4">{t.zalo}</h2>
            <p className="text-muted mt-1">{fast ? t.zaloLeft(left, PRICES.zaloQuota) : t.zaloBasic}</p>
          </div>
        </section>
      </div>

      <section className="card p-5 md:p-6">
        <h2 className="t-h4">{t.fees}</h2>
        <p className="t-sm text-muted mt-1">{t.feesSub}</p>
        {hires.length ? (
          <div className="overflow-x-auto mt-4">
            <table className="w-full t-sm">
              <thead><tr className="hair-b text-left text-muted">{[t.th.name, t.th.job, t.th.date, t.th.fee, t.th.inv].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {hires.map((r) => (
                  <tr key={r.a.id} className="hair-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{r.name}</td>
                    <td className="py-2 pr-4">{lang === "ja" ? r.job!.titleJa : r.job!.titleEn}</td>
                    <td className="py-2 pr-4 tnum">{r.a.startDate ?? "—"}</td>
                    <td className="py-2 pr-4 tnum">{yen(PRICES.referralFee)}</td>
                    <td className="py-2 pr-4"><span className="badge">{t.invStatus.due}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-muted mt-3">{t.noHires}</p>}
      </section>

      <section className="card p-5 md:p-6">
        <h2 className="t-h4">{t.invoices}</h2>
        <div className="overflow-x-auto mt-4">
          <table className="w-full t-sm">
            <thead><tr className="hair-b text-left text-muted">{[t.thInv.month, t.thInv.plan, t.thInv.fees, t.thInv.total].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {invoices.map((v) => (
                <tr key={v.m} className="hair-b last:border-0">
                  <td className="py-2 pr-4">{v.m}</td>
                  <td className="py-2 pr-4 tnum">{yen(v.plan)}</td>
                  <td className="py-2 pr-4 tnum">{yen(v.fees)}</td>
                  <td className="py-2 pr-4 tnum font-semibold">{yen(v.plan + v.fees)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="t-sm text-muted mt-3">{t.illustrative} <Link href="/hr/jobs" className="underline underline-offset-2">{t.posts}</Link></p>
      </section>

      {boost && <BoostSheet open={!!boost} onClose={() => setBoost(null)} jobId={boost} />}
    </div>
  );
}
