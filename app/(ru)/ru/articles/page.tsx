import { notFound } from 'next/navigation';
import { isLangVisible } from '@/lib/i18n';
import { ArticlesHubPage, articlesHubMetadata } from '@/components/pages/ArticlesHubPage';

export function generateMetadata() {
  return articlesHubMetadata('ru');
}

export default function Page() {
  if (!isLangVisible('ru')) notFound();
  return <ArticlesHubPage lang="ru" />;
}
