"use client";
// W2 · Chuẩn bị ngày 1 (docs/brainstorm/2026-12-20 §5.2 W2 · docs/prd/L3): nối "được nhận" với ngày đi làm đầu tiên,
// gom 3 tính năng đang rời (học an toàn, ứng lương, giấy tờ) về 1 chỗ. Lịch ngày đầu là dữ liệu minh hoạ (LC-12).
// URL: /worker/start?app=<id> · thiếu ?app → hồ sơ được duyệt đầu tiên của "me". Kịch bản: ?demo=approved · accepted · shift-ok · plus-gifted
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Icon, InlineNote, toast } from "@vn/components/ui";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { cityName, jobTitle, useLang, useT } from "@vn/lib/i18n";
import { yen } from "@vn/lib/pay";
import { findJob } from "@vn/lib/hr-state";
import { senpaiFor } from "@vn/lib/senpai";
import { earliestStart, fmtDate } from "@vn/lib/start";
import { urlParam, useApp, useHydrated } from "@vn/lib/store";

const SHARE = 0.5; // tối đa 50% lương ca đã xác nhận (LC-06) — khớp app/worker/wallet
const FEE = 330;

type IconName = Parameters<typeof Icon>[0]["name"];

export default function Day1() {
  const ready = useHydrated();
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const s = useApp();
  const [appParam, setAppParam] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => { setAppParam(urlParam("app")); setChecked(true); }, []);

  const mine = s.apps.filter((a) => a.candidateId === "me" && a.status === "approved");
  const app = (appParam && mine.find((a) => a.id === appParam)) || mine.find((a) => a.accepted) || mine[0];
  const job = app ? findJob(app.jobId, s.customJobs) : undefined;

  // Không có việc nào được duyệt → về danh sách việc
  useEffect(() => { if (ready && checked && !app) router.replace("/worker/jobs"); }, [ready, checked, app, router]);
  if (!ready || !checked || !app || !job) return <div className="min-h-dvh" />;

  const accepted = !!app.accepted;
  const p = s.profile;
  const start = app.startDate
    ? fmtDate(new Date(`${app.startDate}T00:00:00+09:00`))
    : p ? fmtDate(earliestStart(p, app.decidedAt ?? app.appliedAt).date) : "—";
  const senpai = p ? senpaiFor(p, job.id) : null;
  const shifts = s.shifts.me ?? [];
  const confirmed = shifts.filter((x) => x.confirmed);
  const earned = confirmed.length * 8 * job.hourly;
  const taken = s.withdrawals.reduce((n, w) => n + w.amount, 0);
  const available = Math.max(0, Math.floor((earned * SHARE - taken) / 1000) * 1000);
  const docsDone = !!s.day1.docs;
  const scheduleSeen = !!s.day1.schedule;
  const steps = [accepted, docsDone, s.safetyDone, scheduleSeen];
  const doneCount = steps.filter(Boolean).length;
  const plusGift = accepted && s.plus.status === "gifted";

  return (
    <Screen className="max-w-[760px]">
      <TopBar back="/worker/applications" title={t("Chuẩn bị ngày 1", "初日の準備", "Prepare for day 1")} sub={t(`${doneCount}/4 bước xong`, `${doneCount}/4 完了`, `${doneCount}/4 steps done`)} />
      <div className="px-5 lg:px-0 pb-24 lg:pb-10 grid gap-4">
        {/* Thẻ việc đã nhận */}
        <section className="ink rounded-[28px] p-6" data-reveal data-id="day1-job">
          <p className="t-sm muted-ink">{accepted ? t("Việc bạn đã nhận", "承諾した仕事", "Your accepted job") : t("Việc bạn được mời", "内定の仕事", "Job you were offered")}</p>
          <h1 className="t-h3 mt-1">{jobTitle(job, lang)}</h1>
          <p className="muted-ink mt-1">{job.company} · {cityName(job.city, lang)}</p>
          <dl className="mt-5 grid grid-cols-2 gap-3 t-sm">
            <div><dt className="muted-ink">{t("Bắt đầu", "開始日", "Start date")}</dt><dd className="font-semibold">{start} · {t("dự kiến", "予定", "estimated")}</dd></div>
            <div><dt className="muted-ink">{t("Lương giờ", "時給", "Hourly wage")}</dt><dd className="font-semibold tnum">{yen(job.hourly)}</dd></div>
          </dl>
          <p className="t-sm muted-ink mt-3">{t("Ngày bắt đầu có thể lùi nếu cần đổi tư cách lưu trú (khoảng 45 ngày).", "在留資格の変更が必要な場合、開始日が遅れることがあります（約45日）。", "Start may move later if a status change is needed (about 45 days).")}</p>
        </section>

        {plusGift && (
          <Link href="/worker/plus" className="card p-4 flex items-center gap-3 pressable" data-reveal data-id="day1-plus-gift">
            <Icon name="stars-01" />
            <span className="flex-1"><b className="block">{t(`Được ${s.plus.by ?? job.company} tặng KINTRA Plus`, `${s.plus.by ?? job.company} から KINTRA Plus のプレゼント`, `KINTRA Plus gifted by ${s.plus.by ?? job.company}`)}</b><span className="t-sm text-muted">{t("Học & ôn thi bằng tiếng Việt, xem chi tiết", "ベトナム語で学習・試験対策。詳細を見る", "Learn & exam prep in Vietnamese. See details")}</span></span>
            <Icon name="chevron-right-01" />
          </Link>
        )}

        {/* Checklist 4 bước */}
        <section className="card p-5" data-reveal aria-labelledby="d1-steps" data-id="day1-steps">
          <h2 id="d1-steps" className="t-sub mb-2">{t("4 bước trước ngày đầu", "初日までの4ステップ", "4 steps before day one")}</h2>
          <ol className="grid">
            <Step n={1} done={accepted} icon="users-check" title={t("Xác nhận nhận việc", "内定を承諾", "Accept the offer")}
              note={accepted ? t("Đã xác nhận. Nhà máy đã nhận được.", "承諾済み。工場に通知しました。", "Confirmed. The factory has been notified.") : t("Bấm để báo nhà máy bạn sẽ đi làm.", "工場に入社の意思を伝えます。", "Tell the factory you're joining.")}>
              {!accepted && (
                <Button size="sm" className="mt-3" icon="check-circle" data-id="btn-accept" onClick={() => { s.acceptOffer(app.id); toast(t("Đã nhận việc", "内定を承諾しました", "Offer accepted"), "users-check"); }}>
                  {t("Xác nhận nhận việc", "内定を承諾する", "Accept offer")}
                </Button>
              )}
            </Step>

            <Step n={2} done={docsDone} icon="passport" title={t("Giấy tờ mang theo ngày 1", "初日の持ち物", "Documents to bring on day 1")}
              note={t("Chỉ cần mang bản gốc. App không hỏi các số này.", "原本を持参してください。アプリでは番号を入力しません。", "Bring the originals. The app never asks for these numbers.")}>
              <ul className="mt-3 grid gap-2 t-sm">
                <Doc ok label={t("Thẻ cư trú (在留カード)", "在留カード", "Residence card (在留カード)")} hint={t("Đã quét khi tạo hồ sơ", "プロフィール作成時に読み取り済み", "Scanned when you built your profile")} />
                <Doc label={t("Thẻ My Number (マイナンバーカード)", "マイナンバーカード", "My Number card (マイナンバーカード)")} hint={t("Mã số cá nhân ở Nhật, nhà máy cần để đóng thuế", "税・社会保険の手続きに必要", "Personal number in Japan, needed for tax")} />
                <Doc label={t("Sổ / thẻ ngân hàng (通帳)", "通帳・キャッシュカード", "Bank book / card (通帳)")} hint={t("Để nhận lương, nhà máy ghi lại ngày đầu", "給与振込先として初日に登録", "For your pay account, registered on day one")} />
              </ul>
              <label className="mt-3 flex items-center gap-2 t-sm font-medium">
                <input type="checkbox" className="size-5 accent-[var(--color-bg-neutral-solid)]" checked={docsDone} onChange={(e) => s.setDay1("docs", e.target.checked)} data-id="chk-docs" />
                {t("Tôi đã chuẩn bị đủ", "準備できました", "I have them ready")}
              </label>
            </Step>

            <Step n={3} done={s.safetyDone} icon="shield-tick" title={t("Học an toàn", "安全教育", "Safety training")}
              note={s.safetyDone ? t("Đã hoàn thành · nhà máy đã thấy", "修了済み · 工場に共有済み", "Completed · shared with the factory") : t("8 phút bằng tiếng Việt · 0% · bắt buộc trước ca đầu", "8分 · 0% · 初回シフト前に必須", "8 min in Vietnamese · 0% · required before the first shift")}>
              <Link href="/worker/safety?from=start" className="btn btn-sm btn-secondary pressable mt-3" data-id="btn-safety">
                {s.safetyDone ? t("Xem lại", "もう一度見る", "Review") : t("Học ngay", "今すぐ受講", "Start now")}
              </Link>
            </Step>

            <Step n={4} done={scheduleSeen} icon="calendar-check" title={t("Lịch ngày đầu", "初日のスケジュール", "Day-one schedule")}
              note={t("Dữ liệu minh hoạ", "サンプルデータ", "Sample data")}>
              <dl className="mt-3 grid gap-2 t-sm">
                <Info k={t("Có mặt", "集合", "Be there")} v={`${start} · 07:30`} />
                <Info k={t("Điểm đón", "送迎", "Pick-up")} v={t(`Ga ${cityName(job.city, lang)}, cửa Bắc · xe KINTRA 07:00`, `${cityName(job.city, lang)}駅 北口 · 7:00 送迎バス`, `${cityName(job.city, lang)} Station, North exit · shuttle 07:00`)} />
                <Info k={t("Ký túc xá", "寮", "Dorm")} v={job.dorm !== null ? t(`Nhận phòng chiều hôm trước · ${yen(job.dorm)}/tháng`, `前日午後に入寮 · 月${yen(job.dorm)}`, `Check in the afternoon before · ${yen(job.dorm)}/month`) : t("Không có ký túc xá", "寮なし", "No dorm")} />
                <Info k={t("Liên hệ", "連絡先", "Contact")} v={t("KINTRA tiếng Việt 7h–22h · 052-000-0000", "KINTRA 多言語窓口 7–22時 · 052-000-0000", "KINTRA support 7am–10pm · 052-000-0000")} />
                {senpai && <Info k="Senpai" v={t(`${senpai.name} · ${senpai.years} năm ở đây · đón bạn ngày đầu`, `${senpai.name}さん · 勤続${senpai.years}年 · 初日にお迎え`, `${senpai.name} · ${senpai.years} yrs here · meets you on day one`)} />}
              </dl>
              {!scheduleSeen && <Button size="sm" variant="secondary" className="mt-3" icon="calendar" data-id="btn-schedule" onClick={() => { s.setDay1("schedule", true); toast(t("Đã thêm vào lịch", "カレンダーに追加しました", "Added to calendar"), "calendar-check"); }}>{t("Thêm vào lịch", "カレンダーに追加", "Add to calendar")}</Button>}
            </Step>
          </ol>
        </section>

        {/* Ô Ứng lương: khoá tới khi có ca được nhà máy xác nhận */}
        <section className={`card p-5 ${confirmed.length ? "" : "opacity-90"}`} data-reveal data-id="day1-wallet">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-subtle shrink-0"><Icon name={confirmed.length ? "wallet-02" : "lock-01"} /></span>
            <div className="flex-1">
              <h2 className="t-sub">{t("Ứng lương đã làm", "勤務済み給与の受け取り", "Access earned wages")}</h2>
              {confirmed.length && accepted ? (
                <>
                  <p className="t-sm text-muted mt-1">{t(`${confirmed.length} ca đã được nhà máy xác nhận`, `${confirmed.length}シフトが工場により確認済み`, `${confirmed.length} shifts confirmed by the factory`)}</p>
                  <p className="t-h3 tnum mt-2">{t("Có thể ứng", "受取可能", "Available")}: {yen(available)} <span className="t-sm text-muted font-normal">· {t("ước tính", "見込み", "estimated")}</span></p>
                  <p className="t-sm text-muted mt-1">{t(`Tối đa 50% · phí cố định ${yen(FEE)} · không lãi, không phải khoản vay`, `上限50% · 定額手数料${yen(FEE)} · 利息なし・借入ではありません`, `Up to 50% · flat ${yen(FEE)} fee · no interest, not a loan`)}</p>
                  <Link href="/worker/wallet" className="btn btn-primary pressable mt-3" data-id="btn-wallet">{t("Mở Ví ứng lương", "ウォレットを開く", "Open pay wallet")}</Link>
                </>
              ) : (
                <p className="t-sm text-muted mt-1">{accepted
                  ? t("Mở khi nhà máy xác nhận ca làm đầu tiên của bạn.", "工場が最初のシフトを確認すると利用できます。", "Opens once the factory confirms your first shift.")
                  : t("Mở sau khi bạn nhận việc và có ca được nhà máy xác nhận.", "内定承諾後、工場がシフトを確認すると利用できます。", "Opens after you accept and the factory confirms a shift.")}</p>
              )}
            </div>
          </div>
        </section>

        {doneCount === 4 && <div data-reveal><InlineNote icon="check-verified">{t("Bạn đã sẵn sàng cho ngày đầu. Chúc đi làm thuận lợi!", "初日の準備が整いました。", "You're ready for day one.")}</InlineNote></div>}
      </div>
    </Screen>
  );
}

