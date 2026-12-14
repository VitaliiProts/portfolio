import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { JsonLd } from '@/components/JsonLd';
import { articlePath, articlesHubPath, articlesHubPathFor, visibleArticles } from '@/lib/articles';
import { formatArticleDate } from '@/lib/articles/format';
import type { Lang } from '@/lib/i18n';
import { articlesHubLangs } from '@/lib/i18n/routes';
import { buildArticlesHubJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import styles from '@/components/articles/ArticlePage.module.css';
import shared from '@/components/topics/TopicPage.module.css';

const t = {
  uk: {
    title: 'Статті психолога — РХП, тривожність, привʼязаність',
    description:
      'Статті про розлади харчової поведінки, тривожність, типи привʼязаності та гештальт-терапію: як розпізнати стан і коли звертатися по допомогу.',
    crumb: 'Статті',
    h1: 'Статті про РХП, тривожність і привʼязаність',
    lead: 'Відповіді на питання, які виникають ще до того, як людина починає шукати психолога: що з нею відбувається, чи це нормально й коли варто звертатися по допомогу. Пише Крістель Кравець — психолог і гештальт-терапевт у процесі сертифікації, фахівець з розладів харчової поведінки.',
    updated: 'Оновлено',
    empty: 'Статті готуються до публікації.',
  },
  ru: {
    title: 'Статьи психолога — РПП, тревожность, привязанность',
    description:
      'Статьи о расстройствах пищевого поведения, тревожности, типах привязанности и гештальт-терапии: как распознать состояние и когда обращаться за помощью.',
    crumb: 'Статьи',
    h1: 'Статьи о РПП, тревожности и привязанности',
    lead: 'Ответы на вопросы, которые возникают ещё до того, как человек начинает искать психолога: что с ним происходит, нормально ли это и когда стоит обращаться за помощью. Пишет Кристель Кравец — психолог и гештальт-терапевт в процессе сертификации, специалист по расстройствам пищевого поведения.',
    updated: 'Обновлено',
    empty: 'Статьи готовятся к публикации.',
  },
} satisfies Record<Lang, Record<string, string>>;

/**
 * Поки жодна стаття не опублікована, хаб — порожня сторінка. Індексувати її
 * немає сенсу, тому в цьому випадку закриваємо її від пошуку; у sitemap вона
 * теж не потрапляє (див. app/sitemap.ts).
 */
export function articlesHubMetadata(lang: Lang): Metadata {
  const metadata = pageMetadata({
    path: articlesHubPath,
    lang,
    available: articlesHubLangs(),
    title: t[lang].title,
    description: t[lang].description,
  });

  // Ключ robots додаємо лише тоді, коли треба закрити сторінку. Передати
  // undefined не те саме, що не передати: Next бере значення з generateMetadata
  // як остаточне й затирає ним noindex, який layout ставить на прев'ю-деплоях.
  if (visibleArticles(lang).length > 0) return metadata;

  return { ...metadata, robots: { index: false, follow: true } };
}

export function ArticlesHubPage({ lang }: { lang: Lang }) {
  const text = t[lang];
  const articles = visibleArticles(lang);

  return (
    <>
      <JsonLd data={buildArticlesHubJsonLd(lang)} />

      <section className={shared.page} aria-labelledby="articles-title">
        <div className={`wrap ${shared.inner}`}>
          <Breadcrumbs lang={lang} trail={[{ name: text.crumb, path: articlesHubPathFor(lang) }]} />

          <h1 id="articles-title" className={shared.title}>
            {text.h1}
            <span className="dot">.</span>
          </h1>
          <p className={`lead ${shared.lead}`}>{text.lead}</p>

          {articles.length > 0 ? (
            <ul className={styles.cards}>
              {articles.map((article) => (
                <li key={article.slug}>
                  <h2>
                    <Link href={articlePath(article.slug, lang)}>{article.h1}</Link>
                  </h2>
                  <p>{article.summary}</p>
                  <time dateTime={article.updatedAt}>
                    {text.updated} {formatArticleDate(article.updatedAt, lang)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p>{text.empty}</p>
          )}
        </div>
      </section>
    </>
  );
}
