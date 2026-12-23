"use client";
import { useMemo } from "react";
import type { Job } from "./data";
import { useLang } from "./i18n";
import { fitOf, inWorkArea, scoreMatch, type Fit, type Match } from "./scoring";
import { isClosed, useApp, useJobs, useViewer } from "./store";

export type Ranked = { j: Job; m: Match; fit: Fit };
const RANK: Record<Fit, number> = { great: 2, possible: 1, not: 0 };

/** Mọi việc, hợp nhất ở trên. Việc sai visa vẫn có mặt nhưng luôn ở mức thấp nhất.
    Tin Tài trợ chỉ lên đầu trong nhóm cùng mức (L2-R13), tỉnh người lao động muốn làm đứng trước. */
export function useRankedJobs(): Ranked[] {
  const jobs = useJobs();
  const { p } = useViewer();
  const weights = useApp((s) => s.config.weights);
  const threshold = useApp((s) => s.config.threshold);
  const posts = useApp((s) => s.posts);
  const lang = useLang(); // câu giải thích trong Match viết theo ngôn ngữ đang chọn, đổi tiếng thì tính lại
  return useMemo(() => {
    const paid = (id: string) => Number(!!posts[id]?.boost?.sponsored && posts[id]?.status === "open");
    return jobs
      .map((j) => { const m = scoreMatch(p, j, weights); return { j, m, fit: fitOf(m, threshold) }; })
      .sort((a, b) => RANK[b.fit] - RANK[a.fit] || Number(inWorkArea(p, b.j)) - Number(inWorkArea(p, a.j)) || paid(b.j.id) - paid(a.j.id) || b.m.total - a.m.total);
  }, [jobs, p, weights, threshold, posts, lang]);
}

/** Việc tương thích cao, đúng tỉnh muốn làm, chưa nộp: danh sách cho "Nộp cả N". */
export function useBulkJobs(): Ranked[] {
  const { p, guest } = useViewer();
  const ranked = useRankedJobs();
  const s = useApp();
  if (guest) return [];
  const busy = new Set(s.apps.filter((a) => a.candidateId === "me" && (!isClosed(a, s) || a.status === "approved")).map((a) => a.jobId));
  return ranked.filter((r) => r.fit === "great" && inWorkArea(p, r.j) && !busy.has(r.j.id));
}
