import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticlePage } from '@/components/articles/ArticlePage';
import { JsonLd } from '@/components/JsonLd';
import { articlesHubPath, getArticle, visibleArticles } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import { articleLangs } from '@/lib/i18n/routes';
import { buildArticleJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';

export function articleParams(lang: Lang) {
  return visibleArticles(lang).map((article) => ({ slug: article.slug }));
}

export function articleMetadata(slug: string, lang: Lang): Metadata {
  const article = getArticle(slug, lang);
  if (!article) return {};

  return pageMetadata({
    path: `${articlesHubPath}/${article.slug}`,
    lang,
    available: articleLangs(article.slug),
    title: article.title,
    description: article.description,
    type: 'article',
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export function ArticleRoute({ slug, lang }: { slug: string; lang: Lang }) {
  const article = getArticle(slug, lang);
  if (!article) notFound();

  return (
    <>
      <JsonLd data={buildArticleJsonLd(article, lang)} />
      <ArticlePage lang={lang} article={article} />
    </>
  );
}
