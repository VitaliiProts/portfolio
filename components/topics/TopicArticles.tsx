import Link from 'next/link';
import { articlePath, articlesForTopic } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import styles from './TopicPage.module.css';

const heading: Record<Lang, string> = { uk: 'Статті по темі', ru: 'Статьи по теме' };

/**
 * Зворотний бік перелінковки зі статей. Список будується з поля topics самої
 * статті, тому на сторінці теми нема що підтримувати руками: додали статтю —
 * посилання зʼявилося, зняли з публікації — зникло.
 */
export function TopicArticles({ slug, lang = 'uk' }: { slug: string; lang?: Lang }) {
  const articles = articlesForTopic(slug, lang);

  if (articles.length === 0) return null;

  return (
    <section className={styles.related} aria-labelledby="topic-articles-title">
      <h2 id="topic-articles-title">{heading[lang]}</h2>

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
