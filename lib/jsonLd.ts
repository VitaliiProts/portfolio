import {
  articlePath,
  articlesHubPathFor,
  type ArticleDefinition,
  visibleArticles,
} from './articles';
import { type Lang, localeInfo, localePath } from './i18n';
import { getContent } from './i18n/content';
import { homeTitle } from './rootMetadata';
import { aboutPath, prices, site, siteText } from './site';
import { testPath, testsHubPathFor, visibleTests } from './tests';
import { testFaq } from './tests/faq';
import type { TestDefinition } from './tests/types';
import { getTopic, topicPath } from './topics';
import type { TopicDefinition } from './topics/types';

/**
 * JSON-LD будується з тих самих даних, що й розмітка сторінки,
 * тому структуровані дані не розходяться з контентом.
 *
 * Людина й практика — одні й ті самі в усіх мовних версіях, тож їхні @id
 * спільні: модель бачить один вузол, описаний двома мовами, а не двох
 * однойменних фахівчинь. WebSite і сторінки — свої для кожної мови.
 */
const personId = `${site.url}/#kristel`;
const practiceId = `${site.url}/#practice`;

/** Мови, якими Крістель консультує. */
const workingLanguages = ['uk', 'ru'] as const;

/**
 * Google вимагає для dateModified/datePublished повний ISO 8601 date-time з часовою зоною
 * (для ProfilePage дата без часу — «Недійсне значення дати й часу»). Дати в контенті
 * зберігаються як 'YYYY-MM-DD', тож додаємо час і зону Києва.
 */
function isoDateTime(date: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T09:00:00+02:00` : date;
}

function abs(path: string): string {
  return `${site.url}${path === '/' ? '' : path}`;
}

function websiteId(lang: Lang): string {
  return `${abs(localePath(lang, '/'))}/#website`.replace('//#', '/#');
}

type LdTexts = {
  city: string;
  country: string;
  personDescription: string;
  knowsAbout: readonly string[];
  university: string;
  gestaltUniversity: string;
  degree: string;
  practiceName: string;
  practiceDescription: string;
  contactType: string;
  catalog: string;
  serviceType: string;
  home: string;
  about: string;
  aboutName: (name: string) => string;
  tests: string;
  testsHubName: string;
  testsHubDescription: string;
  articles: string;
  articlesHubName: string;
  articlesHubDescription: (name: string) => string;
};

