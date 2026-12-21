'use client';

import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Stack } from '@zen/recipes/structure/stack/Stack';

const Box = ({ children }: { children: string }) => (
  <div className="rounded-zen-sm zen-bg-neutral_subtle px-3 py-2 text-zen-body_sm zen-object-secondary">{children}</div>
);

/** Thẻ thông tin: dọc gap md, hàng nút ngang đẩy sang phải */
export function Demo() {
  return (
    <div className="w-80 rounded-zen-md border zen-border-neutral_pale p-4" data-id="stack-demo">
      <Stack gap="md">
        <Stack gap="xs">
          <span className="text-zen-body_lg font-zen-semibold zen-object-primary">Luồng Thanh toán</span>
          <span className="text-zen-body_sm zen-object-tertiary">8 màn · cập nhật hôm qua</span>
        </Stack>
        <Stack direction="horizontal" gap="xs" wrap>
          <Badge>Đang dựng</Badge>
          <Badge tone="accent">v1.2</Badge>
        </Stack>
        <Stack direction="horizontal" gap="sm" justify="end">
          <Button size="sm" level="tertiary">Xem</Button>
          <Button size="sm">Mở flow</Button>
        </Stack>
      </Stack>
    </div>
  );
}

/** Thang gap: none · xs · sm · md · lg · xl */
export function Gaps() {
  return (
    <Stack gap="md" dataId="stack-gaps">
      {(['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const).map((g) => (
        <Stack key={g} direction="horizontal" gap="md">
          <code className="w-12 font-mono text-zen-body_sm zen-object-tertiary">{g}</code>
          <Stack direction="horizontal" gap={g}>
            <Box>A</Box>
            <Box>B</Box>
            <Box>C</Box>
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}

/** Wrap khi tràn · divider giữa các con · align */
export function Options() {
  return (
    <Stack gap="lg" dataId="stack-options">
      <div className="w-64">
        <Stack direction="horizontal" gap="xs" wrap>
          {['PRD', 'BRD', 'SAS', 'Biên bản', 'Note', 'Research', 'Mobbin'].map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </Stack>
      </div>
      <Stack direction="horizontal" gap="sm" divider>
        <Box>Tổng quan</Box>
        <Box>Flow viewer</Box>
        <Box>Design System</Box>
      </Stack>
      <div className="w-64">
        <Stack gap="sm" divider>
          <Box>Hàng 1</Box>
          <Box>Hàng 2</Box>
          <Box>Hàng 3</Box>
        </Stack>
      </div>
    </Stack>
  );
}
