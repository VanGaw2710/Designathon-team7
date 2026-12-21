'use client';

import { Link } from '@zen/foundation/link/Link';
import { IconFilterLinesLine } from '@zen/foundation/icon/icons';

export function Demo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-id="link-demo">
      <p className="text-zen-body_md zen-object-secondary">
        Bộ lọc mới đã chốt trong <Link href="#prd">PRD v3</Link>, thiết kế xem ở <Link href="https://www.figma.com">Figma</Link>.
      </p>
      <Link variant="standalone" href="#all" icon={IconFilterLinesLine} dataId="link-demo-all">
        Xem tất cả bộ lọc
      </Link>
    </div>
  );
}

export function Variants() {
  return (
    <div className="grid w-full max-w-2xl gap-x-8 gap-y-4 sm:grid-cols-2" data-id="link-variants">
      {(['accent', 'neutral'] as const).map((tone) => (
        <div key={tone} className="flex flex-col gap-3">
          <span className="text-zen-body_sm zen-object-tertiary">tone={tone}</span>
          <p className="text-zen-body_md zen-object-secondary">
            Câu có <Link tone={tone} href="#a">link inline</Link> ở giữa.
          </p>
          <Link tone={tone} variant="standalone" href="#b">Standalone md</Link>
          <Link tone={tone} variant="standalone" size="sm" href="#c">Standalone sm</Link>
          <Link tone={tone} variant="standalone" href="https://example.com">Ra ngoài site</Link>
          <Link tone={tone} variant="standalone" href="#d" disabled>Disabled</Link>
        </div>
      ))}
      <p className="text-zen-body_md zen-object-secondary sm:col-span-2">
        <Link href="#visited" showVisited>showVisited</Link> — đổi màu sau khi đã mở (danh sách tài liệu).
      </p>
    </div>
  );
}
