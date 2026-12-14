import { notFound } from 'next/navigation';
import { isLangVisible } from '@/lib/i18n';
import { AboutPage, aboutMetadata } from '@/components/pages/AboutPage';

export const metadata = aboutMetadata('ru');

export default function Page() {
  if (!isLangVisible('ru')) notFound();
  return <AboutPage lang="ru" />;
}
