import type { Metadata } from 'next';
import { NotFoundPage } from '@/components/pages/NotFoundPage';
import { SiteShell } from '@/components/SiteShell';
import { rootMetadata, rootViewport } from '@/lib/rootMetadata';
import { titleSuffixFor } from '@/lib/site';
import './fonts.css';
import './globals.css';

/**
 * 404 для адрес, що не збігаються з жодним маршрутом. У сайту два кореневі
 * layout-и (українська й російська версії), тож Next рендерить цей файл
 * напряму, без layout, — каркас сторінки підключаємо тут самі. Мову з адреси
 * тут не дізнатися, тому сторінка українська, як і версія за замовчуванням.
 */
export const metadata: Metadata = {
  ...rootMetadata('uk'),
  title: `Сторінку не знайдено${titleSuffixFor('uk')}`,
  alternates: undefined,
  robots: { index: false, follow: false },
};

export const viewport = rootViewport;

export default function GlobalNotFound() {
  return (
    <SiteShell lang="uk">
      <NotFoundPage lang="uk" />
    </SiteShell>
  );
}
