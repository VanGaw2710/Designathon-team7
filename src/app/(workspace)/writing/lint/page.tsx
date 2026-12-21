import type { Metadata } from 'next';
import { WritingLint } from '@/components/writing/WritingLint/WritingLint';
import { aiStatus } from '@/writing/ai/engine';
import { fixSetup } from '@/writing/view';

export const metadata: Metadata = { title: 'Sửa chữ · UX Writing' };
export const dynamic = 'force-dynamic';

/** /writing/lint — sửa chữ theo bộ luật: AI viết lại + chỉ lỗi, góp ý → luật (chỉ next dev) · soát nhanh bằng máy (cùng logic uxw_lint, chạy mọi nơi) */
export default async function WritingLintPage() {
  return <WritingLint setup={await fixSetup()} ai={aiStatus()} />;
}
