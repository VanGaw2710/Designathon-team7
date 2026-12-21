import { redirect } from 'next/navigation';
import { IOS_ENTRIES, IOS_LIB } from '@/lib/ios-ds';

/** /design-system/ios → trang đầu thư viện iOS · Device (route riêng, QC 2026-11-29 — xem src/lib/ios-ds.ts) */
export default function IosLibraryPage() {
  redirect(`/design-system/${IOS_LIB}/${IOS_ENTRIES[0].slug}`);
}
