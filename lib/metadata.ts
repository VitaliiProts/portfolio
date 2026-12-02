import type { Metadata } from 'next';
import { site } from './site';

/**
 * Горизонтальна картинка для прев'ю в Telegram, Facebook, X, LinkedIn і
 * месенджерах. Вертикальний портрет (`site.ogImage`) лишається для JSON-LD і
 * сторінки «Про мене», а в прев'ю його обрізало посередині обличчя.
 */
export const shareImage = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: `${site.shortName} — психолог, фахівець з розладів харчової поведінки`,
} as const;

type PageMetadataInput = {
  /** Шлях від кореня: `/anorexia`, `/tests/anxiety`. */
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article' | 'profile';
  /** Для статей: дати потрапляють в `article:published_time` / `modified_time`. */
  publishedTime?: string;
  modifiedTime?: string;
};

/**
 * Метадані внутрішньої сторінки. Next.js не зливає вкладені `openGraph` і
 * `twitter` з батьківськими з layout, а заміщає їх цілком — без цього хелпера
 * сторінки губили `og:image`, `og:site_name`, `og:locale`, а `twitter:title`
 * лишався від головної.
 *
 * `robots` сюди навмисно не додаємо: передане значення затерло б noindex,
 * який layout ставить на прев'ю-деплоях.
 */
export function pageMetadata({
  path,
  title,
  description,
  type = 'website',
  publishedTime,
  modifiedTime,
}: PageMetadataInput): Metadata {
  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          type: 'article',
          url: path,
          title,
          description,
          siteName: site.name,
          locale: site.locale,
          images: [shareImage],
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          authors: [`${site.url}/about`],
        }
      : {
          type,
          url: path,
          title,
          description,
          siteName: site.name,
          locale: site.locale,
          images: [shareImage],
        };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [shareImage.url],
    },
  };
}
