"use client";
// Hai mục cuối trang chủ: Tin tức và giới thiệu HitoGo (QC 2026-12-24). Bài viết, số liệu và cột mốc là MINH HOẠ cho bản demo.
import { useState } from "react";
import { Button, Dialog, Surface } from "@vn/components/ui";
import { useLang, useT } from "@vn/lib/i18n";
import { SHOWCASE } from "@vn/lib/showcase";

type Text = { vi: string; ja: string; en: string };
type Post = { id: string; date: string; tag: Text; title: Text; body: Text[] };

const NEWS: Post[] = [
  {
    id: "interview", date: "2026-12-22",
    tag: { vi: "Phỏng vấn", ja: "面接", en: "Interview" },
    title: { vi: "5 thứ cần chuẩn bị trước buổi phỏng vấn ở nhà máy", ja: "工場面接の前に準備する5つのこと", en: "5 things to prepare before a plant interview" },
    body: [
      { vi: "Mang thẻ cư trú bản gốc và bản chụp các chứng chỉ tay nghề.", ja: "在留カードの原本と資格証のコピーを持参しましょう。", en: "Bring your original residence card and copies of your certificates." },
      { vi: "Tập giới thiệu bản thân bằng tiếng Nhật trong 1 phút: tên, tay nghề, số năm làm.", ja: "名前、スキル、経験年数を1分の日本語で話せるようにしましょう。", en: "Practise a 1-minute introduction in Japanese: name, skill, years of experience." },
      { vi: "Xem trước đường tới nhà máy và đến sớm 10 phút.", ja: "行き方を事前に確認し、10分前に到着しましょう。", en: "Check the route and arrive 10 minutes early." },
      { vi: "Ghi sẵn câu hỏi về ca làm, tăng ca và ký túc xá. Mang giày kín mũi nếu có tham quan xưởng.", ja: "シフト、残業、寮についての質問をメモし、見学がある場合はつま先の閉じた靴を履きましょう。", en: "Note questions on shifts, overtime and the dorm. Wear closed shoes for a plant tour." },
    ],
  },
  {
    id: "payslip", date: "2026-12-18",
    tag: { vi: "Tiền lương", ja: "給与", en: "Pay" },
    title: { vi: "Cách đọc bảng lương Nhật: tiền bị trừ vào đâu", ja: "給与明細の見方：何が引かれているのか", en: "Reading a Japanese payslip: where the money goes" },
    body: [
      { vi: "Bảng lương thường có 3 phần: ngày công, khoản được nhận và khoản bị trừ.", ja: "給与明細は、勤怠、支給、控除の3つに分かれています。", en: "A payslip usually has 3 parts: attendance, earnings and deductions." },
      { vi: "Khoản bị trừ thường gồm bảo hiểm y tế, hưu trí, bảo hiểm thất nghiệp, thuế và tiền ký túc xá nếu có.", ja: "控除には健康保険、厚生年金、雇用保険、税金、寮費などが含まれます。", en: "Deductions usually cover health insurance, pension, employment insurance, tax and any dorm fee." },
      { vi: "Trong từng việc trên HitoGo, mục lương ghi rõ từng dòng cộng và trừ để bạn so sánh.", ja: "HitoGoの各求人では、支給と控除の内訳を確認できます。", en: "Every job on HitoGo lists each addition and deduction so you can compare." },
    ],
  },
  {
    id: "dorm", date: "2026-12-12",
    tag: { vi: "Chỗ ở", ja: "住まい", en: "Housing" },
    title: { vi: "Ký túc xá nhà máy: 4 câu nên hỏi trước khi nhận việc", ja: "会社の寮：入社前に聞きたい4つの質問", en: "Company dorms: 4 questions to ask before you accept" },
    body: [
      { vi: "Phòng ở 1 người hay ở ghép? Bếp và nhà tắm dùng chung không?", ja: "個室ですか、相部屋ですか。キッチンや浴室は共用ですか。", en: "Is it a single or shared room? Are the kitchen and bath shared?" },
      { vi: "Tiền phòng đã gồm điện, nước, mạng chưa?", ja: "寮費に光熱費とインターネット代は含まれますか。", en: "Does the fee include utilities and internet?" },
      { vi: "Từ phòng tới nhà máy đi bằng gì, mất bao lâu?", ja: "寮から工場までの交通手段と所要時間は。", en: "How do you get to the plant and how long does it take?" },
      { vi: "Nghỉ việc thì phải trả phòng trong mấy ngày?", ja: "退職後、何日以内に退去する必要がありますか。", en: "If you leave the job, how many days do you have to move out?" },
    ],
  },
];

