"use client";
// Bảng tin tuyển dụng đầy đủ, theo mẫu 募集要項 mà các trang Nhật đều có. Mục tin chưa ghi thì nói "Nhà máy chưa ghi", không bỏ trống. Research 2026-12-24.
import type { ReactNode } from "react";
import { Surface } from "@vn/components/ui";
import { contractText, jobPlace, jpNeed } from "@vn/components/JobSummaryCard";
import { CERTS, SKILLS, VISAS, type Job } from "@vn/lib/data";
import { perkLabel, useLang, useT } from "@vn/lib/i18n";
import { stationName, useJobFacts } from "@vn/lib/job-facts";
import { shiftLabel } from "@vn/lib/labels";
import { yen } from "@vn/lib/pay";
import { visasFor } from "@vn/lib/scoring";
import { useApp } from "@vn/lib/store";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function JobOverview({ job, km, start }: { job: Job; km: number | null; start: string }) {
  const t = useT();
  const lang = useLang();
  const f = useJobFacts(job);
  const none = <span className="text-faint">{t("Nhà máy chưa ghi", "記載なし", "Not stated")}</span>;
  const join = (x: string[]) => x.join(lang === "ja" ? "、" : ", ");
  const seeded = f.hours !== null; // tin mẫu có đủ dữ kiện minh hoạ, tin HR tự tạo thì không bịa
  const groups: [string, [string, ReactNode][]][] = [
    [t("Điều kiện làm việc", "勤務条件", "Working conditions"), [
      [t("Hợp đồng", "雇用形態", "Contract"), <>{cap(contractText(job, lang))}{lang === "vi" && job.contractMonths && job.renewable && ", có thể gia hạn"}</>],
      [t("Giờ làm", "勤務時間", "Hours"), <>{shiftLabel(job.shift, lang)}{f.hours && <span className="block">{f.hours.map((h, i) => <span key={h} className="block tnum">{f.hours!.length > 1 && `${t("Ca", "シフト", "Shift")} ${i + 1}: `}{h}</span>)}<span className="t-sm text-muted">{t("Nghỉ giữa ca 60 phút", "休憩60分", "60 min break")}</span></span>}</>],
      [t("Tăng ca", "残業", "Overtime"), job.otHours > 0 ? t(`Khoảng ${job.otHours} giờ/tháng, trả 125%`, `月約${job.otHours}時間、割増25%`, `About ${job.otHours} hrs/mo, paid 125%`) : t("Không tăng ca", "残業なし", "No overtime")],
      [t("Ngày nghỉ", "休日", "Days off"), f.off ? <>{f.off.weekend ? t("Thứ 7, Chủ nhật", "土日", "Weekends") : t("2 ngày/tuần theo lịch ca", "週休2日（シフト制）", "2 days a week by rota")}, {t(`${f.off.days} ngày/năm`, `年間${f.off.days}日`, `${f.off.days} days a year`)}</> : none],
      [t("Bắt đầu sớm nhất", "最短開始", "Earliest start"), t(`${start}, dự kiến`, `${start}（予定）`, `${start}, estimated`)],
    ]],
    [t("Lương và phúc lợi", "給与・待遇", "Pay and benefits"), [
      [t("Lương giờ", "時給", "Hourly pay"), <b key="h" className="tnum">{t(`${yen(job.hourly)}/giờ`, yen(job.hourly), `${yen(job.hourly)}/hr`)}</b>],
      [t("Chuyên cần", "皆勤手当", "Attendance bonus"), job.attendanceBonus > 0 ? t(`${yen(job.attendanceBonus)}/tháng`, `月${yen(job.attendanceBonus)}`, `${yen(job.attendanceBonus)}/mo`) : t("Không có", "なし", "None")],
      [t("Trả lương", "給与支払", "Payday"), t("Ngày 25 hằng tháng", "毎月25日", "25th of each month")],
      [t("Bảo hiểm", "社会保険", "Insurance"), seeded ? t("Y tế, hưu trí, thất nghiệp, tai nạn lao động", "健康・厚生年金・雇用・労災", "Health, pension, employment, accident") : none],
      [t("Ký túc xá", "寮", "Dorm"), job.dorm !== null ? t(`Có, ${yen(job.dorm)}/tháng`, `あり、月${yen(job.dorm)}`, `Yes, ${yen(job.dorm)}/mo`) : t("Không có", "なし", "None")],
      ...(job.perks.length ? [[t("Khác", "その他", "Other"), join(job.perks.map((x) => perkLabel(x, lang)))] as [string, ReactNode]] : []),
    ]],
    [t("Yêu cầu", "応募条件", "Requirements"), [
      [t("Visa nhận", "在留資格", "Visas accepted"), join(visasFor(job.field).map((v) => VISAS[v].short))],
      [t("Tay nghề", "スキル", "Skills"), job.required.length ? join(job.required.map((x) => SKILLS[x][lang])) : t("Không yêu cầu", "不問", "None")],
      [t("Chứng chỉ", "資格", "Certificates"), job.certs.length ? join(job.certs.map((x) => CERTS[x][lang])) : t("Không yêu cầu", "不問", "None")],
      [t("Tiếng Nhật", "日本語", "Japanese"), jpNeed(job, t)],
      ...(job.nice.length ? [[t("Ưu tiên", "歓迎スキル", "Nice to have"), join(job.nice.map((x) => SKILLS[x][lang]))] as [string, ReactNode]] : []),
    ]],
    [t("Nơi làm và công ty", "勤務地・会社", "Workplace and company"), [
      [t("Công ty", "会社名", "Company"), <>{job.company}<span className="block t-sm text-muted" lang="ja">{job.companyJa}</span></>],
      [t("Nơi làm", "勤務地", "Location"), <>{jobPlace(job, lang)}{km !== null && t(`, cách bạn ${km} km`, `、自宅から約${km}km`, `, ${km} km from you`)}</>],
      [t("Ga gần nhất", "最寄駅", "Nearest station"), f.walkMin === null ? cap(stationName(job, lang)) : t(`${cap(stationName(job, "vi"))}, đi bộ ${f.walkMin} phút`, `${stationName(job, "ja")}から徒歩${f.walkMin}分`, `${stationName(job, "en")}, ${f.walkMin} min walk`)],
      [t("Số người tuyển", "募集人数", "Openings"), t(`${job.headcount} người`, `${job.headcount}名`, `${job.headcount}`)],
      [t("Hạn nộp", "応募締切", "Apply by"), f.closesInDays === null ? t("Đến khi đủ người", "定員になり次第終了", "Until filled") : t(`Còn ${f.closesInDays} ngày`, `あと${f.closesInDays}日`, `${f.closesInDays} days left`)],
    ]],
  ];
  return (
    <Surface as="section" pad="lg" id="cong-viec" className="scroll-mt-20" data-reveal aria-labelledby="facts-h" data-id="job-overview">
      <h2 id="facts-h" className="t-sub mb-2">{t("Thông tin tuyển dụng", "募集要項", "Job details")}</h2>
      <div className="grid gap-3">
        {groups.map(([title, rows]) => (
          <div key={title}>
            <h3 className="t-label rounded-md bg-subtle px-2 py-1">{title}</h3>
            <dl>{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 px-2 py-1.5 hair-b last:border-0"><dt className="t-sm text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
          </div>
        ))}
      </div>
    </Surface>
  );
}

/** Từ lúc nộp tới ngày đi làm, đúng các mốc giờ app đang chạy. */
export function HiringSteps() {
  const t = useT();
  const h = useApp((s) => s.config.deadlineH);
  const steps = [
    [t("Nộp hồ sơ", "応募", "Apply"), t("Dùng hồ sơ có sẵn, không cần CV", "登録済みプロフィールで応募", "Uses your saved profile")],
    [t("Nhà máy trả lời", "選考", "Reply"), t(`Trong ${h} giờ`, `${h}時間以内`, `Within ${h} hours`)],
    [t("Phỏng vấn", "面接", "Interview"), t("Tại nhà máy hoặc gọi Zalo", "工場またはZalo通話", "On site or Zalo call")],
    [t("Nhận việc", "内定", "Offer"), t("Bạn trả lời trong 48 giờ", "48時間以内に回答", "You reply in 48 hours")],
  ];
  return <ol className="grid grid-cols-1 sm:grid-cols-4 gap-2">{steps.map(([a, b], i) => <li key={a} className="flex sm:grid gap-2 content-start"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft t-sm font-semibold text-brand tnum">{i + 1}</span><span><b className="t-label block">{a}</b><span className="t-sm text-muted">{b}</span></span></li>)}</ol>;
}
