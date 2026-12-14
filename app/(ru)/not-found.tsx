import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';

export const metadata = notFoundMetadata('ru');

export default function NotFound() {
  return <NotFoundPage lang="ru" />;
}
