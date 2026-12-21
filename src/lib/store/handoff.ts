/**
 * [BTCK] Đọc modules/handoff/gates.md — kết quả skill handoff-check. Chỉ gọi từ Server Component.
 * Trạng thái cổng KHÔNG lưu: tính từ phát hiện (còn ≥1 phát hiện "chan" đang "mo" → Chặn). Schema: modules/handoff/README.md
 */
import { readFile } from 'node:fs/promises';
import { parseFrontmatter, type FieldValue, type Frontmatter } from './frontmatter.ts';
import { abs, GATES_FILE } from './root.ts';

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const objects = (data: Frontmatter, key: string) => {
  const v = data[key];
  return Array.isArray(v) ? v.filter((x): x is Record<string, FieldValue> => typeof x === 'object') : [];
};

export type GateFinding = {
  id: string;
  gate: string;
  rule: string;
  /** chan = chặn chuyển tay · nhac = cho qua, kèm nhắc */
  level: 'chan' | 'nhac';
  role: string;
  title: string;
  evidence: string;
  action: string;
  /** mo · xong */
  status: 'mo' | 'xong';
  fromMoc: string;
  closedMoc: string;
};

export type Gate = {
  id: string;
  name: string;
  /** Chặn · Qua (có nhắc) · Qua — tính từ findings */
  state: 'chan' | 'nhac' | 'qua';
  findings: GateFinding[];
};

export type GateBoard = { moc: string; mocDate: string; mocChange: string; updated: string; gates: Gate[] };

export async function getGateBoard(): Promise<GateBoard | null> {
  let raw: string;
  try {
    raw = await readFile(abs(GATES_FILE), 'utf8');
  } catch {
    return null; // chưa chạy mốc nào
  }
  const { data } = parseFrontmatter(raw, GATES_FILE);
  const findings: GateFinding[] = objects(data, 'items').map((o) => ({
    id: str(o.id),
    gate: str(o.cong),
    rule: str(o.luat),
    level: str(o.muc) === 'chan' ? 'chan' : 'nhac',
    role: str(o.vai),
    title: str(o.tieu_de),
    evidence: str(o.bang_chung),
    action: str(o.viec),
    status: str(o.trang_thai) === 'xong' ? 'xong' : 'mo',
    fromMoc: str(o.tu_moc),
    closedMoc: str(o.dong_moc),
  }));
  const gates: Gate[] = objects(data, 'cong').map((o) => {
    const id = str(o.id);
    const mine = findings.filter((f) => f.gate === id);
    const open = mine.filter((f) => f.status === 'mo');
    const state = open.some((f) => f.level === 'chan') ? 'chan' : open.length ? 'nhac' : 'qua';
    return { id, name: str(o.ten), state, findings: mine };
  });
  return { moc: str(data.moc), mocDate: str(data.ngay), mocChange: str(data.thay_doi), updated: str(data.cap_nhat), gates };
}
