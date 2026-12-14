import type { Lang } from './i18n';

/**
 * Єдине джерело правди для контактів, цін і зовнішніх посилань.
 * Змінюємо тут — оновлюється по всьому сайту, включно з JSON-LD і sitemap.
 */

/**
 * Єдиний хост, який має бути в індексі Google. Решта адрес (non-www, прев'ю та
 * службові домени Vercel) або редиректять сюди, або віддають X-Robots-Tag:
 * noindex — див. next.config.ts.
 */
export const canonicalHost = 'www.psykristel.com';

/**
 * Шляхи першого рівня, зайняті секціями головної. `scripts/check-topics.ts` і
 * `scripts/check-articles.ts` резервують їх, щоб тема чи стаття з таким slug не
 * перекрила маршрут.
 *
 * Раніше всі ці шляхи були rewrite-ами на головну: вісім URL віддавали той самий
 * HTML, і пошуковики бачили їх як дублікати. Тепер `/about` — окрема сторінка,
 * а решта постійно редиректить на якір головної (`/pricing` → `/#pricing`), див.
 * `anchorSectionIds` і next.config.ts.
 */
export const sectionIds = [
  'about',
  'certs',
  'services',
  'topics',
  'faq',
  'reviews',
  'pricing',
  'contact',
  'privacy',
] as const;

export type SectionId = (typeof sectionIds)[number];

/** Сторінка «Про мене» — окремий маршрут `app/about`, а не секція головної. */
export const aboutPath = '/about';

/** Секції, які живуть лише на головній: їхні старі шляхи редиректять на якір. */
export const anchorSectionIds = sectionIds.filter(
  (id): id is Exclude<SectionId, 'about'> => id !== 'about',
);

/** Посилання на секцію головної з будь-якої сторінки: `/#pricing`. */
export function sectionHref(id: Exclude<SectionId, 'about'>): string {
  return `/#${id}`;
}

/**
 * Навмисно не підставляємо адресу деплою Vercel: canonical, sitemap і
 * Open Graph мають вести на канонічний домен навіть із прев'ю-деплоя.
 *
 * NEXT_PUBLIC_SITE_URL лишається override для локального запуску, але адресу
 * на іншому хості ігноруємо. Інакше достатньо один раз вписати в оточення apex
 * замість www — і прод почне віддавати canonical на домен, який редиректить
 * назад на нього ж.
 */
function resolveSiteUrl(): string {
  const fallback = `https://${canonicalHost}`;
  const override = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (!override) return fallback;

  try {
    const { hostname } = new URL(override);
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    return hostname === canonicalHost || isLocal ? override : fallback;
  } catch {
    return fallback;
  }
}

export const siteUrl = resolveSiteUrl();

/** Пошуковикам відкритий лише продакшн; прев'ю-деплої лишаються поза індексом. */
export const isIndexable = (process.env.VERCEL_ENV ?? 'production') === 'production';

export const site = {
  url: siteUrl,
  canonicalHost,
  isIndexable,
  name: 'Крістель Кравець — психолог з РХП',
  shortName: 'Крістель Кравець',
  /** Латиницею — так імʼя пишуть каталоги (qui.help) і англомовні запити. */
  latinName: 'Kristel Kravets',
  role: 'Психолог · РХП',
  jobTitle: 'Психолог, фахівець з розладів харчової поведінки',
  locale: 'uk_UA',
  lang: 'uk',
  /** Дата останньої змістовної правки головної. Оновлювати руками разом із текстом. */
  updatedAt: '2026-09-07',
  themeColor: '#4A4F2D',
  ogImage: '/kristel-portrait.webp',
  telegramHandle: 'Krav_Kristel',
  telegramUrl: 'https://t.me/Krav_Kristel',
  instagramUrl: 'https://www.instagram.com/psy_kristel',
  crisisLine: '7333',
  /**
   * Профілі, які підтверджують, що це та сама людина. Каталог додавати лише
   * тоді, коли факти в ньому збігаються з сайтом (див. docs/profile-facts.md):
   * psihologi.top поки пише «в навчанні», тому його тут нема.
   */
  sameAs: [
    'https://www.instagram.com/psy_kristel',
    'https://t.me/Krav_Kristel',
    'https://www.qui.help/psychologists/details/kristel-kravets',
  ],
} as const;

/**
 * Те, що в `site` залежить від мови. Українські значення дублюють поля `site`,
 * щоб старі імпорти лишалися робочими; нові місця беруть `siteText[lang]`.
 */
export type SiteText = {
  name: string;
  shortName: string;
  role: string;
  jobTitle: string;
  /** Перше повідомлення в Telegram за кнопкою «Записатися». */
  bookingMessage: string;
};

export const siteText: Record<Lang, SiteText> = {
  uk: {
    name: site.name,
    shortName: site.shortName,
    role: site.role,
    jobTitle: site.jobTitle,
    bookingMessage: 'Вітаю, хочу записатися на консультацію',
  },
  ru: {
    name: 'Кристель Кравец — психолог по РПП',
    shortName: 'Кристель Кравец',
    role: 'Психолог · РПП',
    jobTitle: 'Психолог, специалист по расстройствам пищевого поведения',
    bookingMessage: 'Здравствуйте, хочу записаться на консультацию',
  },
};

/** Суфікс, який шаблон title у layout додає до заголовка кожної сторінки. */
export const titleSuffix = ` | ${site.shortName}`;

export function titleSuffixFor(lang: Lang): string {
  return ` | ${siteText[lang].shortName}`;
}

/** Bing позначає title, довші за 70 знаків, як задовгі — рахуючи разом із суфіксом. */
export const maxTitleLength = 70 - titleSuffix.length;

export const prices = {
  individual: 1600,
  eatingDisorder: 1600,
  teenPair: 2000,
} as const;

/** Форматування ціни з нерозривним пробілом між тисячами: 1 600 ₴ */
export function formatPrice(value: number): string {
  return `${value.toLocaleString('uk-UA').replace(/\s/g, '\u00a0')}\u00a0₴`;
}

/** Telegram deep link із заздалегідь заповненим текстом повідомлення. */
export function telegramLink(text?: string): string {
  if (!text) return site.telegramUrl;
  return `${site.telegramUrl}?text=${encodeURIComponent(text)}`;
}

export const bookingLink = telegramLink(siteText.uk.bookingMessage);

export function bookingLinkFor(lang: Lang): string {
  return telegramLink(siteText[lang].bookingMessage);
}
