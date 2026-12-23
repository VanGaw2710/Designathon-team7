"use client";
import { useParams } from "next/navigation";
import { ButtonLink, EmptyState, IconButtonLink, Surface } from "@vn/components/ui";
import { CandidatePanel } from "@vn/components/hr/CandidatePanel";
import { useCandidates } from "@vn/components/hr/CandidateTable";
import { useApp } from "@vn/lib/store";

export default function Candidate() {
  const { id } = useParams<{ id: string }>();
  const lang = useApp((s) => s.config.hrLang);
  const jobId = useApp((s) => s.apps.find((a) => a.id === id)?.jobId);
  const { rows } = useCandidates(jobId ? [jobId] : []);
  const r = rows.find((x) => x.a.id === id);
  const back = lang === "ja" ? "候補者一覧" : "Danh sách ứng viên";
  if (!r) return <EmptyState titleAs="h1" icon="users" title={lang === "ja" ? "候補者が見つかりません" : "Không tìm thấy ứng viên"} action={<ButtonLink variant="secondary" href="/hr">{back}</ButtonLink>} />;
  return (
    <div className="max-w-[760px] mx-auto grid gap-3">
      <IconButtonLink variant="secondary" icon="arrow-left" label={back} href="/hr" />
      <Surface className="overflow-hidden"><CandidatePanel r={r} titleAs="h1" /></Surface>
    </div>
  );
}
