import type { Metadata, Viewport } from 'next';
import { type Lang, localeInfo, localePath } from './i18n';
import { staticPageLangs } from './i18n/routes';
import { languageAlternates, shareImageFor } from './metadata';
import { site, siteText, titleSuffixFor } from './site';

type RootTexts = {
  title: string;
  description: string;
  keywords: readonly string[];
  ogTitle: string;
  ogDescription: string;
  twitterDescription: string;
};

const texts: Record<Lang, RootTexts> = {
  uk: {
    title: 'Психолог з РХП — анорексія, булімія, тривога',
    description:
      'Психолог з РХП. Терапія анорексії, булімії, переїдання, тривоги та панічних атак. Онлайн і в Києві. Конфіденційно. Відповідь у Telegram.',
    keywords: [
      'психолог РХП',
      'психолог Київ',
      'розлади харчової поведінки',
      'анорексія терапія',
      'булімія психолог',
      'компульсивне переїдання',
      'панічні атаки',
      'тривога психолог',
      'психотерапія онлайн',
    ],
    ogTitle: `Психолог з РХП — ${siteText.uk.shortName}`,
    ogDescription:
      'Терапія РХП, тривоги та панічних атак. Онлайн і Київ. Конфіденційно. Запис у Telegram.',
    twitterDescription: 'Терапія РХП, тривоги та панічних атак. Онлайн і Київ. Запис у Telegram.',
  },
  ru: {
    title: 'Психолог по РПП — анорексия, булимия, тревога',
    description:
      'Психолог по РПП. Терапия анорексии, булимии, переедания, тревоги и панических атак. Онлайн и в Киеве. Конфиденциально. Ответ в Telegram.',
    keywords: [
      'психолог РПП',
      'психолог Киев',
      'расстройства пищевого поведения',
      'анорексия терапия',
      'булимия психолог',
      'компульсивное переедание',
      'панические атаки',
      'тревога психолог',
      'психотерапия онлайн',
    ],
    ogTitle: `Психолог по РПП — ${siteText.ru.shortName}`,
    ogDescription:
      'Терапия РПП, тревоги и панических атак. Онлайн и Киев. Конфиденциально. Запись в Telegram.',
    twitterDescription: 'Терапия РПП, тревоги и панических атак. Онлайн и Киев. Запись в Telegram.',
  },
};

/** Заголовок головної без суфікса — для `<title>` і JSON-LD WebPage. */
export function homeTitle(lang: Lang): string {
  return texts[lang].title;
}

/**
 * Метадані кореневого layout мовної версії. Головна бере звідси ж title і
 * description; внутрішні сторінки перекривають їх через pageMetadata().
 */
export function rootMetadata(lang: Lang): Metadata {
  const text = texts[lang];
  const shortName = siteText[lang].shortName;
  const image = shareImageFor(lang);
  const home = localePath(lang, '/');
  const languages = languageAlternates('/', staticPageLangs());

  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${text.title}${titleSuffixFor(lang)}`,
      template: `%s${titleSuffixFor(lang)}`,
    },
    description: text.description,
    keywords: [...text.keywords, shortName],
    authors: [{ name: shortName, url: `${site.url}${home === '/' ? '' : home}` }],
    creator: shortName,
    publisher: shortName,
    alternates: { canonical: home, ...(languages ? { languages } : {}) },
    robots: {
      index: site.isIndexable,
      follow: site.isIndexable,
      googleBot: {
        index: site.isIndexable,
        follow: site.isIndexable,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: localeInfo[lang].ogLocale,
      url: `${site.url}${home === '/' ? '' : home}`,
      siteName: siteText[lang].name,
      title: text.ogTitle,
      description: text.ogDescription,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: text.ogTitle,
      description: text.twitterDescription,
      images: [image.url],
    },
    // Іконки не оголошуємо тут навмисно: їх підхоплюють файлові конвенції
    // (app/icon.svg, app/apple-icon.png, app/favicon.ico). Явний `icons`
    // перекрив би їх цілком.
    category: 'health',
  };
}

export const rootViewport: Viewport = {
  themeColor: site.themeColor,
  width: 'device-width',
  initialScale: 1,
};
