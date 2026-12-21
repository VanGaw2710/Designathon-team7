import { redirect } from 'next/navigation';
import { defaultLibrary, getLibraries } from '@/lib/store/libraries';

/** /design-system → thư viện mặc định (modules/design-system/libraries.json, D9) */
export default async function DesignSystemPage() {
  redirect(`/design-system/${defaultLibrary(await getLibraries()).id}`);
}
