import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';

export const metadata = notFoundMetadata('uk');

export default function NotFound() {
  return <NotFoundPage lang="uk" />;
}