function Step({ n, done, icon, title, note, children }: { n: number; done: boolean; icon: IconName; title: string; note: string; children?: ReactNode }) {
  return (
    <li className="flex gap-3 py-4 hair-b last:border-0">
      <span className={`grid size-8 place-items-center rounded-full shrink-0 ${done ? "bg-[var(--color-bg-inverse-solid)] text-[var(--color-content-neutral-strongest)]" : "ring-1 ring-[color:var(--color-border-overlay-subtle-pressed)]"}`} aria-hidden>
        {done ? <Icon name="check" size={16} /> : <span className="t-sm tnum">{n}</span>}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold flex items-center gap-2"><Icon name={icon} size={18} />{title}<span className="sr-only">{done ? " · done" : ""}</span></p>
        <p className="t-sm text-muted mt-0.5">{note}</p>
        {children}
      </div>
    </li>
  );
}

function Doc({ label, hint, ok }: { label: string; hint: string; ok?: boolean }) {
  return (
    <li className="flex gap-2">
      <Icon name={ok ? "check-verified" : "file-check"} size={18} solid={ok} className="shrink-0 mt-0.5" />
      <span><b className="font-medium">{label}</b><span className="block text-muted">{hint}</span></span>
    </li>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return <div className="flex gap-3"><dt className="text-muted w-24 shrink-0">{k}</dt><dd className="font-medium">{v}</dd></div>;
}
