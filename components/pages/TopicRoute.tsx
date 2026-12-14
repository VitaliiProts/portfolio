import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { TopicPage } from '@/components/topics/TopicPage';
import type { Lang } from '@/lib/i18n';
import { topicLangs } from '@/lib/i18n/routes';
import { buildTopicJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import { getTopic, visibleTopics } from '@/lib/topics';

export function topicParams(lang: Lang) {
  return visibleTopics(lang).map((topic) => ({ slug: topic.slug }));
}

export function topicMetadata(slug: string, lang: Lang): Metadata {
  const topic = getTopic(slug, lang);
  if (!topic) return {};

  return pageMetadata({
    path: `/${topic.slug}`,
    lang,
    available: topicLangs(topic.slug),
    title: topic.title,
    description: topic.description,
    type: 'article',
    modifiedTime: topic.updatedAt,
  });
}

export function TopicRoute({ slug, lang }: { slug: string; lang: Lang }) {
  const topic = getTopic(slug, lang);
  if (!topic) notFound();

  return (
    <>
      <JsonLd data={buildTopicJsonLd(topic, lang)} />
      <TopicPage lang={lang} topic={topic} />
    </>
  );
}
