"use client";
// W2 · Chuẩn bị ngày 1 (docs/brainstorm/2026-12-20 §5.2 W2 · docs/prd/L3): nối "được nhận" với ngày đi làm đầu tiên,
// gom 3 tính năng đang rời (học an toàn, ứng lương, giấy tờ) về 1 chỗ. Lịch ngày đầu là dữ liệu minh hoạ (LC-12).
// URL: /worker/start?app=<id> · thiếu ?app → hồ sơ được duyệt đầu tiên của "me". Kịch bản: ?demo=approved · accepted · shift-ok · plus-gifted
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink, Button, Icon, InlineNote, toast, Surface, Step, Stepper } from "@vn/components/ui";
import { Checkbox } from "@vn/components/Field";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { cityName, jobTitle, useLang, useT } from "@vn/lib/i18n";
import { yen } from "@vn/lib/pay";
import { findJob } from "@vn/lib/hr-state";
import { senpaiFor } from "@vn/lib/senpai";
import { earliestStart, fmtDate } from "@vn/lib/start";
import { urlParam, useApp, useHydrated } from "@vn/lib/store";

const SHARE = 0.5; // tối đa 50% lương ca đã xác nhận (LC-06) — khớp app/worker/wallet
const FEE = 330;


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
  const app = (appParam && mine.find((a) => a.id === appParam && a.offerAt)) || mine.find((a) => a.accepted) || mine.find((a) => a.offerAt && !a.declined);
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
    <Screen className="max-w-[760px] lg:mx-auto">
      <TopBar titleAs="p" back="/worker/applications" title={t("Chuẩn bị ngày 1", "初日の準備", "Prepare for day 1")} sub={t(`${doneCount}/4 bước xong`, `${doneCount}/4 完了`, `${doneCount}/4 steps done`)} />
      <div className="px-3 lg:px-0 pb-24 lg:pb-10 grid gap-3">
        {/* Thẻ việc đã nhận */}
        <section className="card p-4" data-reveal data-id="day1-job">
          <p className="t-sm text-muted">{accepted ? t("Việc bạn đã nhận", "承諾した仕事", "Your accepted job") : t("Việc bạn được mời", "内定の仕事", "Job you were offered")}</p>
          <h1 className="t-h3 mt-1">{jobTitle(job, lang)}</h1>
          <p className="text-muted mt-1">{job.company} · {cityName(job.city, lang)}</p>
          <dl className="mt-3 grid grid-cols-2 gap-3 t-sm">
            <div><dt className="text-muted">{t("Bắt đầu", "開始日", "Start date")}</dt><dd className="font-semibold">{start} · {t("dự kiến", "予定", "estimated")}</dd></div>
            <div><dt className="text-muted">{t("Lương giờ", "時給", "Hourly wage")}</dt><dd className="font-semibold tnum">{yen(job.hourly)}</dd></div>
          </dl>
          <p className="t-sm text-muted mt-3">{t("Ngày bắt đầu có thể lùi nếu cần đổi tư cách lưu trú (khoảng 45 ngày).", "在留資格の変更が必要な場合、開始日が遅れることがあります（約45日）。", "Start may move later if a status change is needed (about 45 days).")}</p>
        </section>

        {plusGift && (
          <Surface as={Link} pad="sm" href="/worker/plus" className="flex items-center gap-3 pressable" data-reveal data-id="day1-plus-gift">
            <Icon name="stars-01" />
            <span className="flex-1"><b className="block">{t(`Được ${s.plus.by ?? job.company} tặng HitoGo Plus`, `${s.plus.by ?? job.company} から HitoGo Plus のプレゼント`, `HitoGo Plus gifted by ${s.plus.by ?? job.company}`)}</b><span className="t-sm text-muted">{t("Học & ôn thi bằng tiếng Việt, xem chi tiết", "ベトナム語で学習・試験対策。詳細を見る", "Learn & exam prep in Vietnamese. See details")}</span></span>
            <Icon name="chevron-right-01" />
          </Surface>
        )}

        {/* Checklist 4 bước */}
        <Surface as="section" pad="md" data-reveal aria-labelledby="d1-steps" data-id="day1-steps">
          <h2 id="d1-steps" className="t-sub mb-2">{t("4 bước trước ngày đầu", "初日までの4ステップ", "4 steps before day one")}</h2>
          <Stepper label={t("4 bước trước ngày đầu", "初日までの4ステップ", "4 steps before day one")}>
            <Step state={accepted ? "done" : "todo"} icon="users-check" label={t("Xác nhận nhận việc", "内定を承諾", "Accept the offer")}
              note={accepted ? t("Đã xác nhận. Nhà máy đã nhận được.", "承諾済み。工場に通知しました。", "Confirmed. The factory has been notified.") : t("Bấm để báo nhà máy bạn sẽ đi làm.", "工場に入社の意思を伝えます。", "Tell the factory you're joining.")}>
              {!accepted && <ButtonLink className="mt-3" data-id="btn-accept" href="/worker/applications">{t("Trả lời lời mời", "内定に返答する", "Reply to the offer")}</ButtonLink>}
            </Step>

            <Step state={docsDone ? "done" : "todo"} icon="passport" label={t("Giấy tờ mang theo ngày 1", "初日の持ち物", "Documents to bring on day 1")}
              note={t("Chỉ cần mang bản gốc. App không hỏi các số này.", "原本を持参してください。アプリでは番号を入力しません。", "Bring the originals. The app never asks for these numbers.")}>
              <ul className="mt-3 grid gap-2 t-sm">
                {/* QC 2026-12-23: theo cờ đã quét thật (quét ở bước tạo hồ sơ hoặc lúc ứng tuyển), trước ghi cứng "Đã quét" */}
                <Doc ok={s.scanned} label={t("Thẻ cư trú (在留カード)", "在留カード", "Residence card (在留カード)")} hint={s.scanned
                  ? t("Đã quét trong app", "アプリで読み取り済み", "Scanned in the app")
                  : t("Chưa quét trong app. Nhà máy kiểm tra bản gốc ngày 1.", "アプリでは未読み取り。初日に工場が原本を確認します。", "Not scanned in the app yet. The factory checks the original on day 1.")} />
                <Doc label={t("Thẻ My Number (マイナンバーカード)", "マイナンバーカード", "My Number card (マイナンバーカード)")} hint={t("Mã số cá nhân ở Nhật, nhà máy cần để đóng thuế", "税・社会保険の手続きに必要", "Personal number in Japan, needed for tax")} />
                <Doc label={t("Sổ / thẻ ngân hàng (通帳)", "通帳・キャッシュカード", "Bank book / card (通帳)")} hint={t("Để nhận lương, nhà máy ghi lại ngày đầu", "給与振込先として初日に登録", "For your pay account, registered on day one")} />
              </ul>
              <Checkbox className="mt-3 font-medium" label={t("Tôi đã chuẩn bị đủ", "準備できました", "I have them ready")} checked={docsDone} onChange={(v) => s.setDay1("docs", v)} data-id="chk-docs" />
            </Step>

            <Step state={s.safetyDone ? "done" : "todo"} icon="shield-tick" label={t("Học an toàn", "安全教育", "Safety training")}
              note={s.safetyDone ? t("Đã hoàn thành · nhà máy đã thấy", "修了済み · 工場に共有済み", "Completed · shared with the factory") : t("8 phút bằng tiếng Việt · 0% · bắt buộc trước ca đầu", "8分 · 0% · 初回シフト前に必須", "8 min in Vietnamese · 0% · required before the first shift")}>
              <ButtonLink size="sm" variant="secondary" className="mt-3" href="/worker/safety?from=start" data-id="btn-safety">
                {s.safetyDone ? t("Xem lại", "もう一度見る", "Review") : t("Học ngay", "今すぐ受講", "Start now")}
              </ButtonLink>
            </Step>

            <Step state={scheduleSeen ? "done" : "todo"} icon="calendar-check" label={t("Lịch ngày đầu", "初日のスケジュール", "Day-one schedule")}
              note={t("Dữ liệu minh hoạ", "サンプルデータ", "Sample data")}>
              <dl className="mt-3 grid gap-2 t-sm">
                <Info k={t("Có mặt", "集合", "Be there")} v={`${start} · 07:30`} />
                <Info k={t("Điểm đón", "送迎", "Pick-up")} v={t(`Ga ${cityName(job.city, lang)}, cửa Bắc · xe HitoGo 07:00`, `${cityName(job.city, lang)}駅 北口 · 7:00 送迎バス`, `${cityName(job.city, lang)} Station, North exit · shuttle 07:00`)} />
                <Info k={t("Ký túc xá", "寮", "Dorm")} v={job.dorm !== null ? t(`Nhận phòng chiều hôm trước · ${yen(job.dorm)}/tháng`, `前日午後に入寮 · 月${yen(job.dorm)}`, `Check in the afternoon before · ${yen(job.dorm)}/month`) : t("Không có ký túc xá", "寮なし", "No dorm")} />
                <Info k={t("Liên hệ", "連絡先", "Contact")} v={t("HitoGo tiếng Việt 7h–22h · 052-000-0000", "HitoGo 多言語窓口 7–22時 · 052-000-0000", "HitoGo support 7am–10pm · 052-000-0000")} />
                {senpai && <Info k="Senpai" v={t(`${senpai.name} · ${senpai.years} năm ở đây · đón bạn ngày đầu`, `${senpai.name}さん · 勤続${senpai.years}年 · 初日にお迎え`, `${senpai.name} · ${senpai.years} yrs here · meets you on day one`)} />}
              </dl>
              {!scheduleSeen && <Button size="sm" variant="secondary" className="mt-3" icon="calendar" data-id="btn-schedule" onClick={() => { s.setDay1("schedule", true); toast(t("Đã thêm vào lịch", "カレンダーに追加しました", "Added to calendar"), "calendar-check"); }}>{t("Thêm vào lịch", "カレンダーに追加", "Add to calendar")}</Button>}
            </Step>
          </Stepper>
        </Surface>

        {/* Ô Ứng lương: khoá tới khi có ca được nhà máy xác nhận */}
        <Surface as="section" pad="md" className={`${confirmed.length ? "" : "opacity-90"}`} data-reveal data-id="day1-wallet">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-subtle shrink-0"><Icon name={confirmed.length ? "wallet-02" : "lock-01"} /></span>
            <div className="flex-1">
              <h2 className="t-sub">{t("Ứng lương đã làm", "勤務済み給与の受け取り", "Access earned wages")}</h2>
              {confirmed.length && accepted ? (
                <>
                  <p className="t-sm text-muted mt-1">{t(`${confirmed.length} ca đã được nhà máy xác nhận`, `${confirmed.length}シフトが工場により確認済み`, `${confirmed.length} shifts confirmed by the factory`)}</p>
                  <p className="t-h3 tnum mt-2">{t("Có thể ứng", "受取可能", "Available")}: {yen(available)} <span className="t-sm text-muted font-normal">· {t("ước tính", "見込み", "estimated")}</span></p>
                  <p className="t-sm text-muted mt-1">{t(`Tối đa 50% · phí cố định ${yen(FEE)} · không lãi, không phải khoản vay`, `上限50% · 定額手数料${yen(FEE)} · 利息なし・借入ではありません`, `Up to 50% · flat ${yen(FEE)} fee · no interest, not a loan`)}</p>
                  <ButtonLink className="mt-3" href="/worker/wallet" data-id="btn-wallet">{t("Mở Ví ứng lương", "ウォレットを開く", "Open pay wallet")}</ButtonLink>
                </>
              ) : (
                <p className="t-sm text-muted mt-1">{accepted
                  ? t("Mở khi nhà máy xác nhận ca làm đầu tiên của bạn.", "工場が最初のシフトを確認すると利用できます。", "Opens once the factory confirms your first shift.")
                  : t("Mở sau khi bạn nhận việc và có ca được nhà máy xác nhận.", "内定承諾後、工場がシフトを確認すると利用できます。", "Opens after you accept and the factory confirms a shift.")}</p>
              )}
            </div>
          </div>
        </Surface>

        {doneCount === 4 && <div data-reveal><InlineNote tone="positive">{t("Bạn đã sẵn sàng cho ngày đầu. Chúc đi làm thuận lợi!", "初日の準備が整いました。", "You're ready for day one.")}</InlineNote></div>}
      </div>
    </Screen>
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