const texts: Record<Lang, LdTexts> = {
  uk: {
    city: 'Київ',
    country: 'Україна',
    personDescription:
      'Психолог, гештальт-терапевт у процесі сертифікації, фахівець з розладів харчової поведінки. 8+ років у психотерапії. Працює з дорослими та підлітками онлайн і в центрі Києва.',
    knowsAbout: [
      'Розлади харчової поведінки',
      'Анорексія',
      'Булімія',
      'Компульсивне переїдання',
      'Тривожні розлади',
      'Панічні атаки',
      'Підліткова психотерапія',
      'Гештальт-терапія',
      'Тілесно-орієнтована терапія',
    ],
    university: 'Київський національний університет імені Тараса Шевченка',
    gestaltUniversity: 'Київський Гештальт Університет',
    degree: 'Бакалавр, спеціальність «Психологія»',
    practiceName: 'психологічна практика',
    practiceDescription:
      'Індивідуальна та підліткова психотерапія з фокусом на РХП, тривозі та панічних атаках. Гештальт-підхід. Сесії онлайн і очно в центрі Києва.',
    contactType: 'Запис на консультацію',
    catalog: 'Сесії психолога',
    serviceType: 'Психотерапія',
    home: 'Головна',
    about: 'Про мене',
    aboutName: (name) => `Про психолога ${name}`,
    tests: 'Тести',
    testsHubName: 'Психологічні тести онлайн',
    testsHubDescription:
      'Безкоштовні скринінгові тести на тривожність, депресію, ОКР, розлади харчової поведінки та тип привʼязаності.',
    articles: 'Статті',
    articlesHubName: 'Статті психолога',
    articlesHubDescription: (name) =>
      `Статті про розлади харчової поведінки, тривожність, привʼязаність і гештальт-терапію від психолога ${name}.`,
  },
  ru: {
    city: 'Киев',
    country: 'Украина',
    personDescription:
      'Психолог, гештальт-терапевт в процессе сертификации, специалист по расстройствам пищевого поведения. 8+ лет в психотерапии. Работает со взрослыми и подростками онлайн и в центре Киева.',
    knowsAbout: [
      'Расстройства пищевого поведения',
      'Анорексия',
      'Булимия',
      'Компульсивное переедание',
      'Тревожные расстройства',
      'Панические атаки',
      'Подростковая психотерапия',
      'Гештальт-терапия',
      'Телесно-ориентированная терапия',
    ],
    university: 'Киевский национальный университет имени Тараса Шевченко',
    gestaltUniversity: 'Киевский Гештальт Университет',
    degree: 'Бакалавр, специальность «Психология»',
    practiceName: 'психологическая практика',
    practiceDescription:
      'Индивидуальная и подростковая психотерапия с фокусом на РПП, тревоге и панических атаках. Гештальт-подход. Сессии онлайн и очно в центре Киева.',
    contactType: 'Запись на консультацию',
    catalog: 'Сессии психолога',
    serviceType: 'Психотерапия',
    home: 'Главная',
    about: 'Обо мне',
    aboutName: (name) => `О психологе ${name}`,
    tests: 'Тесты',
    testsHubName: 'Психологические тесты онлайн',
    testsHubDescription:
      'Бесплатные скрининговые тесты на тревожность, депрессию, ОКР, расстройства пищевого поведения и тип привязанности.',
    articles: 'Статьи',
    articlesHubName: 'Статьи психолога',
    articlesHubDescription: (name) =>
      `Статьи о расстройствах пищевого поведения, тревожности, привязанности и гештальт-терапии от психолога ${name}.`,
  },
};

function address(lang: Lang) {
  return { '@type': 'PostalAddress', addressLocality: texts[lang].city, addressCountry: 'UA' } as const;
}

function areaServed(lang: Lang) {
  return [
    { '@type': 'City', name: texts[lang].city },
    { '@type': 'Country', name: texts[lang].country },
  ] as const;
}

/**
 * Повний опис фахівчині: на головній і на /about. Освіту й сертифікати беремо з
 * `lib/content*.ts`, звідки їх рендерять сторінки, — розмітка не відстає від тексту.
 */
function personNode(lang: Lang) {
  const t = texts[lang];
  const { certificates } = getContent(lang);

  return {
    '@type': 'Person',
    '@id': personId,
    name: siteText[lang].shortName,
    alternateName: site.latinName,
    jobTitle: siteText[lang].jobTitle,
    description: t.personDescription,
    image: `${site.url}${site.ogImage}`,
    url: abs(localePath(lang, aboutPath)),
    sameAs: site.sameAs,
    worksFor: { '@id': practiceId },
    workLocation: { '@type': 'Place', address: address(lang) },
    knowsLanguage: workingLanguages,
    knowsAbout: t.knowsAbout,
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: t.university },
      { '@type': 'EducationalOrganization', name: t.gestaltUniversity },
    ],
    // Гештальт-сертифікат навмисно не тут: він ще в процесі, а hasCredential — це вже отримане.
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        name: t.degree,
        credentialCategory: 'degree',
        recognizedBy: { '@type': 'CollegeOrUniversity', name: t.university },
      },
      ...certificates.map((cert) => ({
        '@type': 'EducationalOccupationalCredential',
        name: cert.title,
        credentialCategory: 'certificate',
        description: cert.meta,
        image: `${site.url}${cert.src}`,
      })),
    ],
  };
}

