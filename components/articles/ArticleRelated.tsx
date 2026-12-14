import Link from 'next/link';
import { articlePath, type ArticleDefinition, relatedArticles } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import { getTopic, topicPath } from '@/lib/topics';
import shared from '@/components/topics/TopicPage.module.css';

const heading: Record<Lang, string> = { uk: 'Читати далі', ru: 'Читать дальше' };

/**
 * Дві групи посилань в одному блоці: сторінки тем, куди стаття веде читача
 * далі, і сусідні статті кластера. Невидимі цілі відсіюють visibleTopics() і
 * visibleArticles(), тож чернетка не дає посилання в нікуди.
 */
export function ArticleRelated({ article, lang = 'uk' }: { article: ArticleDefinition; lang?: Lang }) {
  const topics = article.topics
    .map((slug) => getTopic(slug, lang))
    .filter((topic) => topic !== undefined);
  const articles = relatedArticles(article, lang);

  if (topics.length === 0 && articles.length === 0) return null;

  return (
    <section className={shared.related} aria-labelledby="article-related-title">
      <h2 id="article-related-title">{heading[lang]}</h2>

      <ul>
        {topics.map((topic) => (
          <li key={topic.slug}>
            <Link href={topicPath(topic.slug, lang)}>{topic.h1}</Link>
            <p>{topic.description}</p>
          </li>
        ))}
        {articles.map((item) => (
          <li key={item.slug}>
            <Link href={articlePath(item.slug, lang)}>{item.h1}</Link>
            <p>{item.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
