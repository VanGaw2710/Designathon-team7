"use client";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink, Avatar, Button, Icon, InlineNote, Segmented, toast, Surface, Badge, Meter, VerifyBadge, EmptyState } from "@vn/components/ui";
import { Screen, SignOutSheet, TopBar } from "@vn/components/worker/Shell";
import { ProgressSummary, useMyApps } from "@vn/components/worker/Applications";
import { OpportunityMap } from "@vn/components/worker/OpportunityMap";
import { PlusSheet, type PlusReason } from "@vn/components/worker/PlusSheet";
import { CERTS, JLPT, SKILLS, VISAS, prefName, type SkillId } from "@vn/lib/data";
import { cityName, useLang, useT, type WLang } from "@vn/lib/i18n";
import { profileItems } from "@vn/lib/profile-progress";
import { simNow, useApp } from "@vn/lib/store";

export default function Profile() {
  const { profile: p, auth, safetyDone, config, setConfig, scanned, plus, clock } = useApp();
  const [leaving, setLeaving] = useState(false);
  const [sheet, setSheet] = useState<PlusReason | null>(null);
  const lang = useLang();
  const t = useT();
  if (!p) return null;

  const startText = p.availableInDays === 0
    ? t("Ngay · trong tuần này", "すぐ · 今週中", "Immediately · this week")
    : p.availableInDays === 14
      ? t("2 tuần · sau khi báo nghỉ", "2週間後 · 退職届後", "2 weeks · after notice")
      : p.availableInDays === 30
        ? t("1 tháng · báo nghỉ 30 ngày", "1ヶ月後 · 30日前通知", "1 month · 30-day notice")
        : p.availableInDays === 60
          ? t("2 tháng+ · chưa gấp", "2ヶ月以上 · 急がない", "2+ months · flexible")
          : `${p.availableInDays} ${t("ngày", "日", "days")}`;

  const authLabel = auth?.method === "line" ? "LINE" : auth?.method === "phone" ? t("số điện thoại", "電話番号", "phone") : "Zalo";
  const expiry = p.cardExpiry ? p.cardExpiry.split("-").reverse().join("/") : "—";
  const now = simNow(clock, config.speed);
  const cardDays = p.cardExpiry ? Math.ceil((new Date(p.cardExpiry).getTime() - now) / 864e5) : null;
  // N05.9: trạng thái gói Plus — trial / gifted quá hạn thì coi là hết hạn
  const plusSt = (plus.status === "trial" || plus.status === "gifted") && plus.until && plus.until < now ? "expired" : plus.status;
  const hasPlus = plusSt === "trial" || plusSt === "gifted";
  const items = profileItems(p, { scanned, phone: auth?.method === "phone" });
  const done = items.filter((x) => x.ok).length;
  const until = plus.until ? new Date(plus.until).toLocaleDateString(lang === "vi" ? "vi-VN" : lang === "ja" ? "ja-JP" : "en-GB") : "";
  const plusText = {
    none: t("Chưa dùng · ôn thi, CV tiếng Nhật, giấy tờ", "未利用 · 資格対策・履歴書・書類", "Not active · exam prep, Japanese CV, paperwork"),
    trial: t(`Đang dùng thử · tới ${until}`, `無料体験中 · ${until}まで`, `On trial · until ${until}`),
    gifted: t(`Được ${plus.by} tặng · tới ${until}`, `${plus.by}から贈呈 · ${until}まで`, `Gifted by ${plus.by} · until ${until}`),
    expired: t("Đã hết hạn · gia hạn để học tiếp", "期限切れ · 更新して続ける", "Expired · renew to continue"),
  }[plusSt];

  return (
    <Screen>
      <TopBar titleAs="p" title={t("Hồ sơ của tôi", "マイページ", "My profile")} />
      {/* Desktop: 2 cột — trái là thông tin cá nhân (sticky), phải là tiến độ ứng tuyển và bản đồ cơ hội.
          Mobile 1 cột: 2 khung bỏ hộp (contents), bản đồ nằm ngay dưới hồ sơ nhờ order. */}
      <div className="px-3 lg:px-0 grid grid-cols-1 gap-2.5 lg:gap-4 max-w-[680px] lg:max-w-none lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
      <div className="contents lg:grid lg:gap-3 lg:sticky lg:top-[116px]">
        <Surface as="section" pad="lg" className="grid gap-3" data-reveal>
          <div className="flex items-center gap-3">
          <Avatar name={p.name} size="lg" />
          <div className="min-w-0">
            <h1 className="t-h4">{p.name}</h1>
            <p className="t-sm text-muted">
              {lang === "ja" ? `${authLabel}でログイン中` : lang === "en" ? `Signed in with ${authLabel}` : `Đăng nhập bằng ${authLabel}`}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <VerifyBadge label={t("Visa", "在留資格", "Visa")} state={scanned ? "verified" : "none"} />
              <VerifyBadge label={t("Thẻ cư trú", "在留カード", "Residence card")} state={scanned ? "verified" : "none"} />
              <VerifyBadge label={t("Chứng chỉ", "資格", "Certificates")} state={p.certs.length ? "pending" : "none"} />
              {safetyDone && <Badge icon="award-01">{t("An toàn: hoàn thành", "安全教育：完了", "Safety: done")}</Badge>}
            </div>
          </div>
          </div>
          <div data-id="profile-progress">
            <p className="flex justify-between gap-3 t-label"><span>{t("Hồ sơ hoàn thiện", "プロフィール完成度", "Profile complete")}</span><span className="tnum">{t(`${done}/${items.length} mục`, `${done}/${items.length}`, `${done}/${items.length}`)}</span></p>
            <div className="mt-1.5"><Meter value={(done / items.length) * 100} label={t("Hồ sơ hoàn thiện", "プロフィール完成度", "Profile complete")} valueText={`${done}/${items.length}`} /></div>
            {done < items.length && <p className="t-sm text-muted mt-1.5">{t("Còn thiếu: ", "未登録：", "Missing: ")}{items.filter((x) => !x.ok).map((x) => x[lang]).join(lang === "ja" ? "、" : ", ")}</p>}
          </div>
        </Surface>

        <Surface as="section" pad="lg" data-reveal aria-labelledby="ct-h" data-id="profile-contact">
          <h2 id="ct-h" className="t-sub mb-2">{t("Thông tin cá nhân", "基本情報", "Personal details")}</h2>
          <dl className="grid gap-1.5">
            <Row k={t("Họ tên", "氏名", "Name")} v={p.name} />
            <Row k={t("Quốc tịch", "国籍", "Nationality")} v={{ VN: t("Việt Nam", "ベトナム", "Vietnam"), ID: t("Indonesia", "インドネシア", "Indonesia"), PH: t("Philippines", "フィリピン", "Philippines") }[p.nationality]} />
            <Row k={t("Ngày sinh", "生年月日", "Date of birth")} />
            <Row k={t("Điện thoại", "電話番号", "Phone")} v={auth?.method === "phone" ? t("Đã xác nhận khi đăng nhập", "ログイン時に確認済み", "Confirmed at sign-in") : undefined} />
            <Row k={t("Quê quán", "出身地", "Hometown")} v={p.province || undefined} />
            <Row k={t("Nơi đã làm", "職務経歴", "Work history")} />
          </dl>
          <p className="t-sm text-muted mt-2">{t("Nhà máy thấy họ tên và quốc tịch khi bạn nộp hồ sơ, không thấy số thẻ cư trú.", "応募すると工場に氏名と国籍が表示されます。在留カード番号は表示されません。", "Plants see your name and nationality when you apply, never your card number.")}</p>
        </Surface>

        <Surface as="section" pad="lg" data-reveal aria-labelledby="pf-h">
          <div className="flex items-center justify-between mb-3">
            <h2 id="pf-h" className="t-sub">{t("Thông tin so với yêu cầu việc", "求人との照合に使う情報", "Used to check job requirements")}</h2>
          </div>
          <dl className="grid gap-3">
            <Group title={t("Visa, thời gian & địa điểm", "在留資格・開始日・勤務地", "Visa, availability & location")} step={0}>
              <Row k={t("Tư cách lưu trú", "在留資格", "Residence status")} v={`${VISAS[p.visa][lang]} · ${t("hạn", "期限", "exp.")} ${expiry}`} />
              <Row k={t("Bắt đầu", "開始時期", "Availability")} v={startText} />
              <Row k={t("Nơi ở", "居住地", "Location")} v={`${p.city ? cityName(p.city, lang) : prefName(p.prefecture, lang === "ja")}${p.relocate ? t(" · sẵn sàng ở ký túc xá", " · 寮への転居可", " · open to dorms") : ""}`} />
              <Row k={t("Muốn làm ở", "希望勤務地", "Wants to work in")} v={p.workPrefs?.length ? p.workPrefs.map((x) => prefName(x, lang === "ja")).join(", ") : t("Ở đâu cũng được", "どこでも可", "Anywhere")} />
            </Group>
            <Group title={t("Kỹ năng & chứng chỉ", "スキル・資格", "Skills & certificates")} step={1}>
              <Row
                k={t("Kỹ năng", "スキル", "Skills")}
                v={(Object.keys(p.skills) as SkillId[]).map((s) => {
                  const y = p.skills[s] ?? 0;
                  const yrs = y === 0 ? t("< 1 năm", "1年未満", "< 1 yr") : `${y} ${t("năm", "年", y === 1 ? "yr" : "yrs")}`;
                  return `${SKILLS[s][lang]} · ${yrs}`;
                }).join("\n")}
              />
              <Row k={t("Chứng chỉ", "資格", "Certificates")} v={p.certs.length ? p.certs.map((c) => CERTS[c][lang]).join("\n") : t("Chưa có", "なし", "None yet")} />
              {(p.otherSkills?.trim() || p.otherCerts?.trim()) && <Row k={t("Tự ghi thêm", "自由記入", "Added notes")} v={[p.otherSkills?.trim(), p.otherCerts?.trim()].filter(Boolean).join("\n")} />}
              <Row k={t("Tiếng Nhật", "日本語", "Japanese")} v={p.jlpt === 0 ? t("Chưa có", "なし", "None") : JLPT[p.jlpt]} />
            </Group>
          </dl>
        </Surface>

        {/* N05.8 · N05.9 · lối vào Ví và Plus; nhắc hạn thẻ cư trú; CV tiếng Nhật thuộc Plus */}
        <Surface as="section" pad="lg" className="grid gap-1 order-2 lg:order-none" data-reveal data-id="profile-extras">
          {cardDays !== null && cardDays <= 120 && (
            <div className="mb-2"><InlineNote icon="calendar" tone="warning">{t(`Thẻ cư trú hết hạn ngày ${expiry} (còn ${Math.max(0, cardDays)} ngày). Nộp gia hạn sớm ở cục xuất nhập cảnh.`, `在留カードの期限は${expiry}（残り${Math.max(0, cardDays)}日）。早めに更新申請を。`, `Residence card expires ${expiry} (${Math.max(0, cardDays)} days left). Apply to renew early.`)}</InlineNote></div>
          )}
          <Link href="/worker/plus" className="flex items-center gap-3 py-2">
            <Badge tone={hasPlus ? "solid" : "dashed"}>Plus</Badge>
            <span className="flex-1 min-w-0"><b className="block">{t("Gói Plus", "Plusプラン", "Plus plan")}</b><span className="t-sm text-muted">{plusText}</span></span>
            <Icon name="chevron-right-01" className="text-faint" />
          </Link>
          <button onClick={() => (hasPlus ? toast(t("Mở trình tạo CV tiếng Nhật (mô phỏng)", "履歴書作成を開く（シミュレーション）", "Opening Japanese CV builder (simulated)"), "file-check") : setSheet("cv"))} className="flex items-center gap-3 py-2 text-left">
            <Icon name="file-check" />
            <span className="flex-1"><b className="block">{t("Tạo CV tiếng Nhật (履歴書)", "履歴書を作成", "Create Japanese CV (履歴書)")}</b><span className="t-sm text-muted">{hasPlus ? t("Có trong gói của bạn", "プランに含まれています", "Included in your plan") : t("Có trong Plus", "Plusで利用可", "In Plus")}</span></span>
            <Icon name="chevron-right-01" className="text-faint" />
          </button>
          <Link href="/worker/wallet" className="flex items-center gap-3 py-2">
            <Icon name="wallet-02" />
            <span className="flex-1"><b className="block">{t("Ví ứng lương", "給与前払い", "Earned-wage wallet")}</b><span className="t-sm text-muted">{t("Rút phần lương đã làm", "勤務済み分を前払い", "Withdraw pay you've already earned")}</span></span>
            <Icon name="chevron-right-01" className="text-faint" />
          </Link>
        </Surface>

        <Surface as="section" pad="lg" className="grid gap-3 order-2 lg:order-none" data-reveal>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-medium">{t("Ngôn ngữ", "言語", "Language")}</span>
            <div className="w-full sm:w-[240px]">
              <Segmented
               
                label={t("Ngôn ngữ", "言語", "Language")}
                value={config.workerLang}
                onChange={(v) => setConfig({ workerLang: v as WLang })}
                options={[{ value: "vi", label: "Tiếng Việt" }, { value: "ja", label: "日本語" }]}
              />
            </div>
          </div>
          <button onClick={() => toast(t("Bản demo: nút này mở Zalo OA hỗ trợ tiếng Việt", "デモ：サポート用のZalo OAを開きます", "Demo: opens Zalo OA support chat"), "message-chat-circle")} className="flex items-center gap-3 py-1 text-left">
            <Icon name="message-chat-circle" />
            <span className="flex-1">
              <b className="block">{t("Hỗ trợ tiếng Việt", "スタッフに相談", "Support chat")}</b>
              <span className="t-sm text-muted">{t("Nhắn Zalo OA · 7h–22h mỗi ngày", "Zalo OA · 毎日 7:00–22:00", "Zalo OA · 7:00–22:00 daily")}</span>
            </span>
            <Icon name="chevron-right-01" className="text-faint" />
          </button>
        </Surface>
      </div>
      <div className="contents lg:grid lg:gap-4">
        <ApplicationsDashboard />
        <div data-reveal className="order-1 lg:order-none"><OpportunityMap /></div>
      </div>
      </div>
      {/* Luôn là mục cuối cùng của trang, sau mọi khối ở cả 2 cột (QC 2026-12-24) */}
      <div className="px-3 lg:px-0 mt-4 pt-3 hair-t" data-id="profile-signout">
        <Button block variant="ghost" tone="danger" icon="log-out-01" onClick={() => setLeaving(true)}>{t("Đăng xuất", "ログアウト", "Sign out")}</Button>
      </div>
      <SignOutSheet open={leaving} onClose={() => setLeaving(false)} />
      <PlusSheet open={!!sheet} onClose={() => setSheet(null)} reason={sheet ?? "cv"} />
    </Screen>
  );
}

