import { FlowLoading } from '@zen/snowflake/workspace/flow-loading/FlowLoading';

/** Đổi màn TRONG luồng (Tổng quan ↔ màn, màn ↔ màn) — cột Thông tin luồng giữ nguyên, chỉ thay vùng canvas */
export default function Loading() {
  return <FlowLoading />;
}
