'use client';

/**
 * DỰNG — dropdown chọn thư viện ở góc phải đầu side panel tab Design System (D9).
 * Bọc PopoverMenu + Button của ZEN. Thư viện placeholder vẫn chọn được (trang báo "chưa có nội dung").
 * QC 2026-11-29 (user: đổi DS bị giật): đi thẳng trang đích `hrefs` (design-system/entry.ts) — trước push trang gốc rồi redirect
 *   (thêm 1 lượt server, ở dev chạy 2 lần) — + prefetch sẵn trang đích các thư viện khác.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@zen/foundation/button/Button';
import { IconCheckLine, IconChevronDownLine } from '@zen/foundation/icon/icons';
import { PopoverMenu } from '@zen/foundation/popover-menu/PopoverMenu';
import type { Library } from '@/lib/store/libraries';

export type LibrarySwitchProps = { libraries: Library[]; active: string; /** id thư viện → trang đích (libraryEntryHrefs) */ hrefs?: Record<string, string>; dataId?: string };

export function LibrarySwitch({ libraries, active, hrefs, dataId = 'library-switch' }: LibrarySwitchProps) {
  const router = useRouter();
  const href = (id: string) => hrefs?.[id] ?? `/design-system/${id}`;
  useEffect(() => {
    libraries.forEach((l) => l.id !== active && router.prefetch(href(l.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 1 lần mỗi thư viện đang mở
  }, [active]);
  const current = libraries.find((l) => l.id === active) ?? libraries[0];
  return (
    <PopoverMenu
      dataId={dataId}
      label="Chọn thư viện"
      align="end"
      trigger={
        <Button dataId={`${dataId}-trigger`} size="sm" level="tertiary" trailingIcon={IconChevronDownLine}>
          {current.label}
        </Button>
      }
      groups={[
        libraries.map((l) => ({
          id: l.id,
          label: l.label,
          description: l.placeholder ? 'Chưa có nội dung' : undefined,
          icon: l.id === active ? IconCheckLine : undefined,
          onSelect: () => l.id !== active && router.push(href(l.id)),
        })),
      ]}
    />
  );
}