/** Màn rộng: tóm tắt hồ sơ đã gửi, danh sách đầy đủ ở trang riêng. */
function ApplicationsDashboard() {
  const t = useT();
  const { mine } = useMyApps();
  return (
    <Surface as="section" pad="lg" className="grid gap-3 order-3 lg:order-none" data-reveal aria-labelledby="dash-h" id="ung-tuyen">
      <h2 id="dash-h" className="t-sub">{t("Tiến độ ứng tuyển", "応募の進捗", "Application progress")}</h2>
      {mine.length ? <ProgressSummary /> : <p className="text-muted">{t("Chưa có hồ sơ nào.", "応募はまだありません。", "No applications yet.")}</p>}
      <div className="flex flex-wrap gap-2">
        <ButtonLink variant="secondary" icon="file-check" href="/worker/applications">{t("Hồ sơ đã gửi", "応募履歴", "Applications")}</ButtonLink>
        <ButtonLink variant="secondary" icon="calendar" href="/worker/interviews">{t("Lịch phỏng vấn", "面接の予定", "Interviews")}</ButtonLink>
      </div>
    </Surface>
  );
}

function Group({ title, step, children }: { title: string; step: number; children: React.ReactNode }) {
  const t = useT();
  const editWord = t("Sửa", "編集", "Edit");
  return (
    <div className="grid gap-1.5 pb-3 hair-b last:border-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{title}</p>
        <ButtonLink size="xs" variant="secondary" icon="edit-02" href={`/worker/onboarding?edit=1&step=${step}`} aria-label={`${editWord} ${title}`}>{editWord}</ButtonLink>
      </div>
      {children}
    </div>
  );
}

/** Không có `v` = chưa có dữ liệu: vẫn hiện dòng đó để người dùng biết còn thiếu. */
function Row({ k, v }: { k: string; v?: string }) {
  const t = useT();
  return <div className="grid grid-cols-[112px_1fr] gap-3"><dt className="text-muted">{k}</dt><dd className={v ? "font-medium whitespace-pre-line" : "text-faint"}>{v || t("Chưa thêm", "未登録", "Not added")}</dd></div>;
}
