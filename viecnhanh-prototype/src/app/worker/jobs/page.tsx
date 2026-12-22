"use client";
import Link from "next/link";
import { IconButtonLink, ButtonLink, Icon, Surface } from "@vn/components/ui";
import { CITIES, JLPT, SKILLS, START_OPTIONS, VISAS, type SkillId } from "@vn/lib/data";
import { useViewer } from "@vn/lib/store";
import { cityName, useLang, useT } from "@vn/lib/i18n";

const START_EN: Record<number, string> = {
  0: "Immediately · this week",
  14: "In 2 weeks · after notice",
  30: "In 1 month · 30-day notice",
  60: "2+ months · flexible",
};

/** Desktop right rail on the jobs home: AI summary and the assistant. QC 2026-12-22: bỏ khối "Có người Việt đang làm". */
export default function JobsIndex() {
  const t = useT();
  const lang = useLang();
  const { p, guest } = useViewer();
  const start = START_OPTIONS.find((o) => o.days === p.availableInDays);
  const skillText = (Object.keys(p.skills) as SkillId[])
    .map((s) => {
      const y = p.skills[s] ?? 0;
      if (lang === "ja") return `${SKILLS[s].ja} · ${y}年`;
      if (lang === "en") return `${SKILLS[s].en} · ${y === 0 ? "<1" : y} yr${y > 1 ? "s" : ""}`;
      return `${SKILLS[s].vi} · ${y} năm`;
    })
    .join(lang === "ja" ? "、" : ", ");
  const availText =
    lang === "ja"
      ? `${p.availableInDays === 0 ? "すぐに" : `${p.availableInDays}日後`}`
      : lang === "en"
        ? (START_EN[p.availableInDays] ?? `In ${p.availableInDays} days`)
        : start
          ? `${start.vi} · ${start.sub}`
          : `${p.availableInDays} ngày`;

  return (
    <div className="grid gap-4 lg:sticky lg:top-6">
      {guest ? (
        <Surface as="section" pad="md">
          <p className="t-eyebrow mb-3 flex items-center gap-2"><Icon name="stars-01" solid size={16} />{t("AI tóm tắt về bạn", "AIによるあなたの要約")}</p>
          <h2 className="t-sub">{t("Chưa đăng nhập", "未ログイン")}</h2>
          <p className="t-sm text-muted mt-1">{t("Đăng nhập bằng Zalo, trả lời 3 câu để AI chấm mức phù hợp cho từng việc.", "Zaloでログインし3つの質問に答えると、AIが各求人の適合度を評価します。")}</p>
          <ButtonLink size="sm" block className="mt-4" href="/worker">{t("Đăng nhập", "ログイン")}</ButtonLink>
        </Surface>
      ) : (
      <Surface as="section" pad="md">
        <p className="t-eyebrow mb-3 flex items-center gap-2"><Icon name="stars-01" solid size={16} />{t("AI tóm tắt về bạn", "AIによるあなたの要約")}</p>
        <div className="flex items-center justify-between gap-2">
          <h2 className="t-sub min-w-0 truncate">{p.name}</h2>
          <IconButtonLink size="sm" icon="edit-02" label={t("Sửa hồ sơ", "プロフィールを編集")} title={t("Sửa hồ sơ", "プロフィールを編集")} className="shrink-0 -mr-2 text-muted hover:text-fg" href="/worker/profile" />
        </div>
        <p className="t-sm text-muted">{t(`Đang ở ${CITIES[p.city].vi}`, `現住所：${cityName(p.city, "ja")}`, `Living in ${CITIES[p.city].vi}`)}</p>
        <dl className="mt-4 grid gap-2.5 t-sm">
          <Row k={t("Tay nghề", "スキル")} v={skillText || t("Chưa chọn", "未設定", "None selected")} />
          <Row k={t("Tiếng Nhật", "日本語")} v={p.jlpt === 0 ? t("Chưa có", "なし", "None") : JLPT[p.jlpt]} />
          <Row k={t("Visa", "在留資格")} v={VISAS[p.visa][lang]} />
          <Row k={t("Sẵn sàng", "開始可能")} v={availText} />
        </dl>
      </Surface>
      )}

      <Surface as={Link} variant="outline" pad="md" href="/worker/ask" className="pressable block bg-brand-soft">
        <p className="font-semibold flex items-center gap-2"><Icon name="stars-01" solid size={18} />{t("Trợ lý AI của bạn", "あなたのAIアシスタント")}</p>
        <p className="t-sm text-muted mt-1">{t("Hỏi về lương, ký túc xá hay ngày bắt đầu, bằng tiếng Việt.", "給与・寮・開始日についてベトナム語で質問できます。")}</p>
        <span className="mt-3 block rounded-full bg-surface border border-hair px-4 py-2.5 t-sm font-medium">{t("“Việc nào lương thực nhận trên ¥200k?”", "「手取り¥20万以上の求人は？」")}</span>
      </Surface>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="grid grid-cols-[88px_1fr] gap-3"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>;
}