export function buildJsonLd(lang: Lang = 'uk') {
  const t = texts[lang];
  const { faq, plans } = getContent(lang);
  const home = abs(localePath(lang, '/'));
  const inLanguage = localeInfo[lang].htmlLang;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId(lang),
        url: home,
        name: siteText[lang].name,
        inLanguage,
        publisher: { '@id': personId },
      },
      {
        '@type': 'WebPage',
        '@id': `${home}#webpage`.replace(`${site.url}#`, `${site.url}/#`),
        url: home,
        name: homeTitle(lang),
        inLanguage,
        isPartOf: { '@id': websiteId(lang) },
        about: { '@id': personId },
        dateModified: isoDateTime(site.updatedAt),
      },
      personNode(lang),
      {
        // provider, availableLanguage і serviceType — властивості Service, а не
        // організації; для ProfessionalService правильні founder і knowsLanguage.
        '@type': 'ProfessionalService',
        '@id': practiceId,
        name: `${siteText[lang].shortName} — ${t.practiceName}`,
        url: home,
        image: `${site.url}${site.ogImage}`,
        description: t.practiceDescription,
        founder: { '@id': personId },
        employee: { '@id': personId },
        address: address(lang),
        areaServed: areaServed(lang),
        knowsLanguage: workingLanguages,
        priceRange: `₴${prices.individual}-₴${prices.teenPair}`,
        currenciesAccepted: 'UAH',
        sameAs: [site.instagramUrl, site.telegramUrl],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: t.contactType,
          url: site.telegramUrl,
          availableLanguage: workingLanguages,
          areaServed: areaServed(lang),
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: t.catalog,
          itemListElement: plans.map((plan) => ({
            '@type': 'Offer',
            price: String(plan.price),
            priceCurrency: 'UAH',
            availability: 'https://schema.org/InStock',
            itemOffered: {
              '@type': 'Service',
              name: plan.title,
              serviceType: t.serviceType,
              provider: { '@id': practiceId },
              areaServed: areaServed(lang),
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${home}#faq`.replace(`${site.url}#`, `${site.url}/#`),
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

/** Сторінка «Про мене»: ProfilePage з повним Person, як радить Google для профілів. */
export function buildAboutJsonLd(lang: Lang = 'uk') {
  const t = texts[lang];
  const path = localePath(lang, aboutPath);
  const url = abs(path);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: t.aboutName(siteText[lang].shortName),
        inLanguage: localeInfo[lang].htmlLang,
        isPartOf: { '@id': websiteId(lang) },
        dateModified: isoDateTime(site.updatedAt),
        mainEntity: { '@id': personId },
      },
      breadcrumbs(lang, [{ name: t.about, path }]),
      personNode(lang),
    ],
  };
}

/** `trail` — уже мовні шляхи. */
function breadcrumbs(lang: Lang, trail: readonly { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: texts[lang].home, path: localePath(lang, '/') }, ...trail].map(
      (item, position) => ({
        '@type': 'ListItem',
        position: position + 1,
        name: item.name,
        item: abs(item.path),
      }),
    ),
  };
}

export function buildTestsHubJsonLd(lang: Lang = 'uk') {
  const t = texts[lang];
  const hub = testsHubPathFor(lang);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${abs(hub)}#page`,
        url: abs(hub),
        name: t.testsHubName,
        description: t.testsHubDescription,
        inLanguage: localeInfo[lang].htmlLang,
        author: kristelRef,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: visibleTests(lang).map((test, position) => ({
            '@type': 'ListItem',
            position: position + 1,
            name: test.title,
            url: abs(testPath(test.slug, lang)),
          })),
        },
      },
      breadcrumbs(lang, [{ name: t.tests, path: hub }]),
      kristelNode(lang),
    ],
  };
}

export function buildTestJsonLd(test: TestDefinition, lang: Lang = 'uk') {
  const t = texts[lang];
  const path = testPath(test.slug, lang);
  const url = abs(path);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: test.title,
        description: test.metaDescription,
        inLanguage: localeInfo[lang].htmlLang,
        author: kristelRef,
        about: test.source,
      },
      breadcrumbs(lang, [
        { name: t.tests, path: testsHubPathFor(lang) },
        { name: test.title, path },
      ]),
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: testFaq(test, lang).map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      kristelNode(lang),
    ],
  };
}

/**
 * MedicalWebPage навмисно не використовуємо: вона передбачає reviewedBy й
 * lastReviewed від медичного рецензента, якого в практики немає.
 */
