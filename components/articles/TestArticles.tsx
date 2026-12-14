import Link from 'next/link';
import { articlePath, articlesForTest } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import shared from '@/components/topics/TopicPage.module.css';

const heading: Record<Lang, string> = { uk: 'Читати по темі', ru: 'Читать по теме' };

/**
 * Статті, які згадують цю методику. Список будується з поля tests самої
 * статті, тож сторінка тесту нічого не тримає руками — той самий патерн, що і
 * в TopicArticles.
 */
export function TestArticles({ slug, lang = 'uk' }: { slug: string; lang?: Lang }) {
  const articles = articlesForTest(slug, lang);

  if (articles.length === 0) return null;

  return (
    <section className={shared.related} aria-labelledby="test-articles-title">
      <h2 id="test-articles-title">{heading[lang]}</h2>

      <ul>
        {articles.map((article) => (
          <li key={article.slug}>
            <Link href={articlePath(article.slug, lang)}>{article.h1}</Link>
            <p>{article.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
