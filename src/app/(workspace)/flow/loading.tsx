import { FlowLoading } from '@zen/snowflake/workspace/flow-loading/FlowLoading';

/** Đổi LUỒNG (/flow/A → /flow/B…) — layout [flow] (cột Thông tin luồng) dựng lại nên vẽ cả khung cột phải */
export default function Loading() {
  return <FlowLoading withInfo />;
}
