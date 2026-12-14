import { notFound } from 'next/navigation';
import { isLangVisible } from '@/lib/i18n';
import { TestsHubPage, testsHubMetadata } from '@/components/pages/TestsHubPage';

export const metadata = testsHubMetadata('ru');

export default function Page() {
  if (!isLangVisible('ru')) notFound();
  return <TestsHubPage lang="ru" />;
}
