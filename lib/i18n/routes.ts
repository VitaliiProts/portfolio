import { articlesHubPath, getArticle, visibleArticles } from '../articles';
import { getTest, testsHubPath, visibleTests } from '../tests';
import { getTopic, visibleTopics } from '../topics';
import { isLangVisible, type Lang, langs } from '.';

/**
 * У яких мовах існує сторінка. Від цього залежать hreflang, sitemap і
 * перемикач мов: посилатися на версію, якої немає, — означає вести в 404.
 */
export function langsWhere(exists: (lang: Lang) => boolean): readonly Lang[] {
  return langs.filter((lang) => isLangVisible(lang) && exists(lang));
}

/** Головна, «Про мене», хаб тестів — є в кожній відкритій мові. */
export function staticPageLangs(): readonly Lang[] {
  return langsWhere(() => true);
}

export function articlesHubLangs(): readonly Lang[] {
  return langsWhere((lang) => visibleArticles(lang).length > 0);
}

export function topicLangs(slug: string): readonly Lang[] {
  return langsWhere((lang) => getTopic(slug, lang) !== undefined);
}

export function articleLangs(slug: string): readonly Lang[] {
  return langsWhere((lang) => getArticle(slug, lang) !== undefined);
}

export function testLangs(slug: string): readonly Lang[] {
  return langsWhere((lang) => getTest(slug, lang) !== undefined);
}

/**
 * Усі нейтральні шляхи мовної версії. Перемикач мов отримує цей список із
 * сервера: клієнт не тягне реєстри, а посилання на відсутню сторінку
 * замінюється головною потрібної мови.
 */
export function pathsFor(lang: Lang): readonly string[] {
  if (!isLangVisible(lang)) return [];

  const articles = visibleArticles(lang);

  return [
    '/',
    '/about',
    testsHubPath,
    ...visibleTests(lang).map((test) => `${testsHubPath}/${test.slug}`),
    ...visibleTopics(lang).map((topic) => `/${topic.slug}`),
    ...(articles.length > 0 ? [articlesHubPath] : []),
    ...articles.map((article) => `${articlesHubPath}/${article.slug}`),
  ];
}
