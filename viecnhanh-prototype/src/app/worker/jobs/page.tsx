"use client";
import { ButtonLink } from "@vn/components/ui";
import { JLPT, prefName, SKILLS, START_OPTIONS, VISAS, type SkillId } from "@vn/lib/data";
import { useViewer } from "@vn/lib/store";
import { cityName, useLang, useT } from "@vn/lib/i18n";

const START_EN: Record<number, string> = {
  0: "Immediately · this week",
  14: "In 2 weeks · after notice",
  30: "In 1 month · 30-day notice",
  60: "2+ months · flexible",
};

/** Dòng tóm tắt hồ sơ dưới lời chào (màn rộng). Trước là cột phải, chỗ đó nay dành cho khung xem trước việc. */
export default function JobsIndex() {
  const t = useT();
  const lang = useLang();
  const { p, guest } = useViewer();
  const home = p.city ? cityName(p.city, lang) : prefName(p.prefecture, lang === "ja");
  const start = START_OPTIONS.find((o) => o.days === p.availableInDays);
  const skillText = (Object.keys(p.skills) as SkillId[])
    .map((s) => {
      const y = p.skills[s] ?? 0;
      if (lang === "ja") return `${SKILLS[s].ja} ${y}年`;
      if (lang === "en") return `${SKILLS[s].en} ${y === 0 ? "<1" : y} yr${y > 1 ? "s" : ""}`;
      return `${SKILLS[s].vi} ${y} năm`;
    })
    .join(lang === "ja" ? "、" : ", ");
  const availText =
    lang === "ja"
      ? `${p.availableInDays === 0 ? "すぐに" : `${p.availableInDays}日後`}`
      : lang === "en"
        ? (START_EN[p.availableInDays] ?? `In ${p.availableInDays} days`)
        : start
          ? start.vi.toLowerCase()
          : `${p.availableInDays} ngày`;

  const bits = [skillText || t("Chưa chọn tay nghề", "スキル未設定", "No skill set"), p.jlpt === 0 ? t("Chưa có tiếng Nhật", "日本語なし", "No Japanese") : t(`Tiếng Nhật ${JLPT[p.jlpt]}`, `日本語${JLPT[p.jlpt]}`, `Japanese ${JLPT[p.jlpt]}`), VISAS[p.visa][lang].split(/ · |・/)[0], p.availableInDays === 0 ? t("Đi làm được ngay", "すぐに開始可", "Can start now") : t(`Đi làm được sau ${availText}`, `${availText}に開始可`, `Start: ${availText}`), t(`Đang ở ${home}`, home, `Living in ${home}`)];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2" data-id="profile-strip">
      {guest ? (
        <>
          <p className="text-muted flex-1 min-w-0">{t("Đăng nhập và trả lời 3 câu để biết việc nào hợp visa, hợp tay nghề.", "ログインして3つの質問に答えると、在留資格とスキルに合う求人がわかります。", "Sign in and answer 3 questions to see which jobs fit your visa and skills.")}</p>
          <ButtonLink variant="outline" href="/worker/login">{t("Đăng nhập", "ログイン", "Sign in")}</ButtonLink>
        </>
      ) : (
        <>
          <p className="text-muted flex-1 min-w-0">{bits.filter(Boolean).join(lang === "ja" ? "・" : ", ")}</p>
          <ButtonLink variant="ghost" icon="edit-02" href="/worker/profile">{t("Sửa hồ sơ", "プロフィールを編集", "Edit profile")}</ButtonLink>
        </>
      )}
      <ButtonLink variant="secondary" icon="stars-01" href="/worker/ask">{t("Hỏi trợ lý AI", "AIに相談", "Ask the AI assistant")}</ButtonLink>
    </div>
  );
}
