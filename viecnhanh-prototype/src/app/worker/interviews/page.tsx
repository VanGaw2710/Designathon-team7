"use client";
import { ButtonLink, EmptyState } from "@vn/components/ui";
import { DataScreen, useScreenState } from "@vn/components/ScreenState";
import { InterviewCard, useMyApps } from "@vn/components/worker/Applications";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { useT } from "@vn/lib/i18n";

/** Lịch phỏng vấn, buổi gần nhất ở trên. */
export default function Interviews() {
  const t = useT();
  const screen = useScreenState();
  const { invites } = useMyApps();
  // Chưa có giờ thì xếp cuối
  const rows = [...invites].sort((a, b) => (a.interview?.slot ?? "9").localeCompare(b.interview?.slot ?? "9"));
  return (
    <Screen className="pb-4 max-w-[760px] lg:mx-auto" deps={[rows.length]}>
      <TopBar back="/worker/applications" title={t("Lịch phỏng vấn", "面接の予定", "Interview schedule")} />
      <div className="px-3 lg:px-0">
        <DataScreen state={screen} isEmpty={!rows.length} rows={2} rowClass="h-72" empty={
          <EmptyState icon="calendar" title={t("Chưa có lịch phỏng vấn", "面接の予定はありません", "No interviews yet")} action={<ButtonLink href="/worker/jobs">{t("Tìm việc", "求人を探す", "Find jobs")}</ButtonLink>}>
            {t("Nhà máy mời là lịch hiện ở đây. HitoGo nhắc bạn trước 1 giờ.", "工場から案内が届くとここに表示されます。1時間前に通知します。", "Invites show up here. HitoGo reminds you 1 hour before.")}
          </EmptyState>}>
          <div className="grid gap-3">
            <p className="text-muted">{t(`${rows.length} buổi hẹn, buổi gần nhất ở trên`, `${rows.length}件の予定、近い順`, `${rows.length} booked, soonest first`)}</p>
            {rows.map((a, i) => <InterviewCard key={a.id} a={a} primary={i === 0} />)}
          </div>
        </DataScreen>
      </div>
    </Screen>
  );
}
