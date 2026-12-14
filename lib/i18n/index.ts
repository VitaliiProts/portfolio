/**
 * Мовні версії сайту. Українська — основна: живе в корені й не має префікса,
 * тож усі вже проіндексовані адреси лишаються незмінними. Російська — копія
 * структури під `/ru` з тими самими slug: `/anorexia` ↔ `/ru/anorexia`.
 *
 * Закон про мову вимагає, щоб для користувачів в Україні за замовчуванням
 * відкривалася українська версія. Тому жодних редиректів за мовою браузера:
 * людина (і Googlebot) потрапляє туди, куди веде посилання, а мову перемикає
 * сама — перемикачем у шапці.
 */

export const langs = ['uk', 'ru'] as const;

export type Lang = (typeof langs)[number];

export const defaultLang: Lang = 'uk';

export type LocaleInfo = {
  /** Атрибут `<html lang>` і значення hreflang. */
  htmlLang: string;
  /** `og:locale`. */
  ogLocale: string;
  /** Локаль для Intl: дати, числа. */
  intl: string;
  /** Підпис у перемикачі мов. */
  short: string;
  /** Повна назва мови її ж мовою — для aria-label перемикача. */
  name: string;
};

export const localeInfo: Record<Lang, LocaleInfo> = {
  uk: { htmlLang: 'uk', ogLocale: 'uk_UA', intl: 'uk-UA', short: 'UA', name: 'Українська' },
  ru: { htmlLang: 'ru', ogLocale: 'ru_UA', intl: 'ru-RU', short: 'RU', name: 'Русский' },
};

export const langPrefix: Record<Lang, string> = { uk: '', ru: '/ru' };

/**
 * Мовна версія як ціле — головна, «Про мене», хаби й тести. Поки прапорець
 * вимкнений, на проді `/ru` віддає 404, не потрапляє в sitemap, hreflang і
 * перемикач. Локально й на превʼю версію видно, щоб її можна було вичитати.
 * Окремі теми й статті мають ще й власний прапорець `published`.
 */
export const langPublished: Record<Lang, boolean> = { uk: true, ru: true };

export function isLangVisible(lang: Lang): boolean {
  return langPublished[lang] || process.env.VERCEL_ENV !== 'production';
}

export function isLang(value: string): value is Lang {
  return (langs as readonly string[]).includes(value);
}

/**
 * Адреса в мовній версії. Дані зберігають нейтральні шляхи (`/about`,
 * `/#pricing`, `/tests/anxiety`), а мова додається при рендері.
 */
export function localePath(lang: Lang, path: string): string {
  const prefix = langPrefix[lang];
  if (!prefix || !path.startsWith('/')) return path;
  if (path === '/') return prefix;
  if (path.startsWith('/#')) return `${prefix}${path.slice(1)}`;
  return `${prefix}${path}`;
}

/** Зворотне до localePath: `/ru/about` → { lang: 'ru', path: '/about' }. */
export function splitLocalePath(pathname: string): { lang: Lang; path: string } {
  for (const lang of langs) {
    const prefix = langPrefix[lang];
    if (!prefix) continue;
    if (pathname === prefix) return { lang, path: '/' };
    if (pathname.startsWith(`${prefix}/`)) return { lang, path: pathname.slice(prefix.length) };
  }
  return { lang: defaultLang, path: pathname };
}
