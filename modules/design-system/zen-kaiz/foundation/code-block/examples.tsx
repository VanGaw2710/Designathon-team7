'use client';

import { Code, CodeBlock } from '@zen/foundation/code-block/CodeBlock';

const TSX = `import { Drawer } from '@zen/foundation/drawer/Drawer';

export function Inspector({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Drawer open={open} onClose={onClose} side="right" title="Thuộc tính">
      <p>Chọn 1 layer để xem thuộc tính.</p>
    </Drawer>
  );
}`;

const BASH = `npm run dev            # http://localhost:4190
node modules/design-system/scripts/gen-ds-registry.mjs
node modules/design-system/scripts/ds-tiers-check.mjs`;

const LONG = `node scripts/qc-verify.ts http://localhost:4190/design-system/zen-kaiz/code-block --id code-block-demo --width 1280 --out /tmp/qc-verify-code-block.webp`;

/** Khối mã trong trang docs: tên file + ngôn ngữ + copy */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="code-block-demo-wrap">
      <CodeBlock code={TSX} title="Inspector.tsx" language="tsx" dataId="code-block-demo" />
    </div>
  );
}

export function Variants() {
  return (
    <div className="grid w-[36rem] max-w-full gap-4" data-id="code-block-variants">
      <CodeBlock code={BASH} language="bash" lineNumbers dataId="code-block-lines" />
      <CodeBlock code={LONG} dataId="code-block-scroll" />
      <CodeBlock code={LONG} wrap dataId="code-block-wrap" />
      <CodeBlock code={TSX} language="tsx" maxLines={5} dataId="code-block-max" />
    </div>
  );
}

export function Inline() {
  return (
    <p className="w-[36rem] max-w-full text-zen-body_md zen-object-secondary" data-id="code-inline">
      Truyền <Code>persistKey</Code> để giữ vị trí cuộn, rồi chạy <Code>node modules/design-system/scripts/gen-ds-registry.mjs</Code> sau khi sửa <Code>doc.md</Code>.
    </p>
  );
}
