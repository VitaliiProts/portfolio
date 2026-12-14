import { ArticlesHubPage, articlesHubMetadata } from '@/components/pages/ArticlesHubPage';

export function generateMetadata() {
  return articlesHubMetadata('uk');
}

export default function Page() {
  return <ArticlesHubPage lang="uk" />;
}
