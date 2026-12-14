import { notFound } from 'next/navigation';
import { isLangVisible } from '@/lib/i18n';
import { HomePage, homeMetadata } from '@/components/pages/HomePage';

export const metadata = homeMetadata('ru');

export default function Page() {
  if (!isLangVisible('ru')) notFound();
  return <HomePage lang="ru" />;
}
