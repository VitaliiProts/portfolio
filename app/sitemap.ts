import type { MetadataRoute } from 'next';
import { articlesHubPath, visibleArticles } from '@/lib/articles';
import { type Lang, langs, localeInfo, localePath } from '@/lib/i18n';
import {
  articleLangs,
  articlesHubLangs,
  staticPageLangs,
  testLangs,
  topicLangs,
} from '@/lib/i18n/routes';
import { aboutPath, site } from '@/lib/site';
import { testsHubPath, visibleTests } from '@/lib/tests';
import { visibleTopics } from '@/lib/topics';

type Entry = MetadataRoute.Sitemap[number];

function url(lang: Lang, path: string): string {
  const localized = localePath(lang, path);
  // Головна українською — зі слешем, так само як її canonical.
  return localized === '/' ? `${site.url}/` : `${site.url}${localized}`;
}

/**
 * Запис для кожної мови, де сторінка існує, з усіма мовними парами в
 * alternates. Google приймає hreflang і з sitemap — тут він дублює теги в
 * <head>, щоб пари не загубилися, якщо сторінку проскановано не повністю.
 */
function entries(
  path: string,
  available: readonly Lang[],
  data: Omit<Entry, 'url' | 'alternates'>,
): Entry[] {
  const languages =
    available.length > 1
      ? Object.fromEntries(available.map((lang) => [localeInfo[lang].htmlLang, url(lang, path)]))
      : undefined;

  return available.map((lang) => ({
    url: url(lang, path),
    ...data,
    ...(languages ? { alternates: { languages } } : {}),
  }));
}

/** lastModified беремо з даних, а не з дати збірки: інакше кожен деплой виглядає як правка. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticLangs = staticPageLangs();

  // Слаги з усіх мов: сторінка, що є лише в одній мові, теж має потрапити в мапу.
  const topicSlugs = [...new Set(langs.flatMap((lang) => visibleTopics(lang).map((t) => t.slug)))];
  const articleSlugs = [
    ...new Set(langs.flatMap((lang) => visibleArticles(lang).map((a) => a.slug))),
  ];
  const testSlugs = [...new Set(langs.flatMap((lang) => visibleTests(lang).map((t) => t.slug)))];

  /** Дата сторінки — найсвіжіша з її мовних версій. */
  const latest = (dates: readonly (string | undefined)[]) =>
    dates.filter((date): date is string => Boolean(date)).sort().at(-1) ?? site.updatedAt;

  const topicDate = (slug: string) =>
    latest(langs.map((lang) => visibleTopics(lang).find((t) => t.slug === slug)?.updatedAt));
  const articleDate = (slug: string) =>
    latest(langs.map((lang) => visibleArticles(lang).find((a) => a.slug === slug)?.updatedAt));
  const testDate = (slug: string) =>
    latest(langs.map((lang) => visibleTests(lang).find((t) => t.slug === slug)?.updatedAt));
  const topicParent = (slug: string) =>
    langs.some((lang) => visibleTopics(lang).find((t) => t.slug === slug)?.parent);

  return [
    ...entries('/', staticLangs, {
      lastModified: new Date(site.updatedAt),
      changeFrequency: 'monthly',
      priority: 1,
    }),
    ...entries(aboutPath, staticLangs, {
      lastModified: new Date(site.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.8,
    }),
    ...topicSlugs.flatMap((slug) =>
      entries(`/${slug}`, topicLangs(slug), {
        lastModified: new Date(topicDate(slug)),
        changeFrequency: 'monthly',
        priority: topicParent(slug) ? 0.7 : 0.8,
      }),
    ),
    // Хаб тестів власного контенту майже не має — він перелічує тести, тож
    // змінюється рівно тоді, коли змінюється найсвіжіший із них.
    ...entries(testsHubPath, staticLangs, {
      lastModified: new Date(latest(testSlugs.map(testDate))),
      changeFrequency: 'monthly',
      priority: 0.8,
    }),
    ...testSlugs.flatMap((slug) =>
      entries(`${testsHubPath}/${slug}`, testLangs(slug), {
        lastModified: new Date(testDate(slug)),
        changeFrequency: 'monthly',
        priority: 0.7,
      }),
    ),
    // Хаб статей зʼявляється в мапі лише в мовах, де є що на ньому показати.
    ...entries(articlesHubPath, articlesHubLangs(), {
      lastModified: new Date(latest(articleSlugs.map(articleDate))),
      changeFrequency: 'monthly',
      priority: 0.7,
    }),
    ...articleSlugs.flatMap((slug) =>
      entries(`${articlesHubPath}/${slug}`, articleLangs(slug), {
        lastModified: new Date(articleDate(slug)),
        changeFrequency: 'monthly',
        priority: 0.6,
      }),
    ),
  ];
}