const fmt = (iso: string, lang: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(lang === "ja" ? "ja-JP" : lang === "en" ? "en-GB" : "vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
const small = (src?: string) => src?.replace(/-\d+\.webp$/, "-960.webp");

export function HomeNews() {
  const t = useT();
  const lang = useLang();
  const [id, setId] = useState<string>();
  const post = NEWS.find((n) => n.id === id);
  return (
    <section className="grid gap-2 lg:gap-3" aria-labelledby="home-news" data-id="home-news">
      <h2 id="home-news" className="t-section">{t("Tin tức", "お役立ち情報", "News")}</h2>
      {/* QC 2026-12-24 (đợt 2): điện thoại cuộn ngang, thẻ nhỏ lại */}
      <ul className="max-md:-mx-3 max-md:px-3 max-md:scroll-px-3 flex md:grid md:grid-cols-3 gap-2 lg:gap-3 max-md:overflow-x-auto max-md:snap-x no-scrollbar">
        {NEWS.map((n) => (
          <li key={n.id} className="max-md:w-[220px] max-md:shrink-0 max-md:snap-start">
            <button type="button" className="card-flat pressable grid h-full w-full content-start overflow-hidden text-left" onClick={() => setId(n.id)} data-id={`news-${n.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="block overflow-hidden"><img src={small(SHOWCASE.news[n.id])} alt="" loading="lazy" className="aspect-[2/1] w-full bg-subtle object-cover" /></span>
              <span className="grid gap-1 p-2.5 md:p-3">
                <span className="t-sm text-muted">{n.tag[lang]}, <time dateTime={n.date} className="tnum">{fmt(n.date, lang)}</time></span>
                <span className="t-label md:t-h4">{n.title[lang]}</span>
                <span className="t-sm text-muted line-clamp-2 max-md:hidden">{n.body[0][lang]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={!!post} onClose={() => setId(undefined)} title={post?.title[lang]} footer={<Button variant="secondary" size="lg" block onClick={() => setId(undefined)}>{t("Đóng", "閉じる", "Close")}</Button>}>
        {post && (
          <div className="grid gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={small(SHOWCASE.news[post.id])} alt="" className="aspect-[2/1] w-full rounded-xl object-cover" />
            <p className="t-sm text-muted">{post.tag[lang]}, {fmt(post.date, lang)}</p>
            {post.body.map((x) => <p key={x.vi}>{x[lang]}</p>)}
          </div>
        )}
      </Dialog>
    </section>
  );
}

export function HomeAbout() {
  const t = useT();
  const stats = [
    ["12.400", t("người lao động đã nhận việc", "人が就職", "workers hired")],
    ["380", t("nhà máy đang tuyển", "社の工場が採用中", "plants hiring")],
    [t("24 giờ", "24時間", "24 hours"), t("là hạn nhà máy phải trả lời", "以内に工場が返信", "for a plant to reply")],
    [t("0 yên", "0円", "¥0"), t("phí người lao động phải trả", "求職者の負担", "paid by workers")],
  ];
  const steps = [
    ["2022", t("Mở văn phòng đầu tiên ở Nagoya, 6 nhân viên", "名古屋に最初の拠点を開設、社員6名", "First office opens in Nagoya with 6 people")],
    ["2023", t("50 nhà máy ở Aichi đăng tin", "愛知県の工場50社が掲載", "50 Aichi plants post jobs")],
    ["2025", t("Người thứ 10.000 nhận việc", "就職者が10,000人に到達", "The 10,000th worker is hired")],
    ["2026", t("AI so hồ sơ với từng việc, mở thêm Gifu, Mie, Shizuoka, Gunma", "AIマッチングを開始、岐阜・三重・静岡・群馬へ拡大", "AI matching starts, plus Gifu, Mie, Shizuoka and Gunma")],
  ];
  return (
    <Surface as="section" className="overflow-hidden" aria-labelledby="home-about" data-id="home-about">
      <div className="grid lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SHOWCASE.brand.about} alt={t("Tranh minh hoạ: cây cầu nối quê nhà Việt Nam với nhà máy ở Nhật", "ベトナムの町と日本の工場をつなぐ橋のイラスト", "Illustration: a bridge between a Vietnamese town and Japanese plants")} loading="lazy" className="aspect-[3/2] size-full bg-subtle object-cover" />
        <div className="grid content-center gap-4 p-4 lg:p-6">
          <div className="grid gap-1.5">
            <h2 id="home-about" className="t-section">{t("HitoGo, cầu nối tới nhà máy Nhật", "HitoGo、日本の工場への架け橋", "HitoGo, your bridge to Japanese plants")}</h2>
            <p className="text-muted">{t("HitoGo giúp người Việt ở Nhật tìm việc nhà máy đúng visa, đúng tay nghề và biết trước lương về tay.", "HitoGoは、在留資格とスキルに合い、手取り額が事前にわかる工場の仕事探しを支援します。", "HitoGo helps Vietnamese workers in Japan find plant jobs that fit their visa and skills, with take-home pay shown up front.")}</p>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {stats.map(([n, x]) => <div key={x} className="flex flex-col-reverse justify-end rounded-xl bg-subtle p-3"><dt className="t-sm text-muted">{x}</dt><dd className="t-section text-brand tnum">{n}</dd></div>)}
          </dl>
          <ol className="grid gap-2">
            {steps.map(([y, x]) => <li key={y} className="grid grid-cols-[48px_minmax(0,1fr)] gap-2"><b className="text-brand tnum">{y}</b><span>{x}</span></li>)}
          </ol>
          <p className="t-sm text-faint">{t("Số liệu và cột mốc minh hoạ cho bản demo.", "数値と沿革はデモ用のサンプルです。", "Figures and milestones are samples for this demo.")}</p>
        </div>
      </div>
    </Surface>
  );
}
