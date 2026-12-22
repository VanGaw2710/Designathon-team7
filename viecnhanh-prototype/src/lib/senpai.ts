// Người Việt đang làm ở nhà máy, đón người mới ngày đầu sau khi nhận việc.
import { PEERS, jobById, type Peer, type Profile } from "./data";

/** Best volunteer to welcome the newcomer: attendance-verified, never at the worker's current company, most experienced first. */
export function senpaiFor(p: Profile, jobId: string): Peer | null {
  if (p.currentCompany && jobById(jobId)?.company === p.currentCompany) return null;
  const pool = (PEERS[jobId]?.peers ?? []).filter((x) => x.askable && x.attendanceVerified);
  return [...pool].sort((a, b) => b.years - a.years)[0] ?? null;
}
