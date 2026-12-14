import type { Metadata } from 'next';
import { defaultLang, type Lang, langs, localeInfo, localePath } from './i18n';
import { site, siteText } from './site';

/**
 * Горизонтальна картинка для прев'ю в Telegram, Facebook, X, LinkedIn і
 * месенджерах. Вертикальний портрет (`site.ogImage`) лишається для JSON-LD і
 * сторінки «Про мене», а в прев'ю його обрізало посередині обличчя.
 */
const shareImageAlt: Record<Lang, string> = {
  uk: `${siteText.uk.shortName} — психолог, фахівець з розладів харчової поведінки`,
  ru: `${siteText.ru.shortName} — психолог, специалист по расстройствам пищевого поведения`,
};

export function shareImageFor(lang: Lang) {
  return { url: '/og-image.jpg', width: 1200, height: 630, alt: shareImageAlt[lang] } as const;
}

export const shareImage = shareImageFor(defaultLang);

/**
 * hreflang для сторінки: адреса кожної мовної версії, де ця сторінка існує, і
 * x-default на українську. Google вимагає взаємних посилань — тому той самий
 * набір віддають обидві версії, а мову без пари не згадуємо зовсім.
 */
export function languageAlternates(
  path: string,
  available: readonly Lang[],
): Record<string, string> | undefined {
  if (available.length < 2) return undefined;

  const entries = langs
    .filter((lang) => available.includes(lang))
    .map((lang) => [localeInfo[lang].htmlLang, localePath(lang, path)] as const);

  return Object.fromEntries([
    ...entries,
    ['x-default', localePath(defaultLang, path)],
  ]);
}

type PageMetadataInput = {
  /** Нейтральний шлях від кореня: `/anorexia`, `/tests/anxiety`. Мову додає хелпер. */
  path: string;
  lang?: Lang;
  /** Мови, у яких ця сторінка існує, — для hreflang. */
  available?: readonly Lang[];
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
  lang = defaultLang,
  available = [lang],
  title,
  description,
  type = 'website',
  publishedTime,
  modifiedTime,
}: PageMetadataInput): Metadata {
  const url = localePath(lang, path);
  const image = shareImageFor(lang);
  const common = {
    url,
    title,
    description,
    siteName: siteText[lang].name,
    locale: localeInfo[lang].ogLocale,
    images: [image],
  };

  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          ...common,
          type: 'article',
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          authors: [`${site.url}${localePath(lang, '/about')}`],
        }
      : { ...common, type };

  const languages = languageAlternates(path, available);

  return {
    title,
    description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  };
}
