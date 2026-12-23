"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button, ButtonLink, EmptyState, Surface } from "@vn/components/ui";
import { DataScreen, useScreenState } from "@vn/components/ScreenState";
import { Screen } from "@vn/components/worker/Shell";
import { OfferCard, useOffers } from "@vn/components/worker/Offer";
import { AppCard, AppJobDetail, AppProgress, AppRow, InterviewCard, ProgressSummary, useMyApps } from "@vn/components/worker/Applications";
import { useT } from "@vn/lib/i18n";

export default function Page() {
  return <Suspense><Applications /></Suspense>;
}

/** Màn rộng 2 cột (QC 2026-12-24): trái là việc đã gửi kèm trạng thái, phải là tiến độ rồi chi tiết việc đang chọn.
    Điện thoại: danh sách trước, bấm 1 việc thì mở phần chi tiết. Việc đang chọn nằm ở ?app= nên nút quay lại của máy vẫn đúng. */
function Applications() {
  const t = useT();
  const screen = useScreenState();
  const router = useRouter();
  const id = useSearchParams().get("app");
  const offers = useOffers();
  const { now, mine, invites, accepted, open, closed } = useMyApps();
  // Việc cần trả lời đứng trước
  const rows = [...offers.map((o) => o.a), ...invites, ...accepted, ...open, ...closed];
  const cur = rows.find((a) => a.id === id) ?? rows[0];
  const offer = cur && offers.find((o) => o.a.id === cur.id);
  return (
    <Screen className="px-3 lg:px-0 pt-3 lg:pt-4 pb-4" deps={[mine.length]}>
      <header className={`flex items-start justify-between gap-3 mb-4 ${id ? "max-lg:hidden" : ""}`}>
        <h1 className="t-h1">{t("Hồ sơ đã gửi", "応募した求人", "Applications sent")}</h1>
      </header>
      <DataScreen state={screen} isEmpty={!mine.length} rowClass="h-56" empty={
        <EmptyState icon="file-check" title={t("Chưa có hồ sơ nào", "応募はまだありません", "No applications yet")} action={<ButtonLink href="/worker/jobs">{t("Tìm việc", "求人を探す", "Find jobs")}</ButtonLink>}>
          {t("Nộp một việc, HR trả lời trong 24 giờ.", "応募するとHRから24時間以内に返信があります。", "Apply to a job and HR replies within 24 hours.")}
        </EmptyState>}>
        {cur && (
          <div className="apps-split">
            <section className={`apps-list grid grid-cols-1 gap-2 content-start ${id ? "max-lg:hidden" : ""}`} aria-label={t("Việc đã gửi", "応募した求人一覧", "Your applications")} data-id="apps-list">
              <Surface pad="md"><ProgressSummary /></Surface>
              {invites.length > 0 && <ButtonLink variant="secondary" size="sm" icon="calendar" className="justify-self-start" href="/worker/interviews">{t("Xem lịch phỏng vấn", "面接の予定を見る", "View interview schedule")}</ButtonLink>}
              {rows.map((a) => <AppRow key={a.id} a={a} now={now} selected={a.id === cur.id} onSelect={() => (id ? router.replace : router.push)(`/worker/applications?app=${a.id}`, { scroll: false })} />)}
            </section>
            <div className={`grid grid-cols-1 gap-6 content-start min-w-0 ${id ? "" : "max-lg:hidden"}`} data-id="app-detail">
              <Button variant="ghost" size="sm" icon="arrow-left" className="lg:hidden justify-self-start -mb-4" onClick={() => router.push("/worker/applications")}>{t("Hồ sơ đã gửi", "応募した求人", "Applications sent")}</Button>
              <Group title={t("Tiến độ", "応募の進捗", "Progress")}>
                <AppProgress a={cur} now={now} />
                {offer ? <OfferCard key={cur.id} {...offer} /> : invites.includes(cur) ? <InterviewCard a={cur} primary inline /> : <AppCard key={cur.id} a={cur} now={now} />}
              </Group>
              <Group title={t("Chi tiết công việc", "仕事の詳細", "Job details")}><AppJobDetail a={cur} now={now} /></Group>
            </div>
          </div>
        )}
      </DataScreen>
    </Screen>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="t-sub mb-3">{title}</h2>
      <div className="grid grid-cols-1 gap-3">{children}</div>
    </section>
  );
}