export function buildTopicJsonLd(topic: TopicDefinition, lang: Lang = 'uk') {
  const url = abs(topicPath(topic.slug, lang));
  const parent = topic.parent ? getTopic(topic.parent, lang) : undefined;
  const own = { name: topic.h1, path: topicPath(topic.slug, lang) };
  const trail = parent ? [{ name: parent.h1, path: topicPath(parent.slug, lang) }, own] : [own];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: topic.h1,
        description: topic.description,
        inLanguage: localeInfo[lang].htmlLang,
        // updatedAt зберігається як YYYY-MM-DD — валідний ISO 8601 для schema.org.
        dateModified: isoDateTime(topic.updatedAt),
        author: kristelRef,
        about: { '@type': 'MedicalCondition', name: topic.h1 },
      },
      breadcrumbs(lang, trail),
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: topic.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      kristelNode(lang),
    ],
  };
}

/**
 * У статей author і publisher посилаються на той самий @id, що й Person на
 * головній: без цього мовна модель бачить імʼя автора як рядок і не повʼязує
 * текст із фахівчинею, чию кваліфікацію описує головна сторінка.
 *
 * Теми й тести посилаються на ту саму сутність: увесь контент сайту має одного
 * автора, і модель повинна бачити це як один вузол, а не кілька однойменних.
 */
const kristelRef = { '@id': personId } as const;

/**
 * Саме посилання @id у графі не розвʼязується: повний Person лежить на
 * головній, і сподіватися, що парсер сходить туди сам, не можна. Тому в граф
 * кожної статті кладемо стислу картку тієї самої сутності — той самий @id,
 * імʼя, посада й sameAs. Для парсера це один вузол, описаний двічі, а не два
 * різні автори; докладні дані (освіта, knowsAbout) лишаються на головній.
 */
function kristelNode(lang: Lang) {
  return {
    '@type': 'Person',
    '@id': personId,
    name: siteText[lang].shortName,
    alternateName: site.latinName,
    jobTitle: siteText[lang].jobTitle,
    url: abs(localePath(lang, aboutPath)),
    image: `${site.url}${site.ogImage}`,
    sameAs: site.sameAs,
  };
}

export function buildArticlesHubJsonLd(lang: Lang = 'uk') {
  const t = texts[lang];
  const hub = articlesHubPathFor(lang);
  const articles = visibleArticles(lang);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${abs(hub)}#page`,
        url: abs(hub),
        name: t.articlesHubName,
        description: t.articlesHubDescription(siteText[lang].shortName),
        inLanguage: localeInfo[lang].htmlLang,
        author: kristelRef,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: articles.map((article, position) => ({
            '@type': 'ListItem',
            position: position + 1,
            name: article.h1,
            url: abs(articlePath(article.slug, lang)),
          })),
        },
      },
      breadcrumbs(lang, [{ name: t.articles, path: hub }]),
      kristelNode(lang),
    ],
  };
}

export function buildArticleJsonLd(article: ArticleDefinition, lang: Lang = 'uk') {
  const t = texts[lang];
  const path = articlePath(article.slug, lang);
  const url = abs(path);
  const about = article.topics
    .map((slug) => getTopic(slug, lang))
    .filter((topic) => topic !== undefined)
    .map((topic) => ({ '@type': 'Thing', name: topic.h1 }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: article.h1,
        description: article.description,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${url}#page` },
        // Дати зберігаються як YYYY-MM-DD — валідний ISO 8601 для schema.org.
        datePublished: isoDateTime(article.publishedAt),
        dateModified: isoDateTime(article.updatedAt),
        inLanguage: localeInfo[lang].htmlLang,
        author: kristelRef,
        publisher: kristelRef,
        image: `${site.url}${site.ogImage}`,
        // Порожній about — сміття в розмітці, тому поле зʼявляється лише тоді,
        // коли стаття справді привʼязана до видимих тем.
        ...(about.length > 0 ? { about } : {}),
      },
      breadcrumbs(lang, [
        { name: t.articles, path: articlesHubPathFor(lang) },
        { name: article.h1, path },
      ]),
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: article.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      kristelNode(lang),
    ],
  };
}
